import * as Yup from 'yup';
import i18n from '../../i18n';
import { constants } from '../../constants';

const t = (key) => () => i18n.t(key, { ns: 'validation' });

// login form
export const loginFormValidationSchema = Yup.object({
    email: Yup.string().email(t('login.emailInvalid')).required(t('login.emailRequired')),
    password: Yup.string().required(t('login.passwordRequired')),
})

// register form
export const registerFormValidationSchema = Yup.object({
    firstName: Yup.string()
        .min(2, t("register.firstNameMin"))
        .max(50, t("register.firstNameMax"))
        .required(t("register.firstNameRequired")),
    lastName: Yup.string()
        .min(2, t("register.lastNameMin"))
        .max(50, t("register.lastNameMax"))
        .required(t("register.lastNameRequired")),
    email: Yup.string()
        .email(t("register.emailInvalid"))
        .required(t("register.emailRequired")),
    password: Yup.string()
        .min(8, t("register.passwordMin"))
        .max(50, t("register.passwordMax"))
        .matches(/[a-z]+/, t("register.passwordLower"))
        .matches(/[A-Z]+/, t("register.passwordUpper"))
        .matches(/\d+/, t("register.passwordNumber"))
        .matches(/[@$!%*#?&.]+/, t("register.passwordSpecial"))
        .required(t("register.passwordRequired")),
    confirmPassword: Yup.string()
        .oneOf([Yup.ref("password"), null], t("register.confirmPasswordMatch"))
        .required(t("register.confirmPasswordRequired")),
    phoneNumber: Yup.string()
        .matches(/^[\d\s()/-]+$/, t("register.phoneInvalid"))
        .min(14, t("register.phoneMin"))
        .max(14, t("register.phoneMax"))
        .required(t("register.phoneRequired")),
    address: Yup.string()
        .min(5, t("register.addressMin"))
        .max(50, t("register.addressMax"))
        .required(t("register.addressRequired")),
    zipCode: Yup.string()
        .min(4, t("register.zipMin"))
        .max(6, t("register.zipMax"))
        .required(t("register.zipRequired")),
    kvkkConsent: Yup.bool().oneOf([true], t("register.kvkkRequired")),
})

// CONTACT FORM
export const contactFormValidationSchema = Yup.object({
    name: Yup.string()
        .min(2, t("contact.nameMin"))
        .max(50, t("contact.nameMax"))
        .required(t("contact.nameRequired")),
    email: Yup.string()
        .email(t("contact.emailInvalid"))
        .required(t("contact.emailRequired")),
    phone: Yup.string()
        .matches(/^[0-9+()\s-]{7,20}$/, { message: t("contact.phoneInvalid"), excludeEmptyString: true }),
    subject: Yup.string()
        .required(t("contact.subjectRequired")),
    body: Yup.string()
        .min(20, t("contact.bodyMin"))
        .max(500, t("contact.bodyMax"))
        .required(t("contact.bodyRequired")),
    kvkk: Yup.boolean()
        .oneOf([true], t("contact.kvkkRequired")),
});

// REVIEW FORM (/yorumlar)
export const reviewFormValidationSchema = Yup.object({
    name: Yup.string()
        .min(2, t("review.nameMin"))
        .max(60, t("review.nameMax"))
        .required(t("review.nameRequired")),
    rating: Yup.number()
        .integer(t("review.ratingInvalid"))
        .min(1, t("review.ratingRequired"))
        .max(5, t("review.ratingInvalid"))
        .required(t("review.ratingRequired")),
    body: Yup.string()
        .min(10, t("review.bodyMin"))
        .max(500, t("review.bodyMax"))
        .required(t("review.bodyRequired")),
    kvkkConsent: Yup.bool().oneOf([true], t("review.kvkkRequired")),
});

// HOMEPAGE RESERVATION SEARCH
const tSearch = (key) => () => i18n.t(`reservationSearch.${key}`, { ns: "validation" });

export const reservationSearchValidationSchema = Yup.object({
    rentalType: Yup.string().oneOf(["DAILY", "MONTHLY"]),
    pickUpLocation: Yup.string().trim().required(tSearch("pickUpLocationRequired")),
    differentDropOff: Yup.boolean(),
    dropOffLocation: Yup.string().trim().when("differentDropOff", {
        is: true,
        then: (s) => s.required(tSearch("dropOffLocationRequired")),
        otherwise: (s) => s.notRequired(),
    }),
    pickUpDate: Yup.string().required(tSearch("pickUpDateRequired")),
    pickUpTime: Yup.string().required(tSearch("pickUpTimeRequired")),
    // Drop-off date/time only apply to the DAILY tab — MONTHLY uses `months` below instead.
    dropOffDate: Yup.string().when("rentalType", {
        is: (v) => v !== "MONTHLY",
        then: (s) => s.required(tSearch("dropOffDateRequired")),
        otherwise: (s) => s.notRequired(),
    }),
    dropOffTime: Yup.string().when("rentalType", {
        is: (v) => v !== "MONTHLY",
        then: (s) =>
            s.required(tSearch("dropOffTimeRequired")).test("after-pickup", tSearch("dropOffAfterPickUp"), function () {
                const { pickUpDate, pickUpTime, dropOffDate, dropOffTime } = this.parent;
                if (!pickUpDate || !pickUpTime || !dropOffDate || !dropOffTime) return true;
                return new Date(`${dropOffDate}T${dropOffTime}`) > new Date(`${pickUpDate}T${pickUpTime}`);
            }),
        otherwise: (s) => s.notRequired(),
    }),
    months: Yup.number().when("rentalType", {
        is: "MONTHLY",
        then: (s) => s.min(1, tSearch("monthsMin")).max(36, tSearch("monthsMax")).required(tSearch("monthsRequired")),
        otherwise: (s) => s.notRequired(),
    }),
});

// BOOKING FORM
// Bursa & co. need a rental of at least a month (also enforced by the backend).
const DAY_MS = 24 * 60 * 60 * 1000;
const longEnoughForLocation = function (name) {
    const { locations, minDays } = constants.monthlyOnly;
    const { pickUpDate, dropOffDate } = this.parent;
    if (!locations.includes(name) || !pickUpDate || !dropOffDate) return true;
    return Math.round((new Date(dropOffDate) - new Date(pickUpDate)) / DAY_MS) >= minDays;
};

export const bookingFormValidationSchema = Yup.object({
    pickUpLocation: Yup.string().required(t("booking.pickUpLocationRequired"))
        .test("monthly-only", t("booking.monthlyOnly"), longEnoughForLocation),
    dropOffLocation: Yup.string().required(t("booking.dropOffLocationRequired"))
        .test("monthly-only", t("booking.monthlyOnly"), longEnoughForLocation),
    pickUpDate: Yup.date().required(t("booking.pickUpDateRequired")),
    pickUpTime: Yup.string().required(t("booking.pickUpTimeRequired")),
    dropOffDate: Yup.date().required(t("booking.dropOffDateRequired")),
    dropOffTime: Yup.string().required(t("booking.dropOffTimeRequired")),
    terms: Yup.bool().oneOf([true], t("booking.termsRequired"))
});

/////////////// USER VALIDATIONS ///////////////

// PROFILE FORM
export const userProfileFormValidationSchema = Yup.object({
    firstName: Yup.string()
        .min(2, t("userProfile.firstNameMin"))
        .max(50, t("userProfile.firstNameMax"))
        .required(t("userProfile.firstNameRequired")),
    lastName: Yup.string()
        .min(2, t("userProfile.lastNameMin"))
        .max(50, t("userProfile.lastNameMax"))
        .required(t("userProfile.lastNameRequired")),
    email: Yup.string()
        .email(t("userProfile.emailInvalid"))
        .required(t("userProfile.emailRequired")),
    phoneNumber: Yup.string()
        .required(t("userProfile.phoneRequired")),
    address: Yup.string()
        .min(5, t("userProfile.addressMin"))
        .max(50, t("userProfile.addressMax"))
        .required(t("userProfile.addressRequired")),
    zipCode: Yup.string()
        .matches(/^[0-9]+$/, t("userProfile.zipDigitsOnly"))
        .min(4, t("userProfile.zipMin"))
        .max(6, t("userProfile.zipMax"))
        .required(t("userProfile.zipRequired")),
});

// PASSWORD FORM
export const userPasswordFormValidationSchema = Yup.object({
    oldPassword: Yup.string()
        .required(t("userPassword.oldPasswordRequired")),
    newPassword: Yup.string()
        .min(8, t("userPassword.newPasswordMin"))
        .matches(/[a-z]+/, t("userPassword.newPasswordLower"))
        .matches(/[A-Z]+/, t("userPassword.newPasswordUpper"))
        .matches(/\d+/, t("userPassword.newPasswordNumber"))
        .matches(/[@$!%*#?&.]+/, t("userPassword.newPasswordSpecial"))
        .required(t("userPassword.newPasswordRequired")),
    confirmPassword: Yup.string()
        .oneOf([Yup.ref("newPassword"), null], t("userPassword.confirmPasswordMatch"))
        .required(t("userPassword.confirmPasswordRequired")),
});


/////////////// ADMIN VALIDATIONS ///////////////

// Customer record (individual or corporate). Only identity + email are hard
// requirements — a walk-in customer often has no full address on file.
export const adminUserDetailsFormValidationSchema = Yup.object({
    customerType: Yup.string().oneOf(["Bireysel", "Kurumsal"]),
    email: Yup.string()
        .email(t("adminUser.emailInvalid"))
        .required(t("adminUser.emailRequired")),
    companyTitle: Yup.string().when("customerType", {
        is: "Kurumsal",
        then: (s) => s.trim().required(t("adminUser.companyTitleRequired")),
        otherwise: (s) => s.nullable(),
    }),
    firstName: Yup.string().when("customerType", {
        is: "Kurumsal",
        then: (s) => s.nullable(),
        otherwise: (s) => s.trim().required(t("adminUser.firstNameRequired")),
    }),
    lastName: Yup.string().when("customerType", {
        is: "Kurumsal",
        then: (s) => s.nullable(),
        otherwise: (s) => s.trim().required(t("adminUser.lastNameRequired")),
    }),
    // Bireysel: 11 haneli TC kimlik no, ya da yabancı uyruklu müşteriler için
    // pasaport numarası (harf+rakam karışık, 5-20 karakter) — bkz. customer-fields.js
    // assertNationalId (backend'de de aynı iki biçim kabul edilir).
    nationalId: Yup.string().when("customerType", {
        is: "Kurumsal",
        then: (s) => s.matches(/^\d{10}$/, t("adminUser.taxNoInvalid")).required(t("adminUser.taxNoRequired")),
        otherwise: (s) => s
            .required(t("adminUser.tcRequired"))
            .test("tc-or-passport", t("adminUser.tcInvalid"), (value) => !!value && (/^\d{11}$/.test(value) || /^[A-Za-z0-9]{5,20}$/.test(value))),
    }),
    authorizedNationalId: Yup.string().when("customerType", {
        is: "Kurumsal",
        then: (s) => s.matches(/^\d{11}$/, t("adminUser.authorizedTcInvalid")).required(t("adminUser.authorizedTcRequired")),
        otherwise: (s) => s.nullable(),
    }),
    // Optional — not every walk-in customer's birth date is on file. If given
    // it just can't be in the future.
    birthDate: Yup.string()
        .nullable()
        .test("not-future", t("adminUser.birthDateFuture"), (value) => !value || new Date(value) <= new Date()),
});

// ADMIN CONTRACT DETAIL FORM
export const adminReservationDetailsFormValidationSchema = Yup.object({
    pickUpLocation: Yup.string().required(t("adminReservation.pickUpLocationRequired")),
    dropOffLocation: Yup.string().required(t("adminReservation.dropOffLocationRequired")),
    pickUpDate: Yup.string().required(t("adminReservation.pickUpDateRequired")),
    pickUpTime: Yup.string().required(t("adminReservation.pickUpTimeRequired")),
    dropOffDate: Yup.string().required(t("adminReservation.dropOffDateRequired")),
    dropOffTime: Yup.string().required(t("adminReservation.dropOffTimeRequired")),
    carId: Yup.string().required(t("adminReservation.carRequired")),
    userId: Yup.string().required(t("adminReservation.customerRequired")),
    lessorCompany: Yup.string().oneOf(["SAIR", "MOVILO"], t("adminReservation.lessorCompanyRequired")).required(t("adminReservation.lessorCompanyRequired")),
});

// ADMIN RESERVATION (BOOKING) FORM
export const adminReservationBookingValidationSchema = Yup.object({
    pickUpLocation: Yup.string().required(t("adminReservation.pickUpLocationRequired")),
    pickUpDate: Yup.string().required(t("adminReservation.pickUpDateRequired")),
    pickUpTime: Yup.string().required(t("adminReservation.pickUpTimeRequired")),
    dropOffDate: Yup.string().required(t("adminReservation.dropOffDateRequired")),
    dropOffTime: Yup.string().required(t("adminReservation.dropOffTimeRequired")),
    carId: Yup.string().required(t("adminReservation.carRequired")),
    userId: Yup.string().required(t("adminReservation.customerRequired")),
});

// VEHICLE SUB-RECORD FORMS (insurance / tax / maintenance / inspection)
const tRec = (key) => () => i18n.t(`vehicleRecords.${key}`, { ns: "validation" });

const optionalNumber = () =>
    Yup.number()
        .transform((value, original) => (original === "" || original === null ? undefined : value))
        .typeError(tRec("numberInvalid"))
        .min(0, tRec("numberMin"))
        .nullable();

const optionalDate = () =>
    Yup.date()
        .transform((value, original) => (original === "" || original === null ? undefined : value))
        .typeError(tRec("dateInvalid"))
        .nullable();

export const vehicleInsuranceValidationSchema = Yup.object({
    type: Yup.string().required(tRec("required")),
    company: Yup.string().trim().required(tRec("required")),
    policyNo: Yup.string().trim().required(tRec("required")),
    startDate: Yup.date().typeError(tRec("dateInvalid")).required(tRec("required")),
    endDate: Yup.date()
        .typeError(tRec("dateInvalid"))
        .min(Yup.ref("startDate"), tRec("endAfterStart"))
        .required(tRec("required")),
    premium: optionalNumber(),
    notes: Yup.string(),
});

export const vehicleTaxValidationSchema = Yup.object({
    period: Yup.number()
        .typeError(tRec("numberInvalid"))
        .integer(tRec("numberInvalid"))
        .min(1900, tRec("numberInvalid"))
        .max(2999, tRec("numberInvalid"))
        .required(tRec("required")),
    installment: Yup.number().oneOf([1, 2], tRec("required")).required(tRec("required")),
    amount: optionalNumber(),
    dueDate: optionalDate(),
    paidDate: optionalDate(),
    notes: Yup.string(),
});

export const vehicleMaintenanceValidationSchema = Yup.object({
    type: Yup.string().required(tRec("required")),
    date: Yup.date().typeError(tRec("dateInvalid")).required(tRec("required")),
    odometer: optionalNumber(),
    vendor: Yup.string(),
    description: Yup.string().trim().required(tRec("required")),
    cost: optionalNumber(),
    nextDate: optionalDate(),
    nextOdometer: optionalNumber(),
});

export const vehicleInspectionValidationSchema = Yup.object({
    type: Yup.string().required(tRec("required")),
    date: Yup.date().typeError(tRec("dateInvalid")).required(tRec("required")),
    result: Yup.string().required(tRec("required")),
    expiryDate: optionalDate(),
    station: Yup.string(),
    cost: optionalNumber(),
    notes: Yup.string(),
});

// ADMIN VEHICLE FORM
export const adminVehicleFormValidationSchema = Yup.object({
    brand: Yup.string()
        .required(t("adminVehicle.brandRequired")),
    model: Yup.string()
        .required(t("adminVehicle.modelRequired")),
    licensePlate: Yup.string()
        .required(t("adminVehicle.licensePlateRequired")),
    transmission: Yup.string()
        .required(t("adminVehicle.transmissionRequired")),
    fuelType: Yup.string()
        .required(t("adminVehicle.fuelTypeRequired")),
    bodyType: Yup.string()
        .required(t("adminVehicle.bodyTypeRequired"))
});
