import moment from "moment/moment"
import i18n from "../../i18n"

// No-CSS build: SweetAlert2's own styles are compiled from SCSS in
// src/styles/styles.scss with our brand variables. The default "sweetalert2"
// entry injects its own (purple) stylesheet at runtime and would override them.
// The library (~150 KB) is only needed once a dialog opens, so it is fetched
// on first use instead of shipping in the entry bundle; swalQuestion and
// swalToast already returned a promise, so callers are unaffected.
let swalPromise
const loadSwal = () => {
    if (!swalPromise) {
        swalPromise = import("sweetalert2/dist/sweetalert2.js").then((m) => m.default)
    }
    return swalPromise
}

// SweetAlert2 button labels — localized (common:swal.*) with a literal fallback
// so a missing key never leaks "swal.confirm" into a live dialog.
const swalLabel = (key, fallback) =>
    i18n.exists(`common:swal.${key}`) ? i18n.t(`common:swal.${key}`) : fallback

// FORM CHECK FUNCTION
export const validCheck = (field, obj) => {
    const myObject = {
        isValid: obj.touched[field] && !obj.errors[field],
        isInvalid: obj.touched[field] && obj.errors[field],
    }

    return myObject
}

// SWEET ALERT FUNCTION
// options.danger  -> destructive confirm: amber "!" icon, rose confirm button,
//                    focus starts on Cancel. Pass { danger: true } from any
//                    delete handler. Non-destructive confirms (logout, status
//                    change) keep the green "?" default.
export const swalQuestion = (title, text, options = {}) => {
    const { danger = false, confirmText, cancelText } = options
    return loadSwal().then((Swal) => Swal.fire({
        title: title,
        text: text,
        icon: danger ? 'warning' : 'question',
        showCancelButton: true,
        reverseButtons: true,
        focusCancel: danger,
        confirmButtonText: confirmText || swalLabel(danger ? 'delete' : 'confirm', danger ? 'Sil' : 'Onayla'),
        cancelButtonText: cancelText || swalLabel('cancel', 'Vazgeç'),
        customClass: danger ? { confirmButton: 'swal2-confirm--danger' } : undefined,
    }))
}

export const swalToast = (title, icon='info', timer=5000) => {
    return loadSwal().then((Swal) => Swal.fire({
        title: title,
        icon: icon,
        timer: timer,
        showConfirmButton: true
    }))
}

// COMBINE DATE AND TIME FUNCTIONS
export const combineDateAndTime = (date, time) => {
    return moment(`${date} ${time}`).format("MM/DD/YYYY HH:mm:ss");
}

// Shrink a photo before upload so it clears the serverless request-body cap
// (Vercel ~4.5 MB) and the multer limit — a phone snap of a belge is 3-8 MB.
// 2026-10-17: raised from 2000px/0.82 — admins reported the AI frequently
// misreading dense, small-print official documents (vergi levhası, kimlik);
// keeping more pixels/less JPEG compression gives the model sharper small
// text to work with. Callers' own `tooLarge` check still catches the rare
// case this doesn't end up smaller than the 4 MB ceiling. PDFs and
// non-images pass through untouched; if anything fails, or the result isn't
// smaller, the original is returned so the upload still goes ahead.
export const downscaleImage = (file, { maxEdge = 2600, quality = 0.88 } = {}) =>
    new Promise((resolve) => {
        if (!file || !file.type?.startsWith("image/")) return resolve(file);
        // Already small enough to send as-is — skip decoding it (and creating an
        // object URL) entirely.
        if (file.size <= 1.5 * 1024 * 1024) return resolve(file);

        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
            URL.revokeObjectURL(url);
            const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
            if (scale === 1) return resolve(file);

            const canvas = document.createElement("canvas");
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            const ctx = canvas.getContext("2d");
            if (!ctx) return resolve(file);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

            canvas.toBlob(
                (blob) => {
                    if (!blob || blob.size >= file.size) return resolve(file);
                    const name = file.name.replace(/\.(png|webp|heic|heif|bmp|tiff?)$/i, ".jpg");
                    resolve(new File([blob], name, { type: "image/jpeg", lastModified: Date.now() }));
                },
                "image/jpeg",
                quality
            );
        };
        img.onerror = () => {
            URL.revokeObjectURL(url);
            resolve(file);
        };
        img.src = url;
    });

// URL slug from a display name — Turkish letters folded to ASCII so the
// location SEO routes stay clean (Aliağa -> aliaga, İzmir -> izmir).
export const slugify = (value = "") => {
    const map = { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", İ: "i", I: "i", Ç: "c", Ğ: "g", Ö: "o", Ş: "s", Ü: "u" };
    return value
        .toString()
        .trim()
        .replace(/[çğıöşüİIÇĞÖŞÜ]/g, (c) => map[c] ?? c)
        .toLocaleLowerCase("en")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

export const getCurrentDate = () => {
    return moment().format("YYYY-MM-DD");
}

export const checkDates = (dates) => {
    const { pickUpDate, pickUpTime, dropOffDate, dropOffTime } = dates;

    const pickUpDateTime = moment(`${pickUpDate} ${pickUpTime}`);
    const dropOffDateTime = moment(`${dropOffDate} ${dropOffTime}`);

    return dropOffDateTime > pickUpDateTime.add(1, "h");
}

export const checkExpireDate = (date) => {
    if (!date) return false;
    if (date.includes("_")) return false;

    const expireDate = moment(date, "MM/YY").add(1, "month").add(-1, "day");

    if (!expireDate.isValid()) return false;
    if (expireDate < moment()) return false;

    return true;
}

export const formatDateTime = (dateTime) => {
    return moment(dateTime).format("lll");
}

export const getDate = (dateTime) => {
    return moment(dateTime).format("YYYY-MM-DD")
}

export const getTime = (dateTime) => {
    return moment(dateTime).format("HH:mm")
}

// UTC counterparts of getDate/getTime for "wall-clock, no timezone" fields —
// contract/reservation pickUpTime & dropOffTime, extension newDropOff, vehicle
// change changeDate. combineDateAndTime sends whatever the operator typed
// as-is (no TZ math) and the backend stores it as if it were UTC (see
// backend/src/lib/dates.js parseFrontendDateTime), so reading it back must
// also skip the browser's local offset — plain moment(dateTime) re-applies
// it and can roll the date over near midnight (e.g. an entered 22:35 comes
// back as 01:35 the *next* day for a UTC+3 browser). Same fix already used
// by the contract print pages (see pages/admin/contracts/print/page.jsx).
export const getDateUTC = (dateTime) => {
    return moment.utc(dateTime).format("YYYY-MM-DD")
}

export const getTimeUTC = (dateTime) => {
    return moment.utc(dateTime).format("HH:mm")
}

// Wall-clock pickUpTime / dropOffTime for display ("28.11.2026 10:00").
// formatDateTime is for real instants (createdAt, updatedAt) and shifts by
// the browser's offset, which showed a 10:00 pick-up as 1:00 PM.
export const formatWallDateTime = (dateTime) => {
    return dateTime ? moment.utc(dateTime).format("DD.MM.YYYY HH:mm") : ""
}