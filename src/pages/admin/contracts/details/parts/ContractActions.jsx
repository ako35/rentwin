import { Link } from "react-router-dom";
import moment from "moment/moment";
import { useTranslation } from "react-i18next";
import { Button, Dropdown, Spinner } from "react-bootstrap";
import { FaWhatsapp } from "react-icons/fa";
import { BsQrCode } from "react-icons/bs";
import { constants } from "../../../../../constants";
import { FormErrorSummary } from "../../../../../components";
import "./contract-actions.scss";

const PRINT_DOCS = ["sozlesme", "ek1", "tutanak"];

// Sticky bottom action bar. Dangerous / secondary actions sit on the left,
// primary flow actions on the right.
// Create: "Vazgeç" | "Oluştur ve Aç".
// Edit (open): "Kontratı İptal Et", "Sil" | "Yazdır ▾", "Araç Teslim Al", "Kaydet".
// Edit (closed DONE/CANCELLED): most of the form is read-only, but pricing
// (right card's "Fiyat / Ödeme" panel) stays editable — so "Kaydet" shows
// next to "Geri Aç" instead of disappearing. A DONE contract whose customer
// has a usable phone also gets "Google Yorumu İste": a WhatsApp link with a
// ready review request — the admin still presses send in WhatsApp. Once the
// customer has been asked, the button only shows when, so nobody is asked twice.
const ContractActions = ({
  isCreate, contractId, updating, deleting, canSave, status, errors, reviewRequestHref, reviewRequestedAt, onReviewRequest,
  onShowReviewQr, onDiscard, onDelete, onVehicleReturn, onCancelContract, onReopen,
}) => {
  const { t } = useTranslation("admin");
  const c = (key) => t(`reservations.contract.${key}`);

  const printMenu = (
    <Dropdown>
      <Dropdown.Toggle variant="outline-secondary" id="contract-print-menu">
        {t("reservations.contract.print.menu")}
      </Dropdown.Toggle>
      <Dropdown.Menu>
        {PRINT_DOCS.map((doc) => (
          <Dropdown.Item
            key={doc}
            as={Link}
            to={`${constants.routes.adminContracts}/${contractId}/yazdir/${doc}`}
            target="_blank"
          >
            {t(`reservations.contract.print.${doc}.tab`)}
          </Dropdown.Item>
        ))}
      </Dropdown.Menu>
    </Dropdown>
  );

  if (isCreate) {
    return (
      <div className="contract-page__actionbar">
        <div className="contract-page__actionbar-left">
          <Button variant="outline-secondary" type="button" disabled={updating} onClick={onDiscard}>
            {c("discard")}
          </Button>
        </div>
        <div className="contract-page__actionbar-right">
          <FormErrorSummary errors={errors} />
          <Button type="submit" disabled={!canSave || updating}>
            {updating && <Spinner animation="border" size="sm" />} {c("createSave")}
          </Button>
        </div>
      </div>
    );
  }

  const closed = status === "DONE" || status === "CANCELLED";

  return (
    <div className="contract-page__actionbar">
      <div className="contract-page__actionbar-left">
        {!closed && (
          <>
            <Button variant="outline-danger" type="button" disabled={updating} onClick={onCancelContract}>
              {c("cancelContract")}
            </Button>
            <Button
              variant="link"
              className="contract-page__delete-link"
              type="button"
              disabled={deleting || updating}
              onClick={onDelete}
            >
              {deleting && <Spinner animation="border" size="sm" />} {c("deleteContract")}
            </Button>
          </>
        )}
      </div>
      <div className="contract-page__actionbar-right">
        {status === "DONE" && reviewRequestedAt && (
          <Button variant="outline-success" type="button" disabled>
            <FaWhatsapp /> {t("reservations.contract.reviewRequest.asked", { date: moment(reviewRequestedAt).format("DD.MM.YYYY") })}
          </Button>
        )}
        {status === "DONE" && !reviewRequestedAt && reviewRequestHref && (
          <Button
            as="a"
            variant="outline-success"
            href={reviewRequestHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onReviewRequest}
            title={c("reviewRequest.title")}
          >
            <FaWhatsapp /> {c("reviewRequest.button")}
          </Button>
        )}
        {status === "DONE" && onShowReviewQr && (
          <Button variant="outline-secondary" type="button" onClick={onShowReviewQr} title={c("reviewRequest.qrTitle")}>
            <BsQrCode /> {c("reviewRequest.qrButton")}
          </Button>
        )}
        {printMenu}
        {closed ? (
          <>
            <Button variant="outline-secondary" type="button" disabled={updating} onClick={onReopen}>
              {updating && <Spinner animation="border" size="sm" />} {c("reopenContract")}
            </Button>
            <Button type="submit" disabled={!canSave || updating}>
              {updating && <Spinner animation="border" size="sm" />} {t("reservations.save")}
            </Button>
          </>
        ) : (
          <>
            <Button variant="info" type="button" disabled={updating} onClick={onVehicleReturn}>
              {c("vehicleReturn")}
            </Button>
            <Button type="submit" disabled={!canSave || updating}>
              {updating && <Spinner animation="border" size="sm" />} {t("reservations.save")}
            </Button>
          </>
        )}
      </div>
    </div>
  );
};

export default ContractActions;
