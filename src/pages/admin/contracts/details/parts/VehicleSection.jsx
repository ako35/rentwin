import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import moment from "moment/moment";
import { GiGasPump, GiGearStick } from "react-icons/gi";
import { BsBuilding } from "react-icons/bs";
import { CustomForm } from "../../../../../components";
import { buildFuelEighthsOptions } from "../../../../../utils/fuel-eighths";
import { computeBillableDays, lessorForLocation } from "../contract-helpers";
import { constants } from "../../../../../constants";
import "./vehicle-section.scss";

const { routes } = constants;

// Left card: pick-up / drop-off grouped side by side, an auto rental-day badge,
// the vehicle picker + a one-line summary card, then the hand-over km / fuel.
const VehicleSection = ({
  formik,
  locationNames,
  vehicleOptions,
  selectedCar,
  isCreate,
  showNoAvailable,
  extensions = [],
}) => {
  const { t } = useTranslation("admin");
  const { t: tCommon } = useTranslation("common");
  const c = (key, opts) => t(`reservations.contract.${key}`, opts);
  const fuelOptions = buildFuelEighthsOptions(t);

  // The drop-off date/time stay editable after the contract is saved — a plain
  // save re-prices the base rental off the live pick-up/drop-off window (see
  // recomputeContractFinancials). But once the contract has been extended at
  // least once, the base window freezes at the drop-off *before* the first
  // extension and only Σ extension amounts move the total from there —
  // editing dropOffTime directly at that point would silently desync the
  // displayed drop-off from what the contract is actually priced for. So the
  // field re-locks once an extension exists; the Uzatma tab is the only path
  // for pushing the drop-off out from there.
  const dropOffLocked = !isCreate && extensions.length > 0;

  // A new contract picked up at an office one company runs (Manisa → MOVİLO)
  // preselects that lessor — only while none is chosen, so it never
  // overrides a pick. KbsSection then follows with that company's portal.
  const { pickUpLocation, lessorCompany } = formik.values;
  useEffect(() => {
    if (!isCreate || lessorCompany) return;
    const lessor = lessorForLocation(pickUpLocation);
    if (lessor) formik.setFieldValue("lessorCompany", lessor);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCreate, pickUpLocation]);

  // A saved contract may carry a location that is no longer in the Location list
  // (renamed, removed, or a legacy free-text value). Keep it as an option so the
  // dropdown still shows it and a later save never silently drops it.
  const locationOptions = [
    { id: "__none", value: "", name: `— ${c("selectLocation")} —` },
    ...locationNames.map((name) => ({ id: name, value: name, name })),
  ];
  [formik.values.pickUpLocation, formik.values.dropOffLocation].forEach((val) => {
    if (val && !locationOptions.some((o) => o.value === val)) {
      locationOptions.push({ id: `keep-${val}`, value: val, name: val });
    }
  });

  const { pickUpDate, pickUpTime, dropOffDate, dropOffTime } = formik.values;
  const hasRange =
    pickUpDate &&
    dropOffDate &&
    moment(`${dropOffDate} ${dropOffTime || "00:00"}`).isAfter(`${pickUpDate} ${pickUpTime || "00:00"}`);
  const days = hasRange ? computeBillableDays(formik.values) : 0;

  return (
    <section className="contract-card contract-card--vehicle">
      <h3>
        <span>{c("leftTitle")}</span>
        {days > 0 && (
          <span className="contract-page__days-badge">{c("rentalDaysBadge", { count: days })}</span>
        )}
      </h3>

      <CustomForm
        formik={formik} name="lessorCompany" label={`* ${c("lessorCompany")}`}
        type="select"
        itemsArr={[
          { id: "__none", value: "", name: c("lessorCompanySelect") },
          { id: "SAIR", value: "SAIR", name: c("lessorCompanySAIR") },
          { id: "MOVILO", value: "MOVILO", name: c("lessorCompanyMOVILO") },
        ]}
      />

      <div className="contract-page__rentgroups">
        <div className="contract-page__rentgroup">
          <span className="contract-page__rentgroup-cap">{c("pickUpGroup")}</span>
          <CustomForm
            formik={formik} name="pickUpLocation" label={`* ${c("pickUpLocation")}`}
            type="select" itemsArr={locationOptions}
          />
          <div className="contract-page__pair contract-page__pair--even">
            <CustomForm formik={formik} name="pickUpDate" label={`* ${c("pickUpDate")}`} type="date" disabled={!isCreate} />
            <CustomForm formik={formik} name="pickUpTime" label={t("reservations.form.pickUpTime")} type="time" disabled={!isCreate} />
          </div>
        </div>

        <div className="contract-page__rentgroup">
          <span className="contract-page__rentgroup-cap">{c("dropOffGroup")}</span>
          <CustomForm
            formik={formik} name="dropOffLocation" label={`* ${c("dropOffLocation")}`}
            type="select" itemsArr={locationOptions}
          />
          <div className="contract-page__pair contract-page__pair--even">
            <CustomForm formik={formik} name="dropOffDate" label={`* ${c("dropOffDate")}`} type="date" disabled={dropOffLocked} />
            <CustomForm formik={formik} name="dropOffTime" label={t("reservations.form.dropOffTime")} type="time" disabled={dropOffLocked} />
          </div>
          {dropOffLocked && <p className="contract-page__dropoff-hint">{c("dropOffLockedHint")}</p>}
        </div>
      </div>

      <CustomForm
        formik={formik} name="carId" label={c("vehicle")}
        type="searchable-select" itemsArr={vehicleOptions} disabled={!isCreate}
      />
      {isCreate && showNoAvailable && (
        <p className="text-muted mb-2" style={{ fontSize: "0.8rem" }}>{c("noAvailableCars")}</p>
      )}
      {selectedCar && (
        <div className="contract-page__car-summary">
          {selectedCar.licensePlate && (
            <Link
              className="contract-page__plate"
              to={`${routes.adminVehicles}/${selectedCar.id}`}
              title={c("vehiclePageLinkTitle")}
            >
              {selectedCar.licensePlate}
            </Link>
          )}
          <span className="contract-page__car-specs">
            {selectedCar.transmission && (
              <span>
                <GiGearStick /> {tCommon(`options.transmissionTypes.${selectedCar.transmission}`)}
              </span>
            )}
            {selectedCar.fuelType && (
              <span>
                <GiGasPump /> {tCommon(`options.fuelTypes.${selectedCar.fuelType}`)}
              </span>
            )}
            {selectedCar.branch?.name && (
              <span>
                <BsBuilding /> {selectedCar.branch.name}
              </span>
            )}
          </span>
        </div>
      )}

      <div className="contract-page__pair">
        <CustomForm formik={formik} name="pickUpKm" label={c("pickUpKm")} type="number" />
        <CustomForm formik={formik} name="pickUpFuelEighths" label={c("pickUpFuelLevel")} type="select" itemsArr={fuelOptions} />
      </div>

      {/* Set once, by "Araç Teslim Al" (VehicleReturnModal) — read-only here so
          it always reads next to the hand-over figures above, but "Kaydet"
          never overwrites it (see buildContractDto). */}
      {formik.values.returnedAt && (
        <div className="contract-page__pair contract-page__pair--even">
          <div className="contract-page__ro-field">
            <span>{c("returnKmLabel")}</span>
            <strong>{formik.values.returnKm || formik.values.returnKm === 0 ? `${formik.values.returnKm} km` : "—"}</strong>
          </div>
          <div className="contract-page__ro-field">
            <span>{c("returnFuelLevelLabel")}</span>
            <strong>
              {formik.values.returnFuelEighths === "" || formik.values.returnFuelEighths == null
                ? "—"
                : `${formik.values.returnFuelEighths}/8`}
            </strong>
          </div>
        </div>
      )}
    </section>
  );
};

export default VehicleSection;
