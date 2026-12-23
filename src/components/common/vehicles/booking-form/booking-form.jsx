import { useFormik } from "formik";
import { utils } from "../../../../utils";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { Trans, useTranslation } from "react-i18next";
import { AppLink, CustomForm, KvkkConsent, SectionHeader } from "../../../";
import { Alert, Button, Form, InputGroup, Spinner } from "react-bootstrap";
import { services } from "../../../../services";
import { constants } from "../../../../constants";
import moment from "moment/moment";

const { routes } = constants;

// Error codes the backend sends when a request breaks the customer booking
// limits (backend/src/modules/reservations/reservations.controller.js).
const LIMIT_ERROR_KEYS = {
  RESERVATION_IN_PAST: "booking.pastDateError",
  RESERVATION_TOO_FAR: "booking.tooFarError",
  RESERVATION_TOO_LONG: "booking.tooLongError",
  RESERVATION_PENDING_LIMIT: "booking.pendingLimitError",
  RESERVATION_LOCATION_MONTHLY_ONLY: "booking.monthlyOnlyError",
};

// Public vehicle-detail booking. The visitor came here from an availability-
// filtered search, so there is no separate "check availability" step: filling
// the form and consenting creates a PENDING reservation straight away (the
// backend still guards the dates and returns 409 if the car was taken since).
const BookingForm = () => {
  const [loading, setLoading] = useState(false);
  const [locations, setLocations] = useState([]);
  const { t } = useTranslation("vehicles");
  const navigate = useNavigate();

  const {
    auth: { isLoggedIn },
    reservation: { vehicle, searchCriteria },
  } = useSelector((state) => state);

  useEffect(() => {
    services.location.getLocations().then(setLocations).catch(() => setLocations([]));
  }, []);

  // Pre-fill from the homepage reservation search, if the user came through it.
  const initialValues = searchCriteria
    ? { ...utils.initialValues.bookingFormInitialValues, ...searchCriteria }
    : utils.initialValues.bookingFormInitialValues;

  const locationOptions = [
    { id: "__none", value: "", name: t("booking.selectLocation") },
    ...locations.map((l) => ({ id: l.id, value: l.name, name: l.name })),
  ];

  const formItems = [
    { label: t("booking.pickUpLocation"), name: "pickUpLocation", type: "select", itemsArr: locationOptions },
    { label: t("booking.dropOffLocation"), name: "dropOffLocation", type: "select", itemsArr: locationOptions },
    { label: t("booking.pickUpDate"), name: "pickUpDate", type: "date", floating: true, min: moment().format("YYYY-MM-DD") },
    { label: t("booking.pickUpTime"), name: "pickUpTime", type: "time", floating: true },
    { label: t("booking.dropOffDate"), name: "dropOffDate", type: "date", floating: true },
    { label: t("booking.dropOffTime"), name: "dropOffTime", type: "time", floating: true },
  ];

  const onSubmit = async (values) => {
    if (!utils.functions.checkDates(values)) {
      return utils.functions.swalToast(t("booking.dateOrderError"), "error");
    }
    setLoading(true);
    const dto = {
      pickUpTime: utils.functions.combineDateAndTime(values.pickUpDate, values.pickUpTime),
      dropOffTime: utils.functions.combineDateAndTime(values.dropOffDate, values.dropOffTime),
      pickUpLocation: values.pickUpLocation,
      dropOffLocation: values.dropOffLocation,
    };
    try {
      await services.reservation.createReservation(vehicle.id, dto);
      await utils.functions.swalToast(t("booking.successToast"), "success");
      navigate(routes.userReservations, { state: { justBooked: true } });
    } catch (error) {
      const limitKey = LIMIT_ERROR_KEYS[error?.response?.data?.code];
      const conflict = error?.response?.status === 409;
      utils.functions.swalToast(
        t(limitKey || (conflict ? "booking.notAvailableError" : "booking.genericError")),
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const formik = useFormik({
    initialValues,
    enableReinitialize: true,
    validationSchema: utils.validations.bookingFormValidationSchema,
    onSubmit,
  });

  return (
    <div className="booking-form">
      <SectionHeader title1={t("booking.sectionTitle1")} title2={t("booking.sectionTitle2")} />
      {!isLoggedIn && (
        <Alert>
          <Trans t={t} i18nKey="booking.loginAlert" components={{ login: <AppLink to={routes.login} /> }} />
        </Alert>
      )}
      <Form noValidate onSubmit={formik.handleSubmit}>
        <fieldset disabled={!isLoggedIn}>
          {formItems.slice(0, 2).map((item) => (
            <CustomForm key={item.name} formik={formik} {...item} />
          ))}
          <InputGroup className="mb-3">
            {formItems.slice(2, 4).map((item) => (
              <CustomForm key={item.name} formik={formik} {...item} />
            ))}
          </InputGroup>
          <InputGroup className="mb-3">
            {formItems.slice(4, 6).map((item) => (
              <CustomForm key={item.name} formik={formik} {...item} />
            ))}
          </InputGroup>

          <div className="mb-3">
            <KvkkConsent formik={formik} name="terms" ns="vehicles" i18nKey="booking.termsLabel" />
          </div>

          <Button variant="primary" type="submit" className="w-100" disabled={loading}>
            {loading && <Spinner animation="border" size="sm" />} {t("booking.submitReservation")}
          </Button>
        </fieldset>
      </Form>
    </div>
  );
};

export default BookingForm;
