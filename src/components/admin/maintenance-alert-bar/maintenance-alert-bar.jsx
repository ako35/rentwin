import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { GiCarWheel, GiMechanicGarage } from "react-icons/gi";
import moment from "moment/moment";
import {
  BsCalendar2Week,
  BsShieldCheck,
  BsShield,
  BsReceipt,
  BsSignpost2,
  BsFileEarmarkText,
  BsPersonBadge,
  BsPen,
  BsBroadcast,
} from "react-icons/bs";
import { utils } from "../../../utils";
import { constants } from "../../../constants";
import RowLink from "../row-link/row-link";
import { alertText, alertTitle, formatDateTime, severityClass } from "../telematics/telematics-format";
import "../telematics/telematics.scss";
import "./maintenance-alert-bar.scss";

const CATEGORIES = [
  { key: "maintenance", icon: <GiMechanicGarage /> },
  { key: "inspection", icon: <GiCarWheel /> },
  { key: "insurance", icon: <BsShieldCheck /> },
  { key: "kasko", icon: <BsShield /> },
  { key: "tax", icon: <BsReceipt /> },
];

const HGS_KEY = "hgsPending";
const INVOICE_KEY = "invoicePending";
const KBS_KEY = "kbsPending";
const SIGN_KEY = "signPending";
const APPOINTMENT_KEY = "inspectionAppointments";
const GPS_KEY = "gpsAlerts";

// Open GPS alerts (Faz 3), newest first; the full list lives on its own page.
const GpsAlertsTable = ({ rows }) => {
  const { t, i18n } = useTranslation("admin");
  return (
    <table className="maintenance-alert-bar__table maintenance-alert-bar__table--gps">
      <thead>
        <tr>
          <th>{t("telematics.alerts.col.time")}</th>
          <th>{t("alertBar.col.plate")}</th>
          <th>{t("telematics.alerts.col.alert")}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id} className="maintenance-alert-bar__rowlink row-link-host">
            <td>
              <RowLink to={`${constants.routes.adminVehicles}/${row.vehicleId}?tab=location`} label={row.licensePlate} />
              <span className={severityClass(row.severity)}>{t(`telematics.alerts.severity.${row.severity}`)}</span>{" "}
              {formatDateTime(row.occurredAt, i18n.language)}
            </td>
            <td className="maintenance-alert-bar__plate">{row.licensePlate || "—"}</td>
            <td title={alertText(row, t, i18n.language)}>
              <strong>{alertTitle(row, t)}</strong> — {alertText(row, t, i18n.language)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

// Maps an alert category to the vehicle-detail record tab it belongs to —
// Sigorta and Kasko are both entries on the vehicle form's single "insurance"
// tab (two-pane Sigorta/Kasko view), so both point there.
const VEHICLE_TAB_BY_CATEGORY = {
  maintenance: "maintenance",
  inspection: "inspection",
  insurance: "insurance",
  kasko: "insurance",
  tax: "tax",
};

const custName = (u) =>
  (u?.companyTitle || `${u?.firstName || ""} ${u?.lastName || ""}`.trim() || "—");

// KABİS Bekleyen (release leg) and the rest: contracts that only ever land
// here once closed, so a single "closed at" date column is enough.
const ClosedContractsTable = ({ rows }) => {
  const { t } = useTranslation("admin");
  return (
    <table className="maintenance-alert-bar__table maintenance-alert-bar__table--hgs">
      <thead>
        <tr>
          <th>{t("alertBar.col.contractNo")}</th>
          <th>{t("alertBar.col.plate")}</th>
          <th>{t("alertBar.col.customer")}</th>
          <th>{t("alertBar.col.closedAt")}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id} className="maintenance-alert-bar__rowlink row-link-host">
            <td>
              <RowLink to={`${constants.routes.adminContracts}/${row.id}`} label={row.contractNo || row.car?.licensePlate} />
              {row.contractNo || "—"}
            </td>
            <td className="maintenance-alert-bar__plate">{row.car?.licensePlate || "—"}</td>
            <td title={custName(row.user)}>{custName(row.user)}</td>
            <td>{utils.functions.getDate(row.returnedAt || row.dropOffTime)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

// Vehicle swaps whose KABİS steps (previous car released / new car filed)
// are still open — one row per swap, linking to its contract.
const plateOf = (label) => String(label || "").split(" — ").pop();
const KbsSwapTable = ({ rows }) => {
  const { t } = useTranslation("admin");
  return (
    <table className="maintenance-alert-bar__table maintenance-alert-bar__table--kbs">
      <thead>
        <tr>
          <th>{t("alertBar.col.contractNo")}</th>
          <th>{t("alertBar.col.swap")}</th>
          <th>{t("alertBar.col.customer")}</th>
          <th>{t("alertBar.col.changeDate")}</th>
          <th>{t("alertBar.col.kbsTodo")}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id} className="maintenance-alert-bar__rowlink row-link-host">
            <td>
              <RowLink to={`${constants.routes.adminContracts}/${row.contractId}`} label={row.contractNo || plateOf(row.newCarLabel)} />
              {row.contractNo || "—"}
            </td>
            <td className="maintenance-alert-bar__plate">
              {plateOf(row.previousCarLabel)} → {plateOf(row.newCarLabel)}
            </td>
            <td title={custName(row.user)}>{custName(row.user)}</td>
            <td>{utils.functions.getDateUTC(row.changeDate)}</td>
            <td>
              {[row.pending?.oldRelease && t("alertBar.kbsSwapOld"), row.pending?.newFiling && t("alertBar.kbsSwapNew")]
                .filter(Boolean)
                .join(" · ")}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

// HGS Kontrolü, KABİS Bekleyen and Fatura Bekleyen (open MONTHLY leg) all mix
// open and closed contracts — the check/filing/invoicing is due before the
// rental is over, not only once it's returned — so their rows carry their
// own status badge instead of a single "closed at" date. Shared table for all three.
const MixedStatusTable = ({ rows }) => {
  const { t } = useTranslation("admin");
  const { t: tCommon } = useTranslation("common");
  return (
    <table className="maintenance-alert-bar__table maintenance-alert-bar__table--kbs">
      <thead>
        <tr>
          <th>{t("alertBar.col.contractNo")}</th>
          <th>{t("alertBar.col.plate")}</th>
          <th>{t("alertBar.col.customer")}</th>
          <th>{t("alertBar.col.pickUpDate")}</th>
          <th>{t("alertBar.col.status")}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id} className="maintenance-alert-bar__rowlink row-link-host">
            <td>
              <RowLink to={`${constants.routes.adminContracts}/${row.id}`} label={row.contractNo || row.car?.licensePlate} />
              {row.contractNo || "—"}
            </td>
            <td className="maintenance-alert-bar__plate">{row.car?.licensePlate || "—"}</td>
            <td title={custName(row.user)}>{custName(row.user)}</td>
            <td>{utils.functions.getDate(row.pickUpTime)}</td>
            <td>
              <span className={`maintenance-alert-bar__status maintenance-alert-bar__status--${(row.status || "").toLowerCase()}`}>
                {tCommon(`options.contractStatus.${row.status}`)}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

const MaintenanceAlertBar = ({
  alerts,
  hgsPending = [],
  invoicePending = [],
  kbsPending = [],
  kbsReleasePending = [],
  kbsSwapPending = [],
  signPending = [],
  inspectionAppointments = [],
  appointmentReminderDays = 7,
  gpsAlerts = null,
}) => {
  const { t, i18n } = useTranslation("admin");
  const [open, setOpen] = useState(null);

  const categories = alerts?.categories || {};
  const isSpecialTab = (key) =>
    key === HGS_KEY ||
    key === INVOICE_KEY ||
    key === KBS_KEY ||
    key === SIGN_KEY ||
    key === APPOINTMENT_KEY ||
    key === GPS_KEY;
  // The GPS tab only shows once a vehicle has a tracker (or alerts exist).
  const showGps = !!gpsAlerts && (gpsAlerts.trackedCount > 0 || gpsAlerts.openCount > 0);
  const gpsItems = gpsAlerts?.items || [];
  const gpsUrgent = gpsItems.some((a) => a.severity !== "INFO");
  const kbsCount = kbsPending.length + kbsReleasePending.length + kbsSwapPending.length;

  const activeList = open && !isSpecialTab(open) ? categories[open] || [] : [];

  return (
    <div className="maintenance-alert-bar">
      <div className="maintenance-alert-bar__row">
        <div className="maintenance-alert-bar__tabs">
          {CATEGORIES.map(({ key, icon }) => {
            const list = categories[key] || [];
            return (
              <button
                key={key}
                type="button"
                className={
                  "maintenance-alert-bar__tab" +
                  (list.length ? " maintenance-alert-bar__tab--due maintenance-alert-bar__tab--overdue" : "") +
                  (open === key ? " maintenance-alert-bar__tab--active" : "")
                }
                onClick={() => setOpen(open === key ? null : key)}
              >
                {icon} {t(`alertBar.${key}`)} ({list.length})
              </button>
            );
          })}

          <button
            type="button"
            className={
              "maintenance-alert-bar__tab" +
              (hgsPending.length ? " maintenance-alert-bar__tab--due maintenance-alert-bar__tab--overdue" : "") +
              (open === HGS_KEY ? " maintenance-alert-bar__tab--active" : "")
            }
            onClick={() => setOpen(open === HGS_KEY ? null : HGS_KEY)}
          >
            <BsSignpost2 /> {t("alertBar.hgs")} ({hgsPending.length})
          </button>

          <button
            type="button"
            className={
              "maintenance-alert-bar__tab" +
              (invoicePending.length ? " maintenance-alert-bar__tab--due maintenance-alert-bar__tab--overdue" : "") +
              (open === INVOICE_KEY ? " maintenance-alert-bar__tab--active" : "")
            }
            onClick={() => setOpen(open === INVOICE_KEY ? null : INVOICE_KEY)}
          >
            <BsFileEarmarkText /> {t("alertBar.invoicePending")} ({invoicePending.length})
          </button>

          <button
            type="button"
            className={
              "maintenance-alert-bar__tab" +
              (kbsCount ? " maintenance-alert-bar__tab--due maintenance-alert-bar__tab--overdue" : "") +
              (open === KBS_KEY ? " maintenance-alert-bar__tab--active" : "")
            }
            onClick={() => setOpen(open === KBS_KEY ? null : KBS_KEY)}
          >
            <BsPersonBadge /> {t("alertBar.kbsPending")} ({kbsCount})
          </button>

          <button
            type="button"
            className={
              "maintenance-alert-bar__tab" +
              (signPending.length ? " maintenance-alert-bar__tab--due maintenance-alert-bar__tab--overdue" : "") +
              (open === SIGN_KEY ? " maintenance-alert-bar__tab--active" : "")
            }
            onClick={() => setOpen(open === SIGN_KEY ? null : SIGN_KEY)}
          >
            <BsPen /> {t("alertBar.signPending")} ({signPending.length})
          </button>

          {showGps && (
            <button
              type="button"
              className={
                "maintenance-alert-bar__tab" +
                (gpsAlerts.openCount ? " maintenance-alert-bar__tab--due" : "") +
                (gpsUrgent ? " maintenance-alert-bar__tab--overdue" : "") +
                (open === GPS_KEY ? " maintenance-alert-bar__tab--active" : "")
              }
              onClick={() => setOpen(open === GPS_KEY ? null : GPS_KEY)}
            >
              <BsBroadcast /> {t("alertBar.gps")} ({gpsAlerts.openCount})
            </button>
          )}
        </div>
        <button
          type="button"
          className={
            "maintenance-alert-bar__tab" +
            (inspectionAppointments.length ? " maintenance-alert-bar__tab--due maintenance-alert-bar__tab--overdue" : "") +
            (open === APPOINTMENT_KEY ? " maintenance-alert-bar__tab--active" : "")
          }
          onClick={() => setOpen(open === APPOINTMENT_KEY ? null : APPOINTMENT_KEY)}
        >
          <BsCalendar2Week /> {t("alertBar.inspectionAppointments")} ({inspectionAppointments.length})
        </button>
      </div>

      {open && !isSpecialTab(open) && (
        <div className="maintenance-alert-bar__panel">
          <div className="maintenance-alert-bar__panel-head">
            {t(`alertBar.${open}`)} —{" "}
            {open === "maintenance"
              ? t("alertBar.dueWithinKm", { km: alerts?.windowKm?.maintenance ?? 1000 })
              : t("alertBar.dueWithin", { days: alerts?.windowDays?.[open] ?? 15 })}
          </div>
          {activeList.length === 0 ? (
            <div className="maintenance-alert-bar__empty">{t("alertBar.none")}</div>
          ) : (
            <div className="maintenance-alert-bar__chips">
              {activeList.map((item) => {
                const urgent =
                  item.missing ||
                  (item.daysLeft != null && item.daysLeft < 0) ||
                  (item.kmLeft != null && item.kmLeft < 0);
                const statusParts = [];
                if (item.daysLeft != null) {
                  statusParts.push(
                    item.daysLeft < 0
                      ? t("alertBar.daysOverdue", { days: Math.abs(item.daysLeft) })
                      : t("alertBar.daysLeft", { days: item.daysLeft })
                  );
                }
                if (item.kmLeft != null) {
                  statusParts.push(
                    item.kmLeft < 0
                      ? t("alertBar.kmOverdue", { km: Math.abs(item.kmLeft).toLocaleString(i18n.language) })
                      : t("alertBar.kmLeft", { km: item.kmLeft.toLocaleString(i18n.language) })
                  );
                }
                const statusText = item.missing ? t("alertBar.noRecord") : statusParts.join(" · ");
                return (
                  <Link
                    key={item.vehicleId + (item.date || "missing")}
                    to={`${constants.routes.adminVehicles}/${item.vehicleId}?tab=${VEHICLE_TAB_BY_CATEGORY[open]}`}
                    className={"maintenance-alert-bar__chip" + (urgent ? " maintenance-alert-bar__chip--overdue" : "")}
                    title={`${item.name} — ${statusText}`}
                  >
                    {item.plate}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}

      {open === HGS_KEY && (
        <div className="maintenance-alert-bar__panel">
          <div className="maintenance-alert-bar__panel-head">{t("alertBar.hgsHead")}</div>
          {hgsPending.length === 0 ? (
            <div className="maintenance-alert-bar__empty">{t("alertBar.hgsNone")}</div>
          ) : (
            <MixedStatusTable rows={hgsPending} />
          )}
        </div>
      )}

      {open === APPOINTMENT_KEY && (
        <div className="maintenance-alert-bar__panel">
          <div className="maintenance-alert-bar__panel-head">
            {t("alertBar.inspectionAppointmentsHead", { days: appointmentReminderDays })}
          </div>
          {inspectionAppointments.length === 0 ? (
            <div className="maintenance-alert-bar__empty">{t("alertBar.inspectionAppointmentsNone")}</div>
          ) : (
            <table className="maintenance-alert-bar__table">
              <thead><tr>
                <th>{t("alertBar.col.plate")}</th>
                <th>{t("alertBar.col.appointmentType")}</th>
                <th>{t("alertBar.col.appointmentDate")}</th>
                <th>{t("alertBar.col.station")}</th>
                <th>{t("alertBar.col.appointmentStatus")}</th>
              </tr></thead>
              <tbody>{inspectionAppointments.map((row) => {
                const overdue = row.status === "SCHEDULED" && moment.utc(row.appointmentAt).format("YYYY-MM-DD") < moment().format("YYYY-MM-DD");
                const typeKey = row.type === "Emission" ? "emission" : "periodic";
                const statusKey = overdue ? "overdue" : (row.status || "SCHEDULED").toLowerCase();
                return (
                  <tr key={row.id}>
                    <td className="maintenance-alert-bar__plate">
                      <Link to={`${constants.routes.adminVehicles}/${row.vehicle?.id}?tab=inspection`}>
                        {row.vehicle?.licensePlate || "—"}
                      </Link>
                    </td>
                    <td>{t(`inspectionAppointments.types.${typeKey}`)}</td>
                    <td>{moment.utc(row.appointmentAt).format("DD.MM.YYYY HH:mm")}</td>
                    <td>{row.station || "—"}</td>
                    <td>{t(`inspectionAppointments.statuses.${statusKey}`)}</td>
                  </tr>
                );
              })}</tbody>
            </table>
          )}
        </div>
      )}

      {open === INVOICE_KEY && (
        <div className="maintenance-alert-bar__panel">
          <div className="maintenance-alert-bar__panel-head">{t("alertBar.invoicePendingHead")}</div>
          {invoicePending.length === 0 ? (
            <div className="maintenance-alert-bar__empty">{t("alertBar.invoicePendingNone")}</div>
          ) : (
            <MixedStatusTable rows={invoicePending} />
          )}
        </div>
      )}

      {open === KBS_KEY && (
        <div className="maintenance-alert-bar__panel">
          <div className="maintenance-alert-bar__panel-head">{t("alertBar.kbsPendingHead")}</div>
          {kbsPending.length === 0 ? (
            <div className="maintenance-alert-bar__empty">{t("alertBar.kbsPendingNone")}</div>
          ) : (
            <MixedStatusTable rows={kbsPending} />
          )}

          <div className="maintenance-alert-bar__panel-head maintenance-alert-bar__panel-head--sub">
            {t("alertBar.kbsReleasePendingHead")}
          </div>
          {kbsReleasePending.length === 0 ? (
            <div className="maintenance-alert-bar__empty">{t("alertBar.kbsReleasePendingNone")}</div>
          ) : (
            <ClosedContractsTable rows={kbsReleasePending} />
          )}

          <div className="maintenance-alert-bar__panel-head maintenance-alert-bar__panel-head--sub">
            {t("alertBar.kbsSwapPendingHead")}
          </div>
          {kbsSwapPending.length === 0 ? (
            <div className="maintenance-alert-bar__empty">{t("alertBar.kbsSwapPendingNone")}</div>
          ) : (
            <KbsSwapTable rows={kbsSwapPending} />
          )}
        </div>
      )}

      {open === GPS_KEY && showGps && (
        <div className="maintenance-alert-bar__panel">
          <div className="maintenance-alert-bar__panel-head">
            {t("alertBar.gpsHead")} ·{" "}
            <Link to={constants.routes.adminGpsAlerts}>{t("telematics.alerts.viewAll")}</Link>
          </div>
          {gpsItems.length === 0 ? (
            <div className="maintenance-alert-bar__empty">{t("alertBar.gpsNone")}</div>
          ) : (
            <GpsAlertsTable rows={gpsItems} />
          )}
        </div>
      )}

      {open === SIGN_KEY && (
        <div className="maintenance-alert-bar__panel">
          <div className="maintenance-alert-bar__panel-head">{t("alertBar.signPendingHead")}</div>
          {signPending.length === 0 ? (
            <div className="maintenance-alert-bar__empty">{t("alertBar.signPendingNone")}</div>
          ) : (
            <MixedStatusTable rows={signPending} />
          )}
        </div>
      )}
    </div>
  );
};

export default MaintenanceAlertBar;
