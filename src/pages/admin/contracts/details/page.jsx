import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useFormik } from "formik";
import { useTranslation } from "react-i18next";
import { Form } from "react-bootstrap";
import moment from "moment/moment";
import { constants } from "../../../../constants";
import { utils } from "../../../../utils";
import { services } from "../../../../services";
import { Loading } from "../../../../components";
import { ReviewQrModal } from "../../../../components/admin";
import { useContractData } from "./use-contract-data";
import ContractRibbon from "./parts/ContractRibbon";
import VehicleSection from "./parts/VehicleSection";
import KbsSection from "./parts/KbsSection";
import SignatureSection from "./parts/SignatureSection";
import HgsSection from "./parts/HgsSection";
import RouteSection from "./parts/RouteSection";
import ContractRightCard from "./parts/ContractRightCard";
import ContractActions from "./parts/ContractActions";
import NewCustomerModal from "./parts/NewCustomerModal";
import VehicleReturnModal from "./parts/VehicleReturnModal";
import {
  fetchCustomers,
  formatMoney,
  computeBillableDays,
  computePricing,
  buildContractDto,
  buildVehicleOptions,
  buildRecordLabels,
  isBusinessPhone,
  toWhatsAppNumber,
  titleCaseTr,
  custLabel,
} from "./contract-helpers";
import "./style.scss";

const { routes } = constants;

const ContractDetail = () => {
  const { contractId } = useParams();
  const isCreate = !contractId;
  const navigate = useNavigate();
  const { key: navKey } = useLocation();
  const { t } = useTranslation("admin");
  const { i18n } = useTranslation("common");

  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [newCustModal, setNewCustModal] = useState(false);
  const [newCustTarget, setNewCustTarget] = useState("userId");
  const [returnModal, setReturnModal] = useState(false);
  const [reviewQr, setReviewQr] = useState(false);
  const [reviewAskedNow, setReviewAskedNow] = useState(null);

  const {
    loading,
    vehicles, locations, customers, customer, meta,
    initialValues, availableCars, extensions, vehicleChanges, invoices,
    setCustomers, setAvailableCars,
    loadData, loadPayments, loadInvoices, refreshCustomer, refreshCustomers,
  } = useContractData({ isCreate, contractId });

  // A recorded payment moves the customer's cari balance but not the contract
  // itself — refresh the payments list and the customer block, not the form.
  const handlePaymentsChange = () => {
    loadPayments();
    refreshCustomer();
  };

  const money = (v) => formatMoney(v, i18n.language);

  const onSubmit = async (values) => {
    setUpdating(true);
    const dto = buildContractDto(values);

    if (isCreate) {
      try {
        const { id } = await services.contract.createContract({
          carId: values.carId,
          userId: values.userId,
          pickUpLocation: values.pickUpLocation,
          dropOffLocation: values.dropOffLocation || values.pickUpLocation,
          pickUpTime: dto.pickUpTime,
          dropOffTime: dto.dropOffTime,
        });
        let patched = true;
        try {
          await services.contract.updateContract(values.carId, id, dto);
        } catch {
          patched = false;
        }
        utils.functions.swalToast(
          patched ? t("reservations.contract.createdSuccess") : t("reservations.toasts.updateError"),
          patched ? "success" : "warning"
        );
        navigate(`${routes.adminContracts}/${id}`);
      } catch {
        utils.functions.swalToast(t("newContract.error"), "error");
        setUpdating(false);
      }
      return;
    }

    try {
      await services.contract.updateContract(values.carId, contractId, dto);
      utils.functions.swalToast(t("reservations.toasts.updateSuccess"), "success");
      loadData();
    } catch {
      utils.functions.swalToast(t("reservations.toasts.updateError"), "error");
    } finally {
      setUpdating(false);
    }
  };

  const formik = useFormik({
    initialValues,
    validationSchema: utils.validations.adminReservationDetailsFormValidationSchema,
    onSubmit,
    enableReinitialize: true,
    validateOnMount: true,
  });

  // Create mode: keep the vehicle picker limited to cars actually free for the
  // chosen date range (and not out of service). Refetch whenever the range changes.
  const { pickUpDate, pickUpTime, dropOffDate, dropOffTime } = formik.values;
  useEffect(() => {
    if (!isCreate || !pickUpDate || !dropOffDate) return;
    if (!moment(`${dropOffDate} ${dropOffTime || "00:00"}`).isAfter(`${pickUpDate} ${pickUpTime || "00:00"}`)) return;
    let cancelled = false;
    services.contract
      .getAvailableCars({
        pickUpTime: utils.functions.combineDateAndTime(pickUpDate, pickUpTime || "00:00"),
        dropOffTime: utils.functions.combineDateAndTime(dropOffDate, dropOffTime || "00:00"),
      })
      .then((list) => {
        if (cancelled) return;
        const cars = Array.isArray(list) ? list : [];
        setAvailableCars(cars);
        if (formik.values.carId && !cars.some((c) => c.id === formik.values.carId)) {
          formik.setFieldValue("carId", "");
        }
      })
      .catch(() => !cancelled && setAvailableCars([]));
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCreate, pickUpDate, pickUpTime, dropOffDate, dropOffTime]);

  const handleDelete = () => {
    utils.functions
      .swalQuestion(t("reservations.toasts.deleteConfirmTitle"), t("reservations.toasts.deleteConfirmText"), {
        danger: true,
      })
      .then(async (res) => {
        if (!res.isConfirmed) return;
        setDeleting(true);
        try {
          await services.contract.deleteContract(contractId);
          await utils.functions.swalToast(t("reservations.toasts.deleteSuccess"), "success");
          navigate(routes.adminContracts);
        } catch {
          utils.functions.swalToast(t("reservations.toasts.deleteError"), "error");
        } finally {
          setDeleting(false);
        }
      });
  };

  // Contract lifecycle: "Araç Teslim Al" -> DONE, "Kontratı İptal Et" ->
  // CANCELLED, "Geri Aç" -> CREATED. Each confirms, calls its endpoint, reloads.
  const runStatusAction = (apiCall, titleKey, textKey, successKey) => () => {
    utils.functions
      .swalQuestion(t(`reservations.contract.${titleKey}`), t(`reservations.contract.${textKey}`))
      .then(async (res) => {
        if (!res.isConfirmed) return;
        setUpdating(true);
        try {
          await apiCall(contractId);
          utils.functions.swalToast(t(`reservations.contract.${successKey}`), "success");
          loadData();
        } catch {
          utils.functions.swalToast(t("reservations.toasts.updateError"), "error");
        } finally {
          setUpdating(false);
        }
      });
  };

  // "Araç Teslim Al" opens the return modal — the operator enters the hand-back
  // km/fuel there, overage is auto-priced, and the contract closes on confirm.
  const handleVehicleReturn = () => setReturnModal(true);

  const handleReturned = () => {
    setReturnModal(false);
    utils.functions.swalToast(t("reservations.contract.returnedSuccess"), "success");
    loadData();
  };

  const handleCancelContract = runStatusAction(
    services.contract.cancelContract, "cancelConfirmTitle", "cancelConfirmText", "cancelledSuccess"
  );
  const handleReopen = runStatusAction(
    services.contract.reopenContract, "reopenConfirmTitle", "reopenConfirmText", "reopenedSuccess"
  );

  // A closed contract hides "Kaydet" (see ContractActions), so KABİS edits
  // made after close (a filing that was forgotten, a wrong date or portal, the
  // release) can't ride the normal form-save — they patch straight through,
  // same as cancel/reopen/return above. Everything else on the form is locked,
  // so the rest of the DTO is just the saved contract echoed back.
  const handleKbsSaveLocked = async (overrides = {}) => {
    setUpdating(true);
    try {
      const dto = buildContractDto({ ...formik.values, ...overrides });
      await services.contract.updateContract(formik.values.carId, contractId, dto);
      utils.functions.swalToast(t("reservations.toasts.updateSuccess"), "success");
      loadData();
    } catch {
      utils.functions.swalToast(t("reservations.toasts.updateError"), "error");
    } finally {
      setUpdating(false);
    }
  };

  // Unlike KBS release, this one patches straight through regardless of
  // `locked`: it's a single, self-contained stamp (not a multi-field edit the
  // operator might want to review before committing), so there's no reason to
  // make it depend on remembering to hit "Kaydet" — open or closed, checking
  // the switch saves immediately.
  const handleSignedChange = async (signedAt) => {
    setUpdating(true);
    try {
      const dto = buildContractDto({ ...formik.values, signedAt });
      await services.contract.updateContract(formik.values.carId, contractId, dto);
      utils.functions.swalToast(t("reservations.toasts.updateSuccess"), "success");
      loadData();
    } catch {
      utils.functions.swalToast(t("reservations.toasts.updateError"), "error");
    } finally {
      setUpdating(false);
    }
  };

  const openNewCust = (target = "userId") => {
    setNewCustTarget(target);
    setNewCustModal(true);
  };

  const handleNewCustomerCreated = async (created) => {
    setCustomers(await fetchCustomers().catch(() => []));
    formik.setFieldValue(newCustTarget, created.id);
    setNewCustModal(false);
  };

  const selectedCar = useMemo(
    () => [...vehicles, ...availableCars].find((v) => v.id === formik.values.carId),
    [vehicles, availableCars, formik.values.carId]
  );

  // Switching to a *different* vehicle than the form loaded with pulls that car's
  // current odometer + fuel into the hand-over fields (they start empty in create
  // mode, stay editable). An opened contract keeps the snapshot it was saved with.
  const fuelPrefillFor = useRef(undefined);
  useEffect(() => {
    const carId = formik.values.carId;
    const baseline = initialValues.carId || "";
    if (carId === baseline) {
      fuelPrefillFor.current = carId;
      return;
    }
    if (carId === fuelPrefillFor.current) return;
    fuelPrefillFor.current = carId;
    if (!carId) {
      formik.setFieldValue("pickUpKm", "");
      formik.setFieldValue("pickUpFuelEighths", "");
      return;
    }
    if (!selectedCar) {
      fuelPrefillFor.current = undefined; // car object not loaded yet — retry when it is
      return;
    }
    formik.setFieldValue("pickUpKm", selectedCar.currentKm ?? "");
    formik.setFieldValue(
      "pickUpFuelEighths",
      selectedCar.currentFuelEighths != null ? String(selectedCar.currentFuelEighths) : ""
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formik.values.carId, selectedCar, initialValues.carId]);

  const billableDays = useMemo(() => computeBillableDays(formik.values), [formik.values]);

  // Backend-computed from the ledger, not summed from `payments` here — a
  // collection recorded from the Finans/Cari screen and tagged to this
  // contract counts too, not just ones entered on this screen's Tahsilat tab.
  const collected = meta.collected ?? 0;

  const pricing = useMemo(
    () => computePricing(formik.values, billableDays, extensions),
    [formik.values, billableDays, extensions]
  );

  const locationNames = locations.map((l) => l.name);
  const carList = isCreate ? availableCars : vehicles;
  const vehicleOptions = buildVehicleOptions(carList, {
    isCreate,
    placeholder: t("newContract.selectVehicle"),
  });
  const recordLabels = buildRecordLabels(t);

  // A closed contract (returned or cancelled) is read-only until reopened.
  const contractStatus = formik.values.status;
  const locked = !isCreate && (contractStatus === "DONE" || contractStatus === "CANCELLED");

  // "Google Yorumu İste" on a returned contract: WhatsApp chat with the
  // customer, review request pre-typed. No usable phone (or our own number
  // stored by mistake) → no button.
  const reviewPhone = isBusinessPhone(customer?.phoneNumber) ? "" : toWhatsAppNumber(customer?.phoneNumber);
  const reviewRequestHref = reviewPhone
    ? `https://wa.me/${reviewPhone}?text=${encodeURIComponent(
        t("reservations.contract.reviewRequest.message", {
          name: titleCaseTr(customer?.firstName || customer?.companyTitle),
          url: constants.website.googleReviewUrl,
        })
      )}`
    : "";
  // Opening it also ticks the customer off the "Google Yorumu İste" list.
  // Each customer is asked once: after that the button only shows the date.
  const reviewRequestedAt = reviewAskedNow || customer?.googleReviewRequestedAt;
  const handleReviewRequest = () => {
    if (!customer?.id) return;
    setReviewAskedNow(new Date().toISOString());
    services.review.markGoogleReviewRequested(customer.id).catch(() => setReviewAskedNow(null));
  };

  if (loading) return <Loading />;

  return (
    <div className="contract-page contract-page--detail">
      <ContractRibbon
        isCreate={isCreate}
        contractId={contractId}
        contractNo={formik.values.contractNo}
        status={contractStatus}
        updatedAt={meta.updatedAt}
      />

      <Form noValidate onSubmit={formik.handleSubmit}>
        <div className="contract-page__grid">
          {/* ---------- LEFT ---------- */}
          <div className="contract-page__col">
            <fieldset className="contract-page__fieldset" disabled={locked}>
              <VehicleSection
                formik={formik}
                locationNames={locationNames}
                vehicleOptions={vehicleOptions}
                selectedCar={selectedCar}
                isCreate={isCreate}
                showNoAvailable={!availableCars.length}
                extensions={extensions}
              />
            </fieldset>
            {/* KABİS stays editable after the contract closes — a forgotten
                filing can be entered, and a still-filed rental released, days
                later — so this card sits outside the fieldset that locks the
                rest of the form and saves itself (onSaveLocked) while closed. */}
            {!isCreate && (
              <KbsSection
                formik={formik}
                locked={locked}
                onReleaseLocked={() => handleKbsSaveLocked({ kbsReleasedAt: moment().toISOString() })}
                onSaveLocked={() => handleKbsSaveLocked()}
                contractId={contractId}
                vehicleChanges={vehicleChanges}
              />
            )}
            {/* Same reasoning as KABİS above: signing is tracked at hand-back
                as often as at pickup, so this stays usable after the contract
                closes instead of locking with the rest of the form. */}
            {!isCreate && (
              <SignatureSection
                formik={formik}
                locked={locked}
                onChangeSigned={handleSignedChange}
                contractId={contractId}
              />
            )}
            {/* HGS check-ins stay usable after the contract closes too — the
                toll query itself often only comes in a few days after drop-off. */}
            {!isCreate && (
              <HgsSection formik={formik} contractId={contractId} />
            )}
            {/* GPS rotası: kontrat dönemine kırpılmış, gerekçeyle açılır ve
                kayda geçer (KVKK). İptal edilen kontratın dönemi yoktur. */}
            {!isCreate && contractStatus !== "CANCELLED" && <RouteSection contractId={contractId} />}
          </div>

          {/* ---------- RIGHT ---------- */}
          <div className="contract-page__col">
            <ContractRightCard
              isCreate={isCreate}
              contractId={contractId}
              formik={formik}
              navKey={navKey}
              customers={customers}
              customer={customer}
              invoices={invoices}
              extensions={extensions}
              vehicleChanges={vehicleChanges}
              refreshCustomers={refreshCustomers}
              onRequestNewCustomer={openNewCust}
              onInvoicesChange={loadInvoices}
              loadData={loadData}
              loadPayments={handlePaymentsChange}
              selectedCar={selectedCar}
              billableDays={billableDays}
              pricing={pricing}
              collected={collected}
              recordLabels={recordLabels}
              money={money}
              locked={locked}
            />
          </div>
        </div>

        <ContractActions
          isCreate={isCreate}
          contractId={contractId}
          updating={updating}
          deleting={deleting}
          canSave={isCreate ? formik.isValid : formik.isValid && formik.dirty}
          errors={isCreate ? formik.errors : undefined}
          status={contractStatus}
          reviewRequestHref={reviewRequestHref}
          reviewRequestedAt={reviewRequestedAt}
          onReviewRequest={handleReviewRequest}
          onShowReviewQr={() => setReviewQr(true)}
          onDiscard={() => navigate(routes.adminContracts)}
          onDelete={handleDelete}
          onVehicleReturn={handleVehicleReturn}
          onCancelContract={handleCancelContract}
          onReopen={handleReopen}
        />
      </Form>

      {/* At car return: the customer scans the review QR on this screen. */}
      <ReviewQrModal
        show={reviewQr}
        onHide={() => setReviewQr(false)}
        customerName={customer ? titleCaseTr(custLabel(customer)) : undefined}
        onMarkRequested={customer?.id ? handleReviewRequest : undefined}
      />
      <NewCustomerModal
        show={newCustModal}
        onHide={() => setNewCustModal(false)}
        onCreated={handleNewCustomerCreated}
      />

      <VehicleReturnModal
        show={returnModal}
        onHide={() => setReturnModal(false)}
        contractId={contractId}
        values={formik.values}
        billableDays={billableDays}
        money={money}
        onReturned={handleReturned}
      />
    </div>
  );
};

// Re-key on the route param so "create" -> "/:id" (after "Oluştur ve Aç") and
// any "/:id" -> "/:other" fully remounts the screen: state (updating, formik)
// resets and the freshly saved contract is loaded from the server.
const AdminContractDetailsPage = () => {
  const { contractId } = useParams();
  return <ContractDetail key={contractId || "new"} />;
};

export default AdminContractDetailsPage;
