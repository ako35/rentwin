import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Alert, Nav } from "react-bootstrap";
import { utils } from "../../../utils";
import { constants } from "../../../constants";
import RecordsPanel from "./records-panel";
import { RECORD_CONFIGS } from "./record-configs";
import { buildVehicleSections } from "./vehicle-form-sections";
import { useFleetPicklist } from "./use-fleet-picklist";
import VehicleIdentityTab from "./vehicle-identity-tab";
import VehicleContractsTab from "./vehicle-contracts-tab";
import VehicleDocumentsTab from "./vehicle-documents-tab";
import VehicleLocationTab from "./vehicle-location-tab";
import "./vehicle-form.scss";

const RECORD_TABS = ["insurance", "tax", "maintenance", "inspection"];
// Tabs that only exist for a saved vehicle but can still be deep-linked
// (the fleet map links straight into "location").
const EDIT_TABS = ["documents", "contracts", "location"];

const VehicleForm = ({
  mode,
  formik,
  vehicleId,
  vehicle,
  disabled = false,
  builtInWarning = false,
  onVehicleChange,
  children,
}) => {
  const { t } = useTranslation("admin");
  const { t: tCommon } = useTranslation("common");
  // Deep-link support: the dashboard's expiry-alert bar links straight into a
  // vehicle's Sigorta/Kasko, MTV, Bakım or Muayene tab via ?tab=<key>.
  const [searchParams] = useSearchParams();
  const requestedTab = searchParams.get("tab");
  const [tab, setTab] = useState(
    RECORD_TABS.includes(requestedTab) || (mode === "edit" && EDIT_TABS.includes(requestedTab))
      ? requestedTab
      : "vehicle"
  );

  const { branches, brandOptions, modelOptions, ownerOptions, plateTaken, handleModelPicked } =
    useFleetPicklist(formik);

  const sections = useMemo(
    () => buildVehicleSections({ branches, brandOptions, modelOptions, ownerOptions, t, tCommon }),
    [branches, brandOptions, modelOptions, ownerOptions, t, tCommon]
  );

  const title =
    [formik.values.brand, formik.values.model].filter(Boolean).join(" ") || t("vehicles.newTitle");

  return (
    <div className="vehicle-form">
      <header className="vehicle-form__header">
        <div className="vehicle-form__title">
          <span className="vehicle-form__plate">
            {formik.values.licensePlate || t("vehicles.form.licensePlate")}
          </span>
          <span className="vehicle-form__name">{title}</span>
          {mode === "edit" && vehicle?.status && (
            vehicle.status === "RENTED" && vehicle.activeContractId ? (
              <Link
                to={`${constants.routes.adminContracts}/${vehicle.activeContractId}`}
                className="vehicle-form__status vehicle-form__status--rented vehicle-form__status--link"
                title={t("vehicles.form.goToContract")}
              >
                {t(`vehicleStatus.${vehicle.status}`)}
              </Link>
            ) : (
              <span
                className={`vehicle-form__status vehicle-form__status--${vehicle.status.toLowerCase().replace(/_/g, "-")}`}
              >
                {t(`vehicleStatus.${vehicle.status}`)}
              </span>
            )
          )}
        </div>
        {mode === "edit" && vehicle && (
          <div className="vehicle-form__meta">
            {vehicle.createdAt && (
              <span>{t("vehicles.createdAt")}: {utils.functions.getDate(vehicle.createdAt)}</span>
            )}
            {vehicle.updatedAt && (
              <span>{t("vehicles.updatedAt")}: {utils.functions.formatDateTime(vehicle.updatedAt)}</span>
            )}
          </div>
        )}
      </header>

      <Nav
        variant="tabs"
        className="vehicle-form__tabs"
        activeKey={tab}
        onSelect={(key) => key && setTab(key)}
      >
        <Nav.Item>
          <Nav.Link eventKey="vehicle">{t("vehicles.tabs.vehicle")}</Nav.Link>
        </Nav.Item>
        {RECORD_TABS.map((key) => (
          <Nav.Item key={key}>
            <Nav.Link eventKey={key}>{t(`vehicles.tabs.${key}`)}</Nav.Link>
          </Nav.Item>
        ))}
        {mode === "edit" && (
          <Nav.Item>
            <Nav.Link eventKey="documents">{t("vehicles.tabs.documents")}</Nav.Link>
          </Nav.Item>
        )}
        {mode === "edit" && (
          <Nav.Item>
            <Nav.Link eventKey="contracts">{t("vehicles.tabs.contracts")}</Nav.Link>
          </Nav.Item>
        )}
        {mode === "edit" && (
          <Nav.Item>
            <Nav.Link eventKey="location">{t("vehicles.tabs.location")}</Nav.Link>
          </Nav.Item>
        )}
      </Nav>

      <div className="vehicle-form__body">
        {tab === "vehicle" && (
          <VehicleIdentityTab
            formik={formik}
            disabled={disabled}
            sections={sections}
            handleModelPicked={handleModelPicked}
            plateTaken={plateTaken}
          />
        )}

        {RECORD_TABS.map(
          (key) =>
            tab === key && (
              <RecordsPanel
                key={key}
                vehicleId={vehicleId}
                config={RECORD_CONFIGS[key]}
                vehicle={vehicle}
                onVehicleChange={onVehicleChange}
              />
            )
        )}

        {tab === "documents" && <VehicleDocumentsTab vehicleId={vehicleId} />}

        {tab === "contracts" && <VehicleContractsTab vehicleId={vehicleId} />}

        {tab === "location" && <VehicleLocationTab vehicleId={vehicleId} plate={formik.values.licensePlate} />}
      </div>

      {builtInWarning && (
        <Alert variant="warning" className="mt-4">
          {t("vehicles.builtInWarning")}
        </Alert>
      )}

      <div className="vehicle-form__footer">{children}</div>
    </div>
  );
};

export default VehicleForm;
