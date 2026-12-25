import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Button, ButtonGroup, Table } from "react-bootstrap";
import { FaWhatsapp } from "react-icons/fa";
import { BsExclamationTriangle, BsQrCode } from "react-icons/bs";
import { Loading } from "../../../../components";
import { ReviewQrModal } from "../../../../components/admin";
import { services } from "../../../../services";
import { utils } from "../../../../utils";
import { constants } from "../../../../constants";
import { titleCaseTr, toWhatsAppNumber } from "../../contracts/details/contract-helpers";
import "./style.scss";

const VIEWS = ["pending", "badPhone", "requested"];

// Why the stored number can't be messaged: "own" / "shared" come from the
// backend, "missing" is no usable mobile number. null when it is fine.
const phoneIssueOf = (row) => row.phoneIssue || (toWhatsAppNumber(row.phoneNumber) ? null : "missing");

// "Google Yorumu İste" — every customer who returned a car, so the admin can
// send each one the same WhatsApp review request (the message the contract
// page's button uses) exactly once. Opening the chat marks the customer as
// asked; "Geri al" undoes it. Customers whose stored number is wrong sit in
// their own tab with a link to fix it, so no request goes to the wrong person. Google ranks the Maps listing on review count
// and recency, and past customers are the only legitimate reviewers.
const AdminGoogleReviewsPage = () => {
  const { t, i18n } = useTranslation("admin");
  const formatDate = (value) =>
    value ? new Date(value).toLocaleDateString(i18n.language?.startsWith("en") ? "en-GB" : "tr-TR") : "—";
  const [view, setView] = useState("pending");
  const [lists, setLists] = useState({ pending: [], requested: [] });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  // QR card modal: { row } for one customer asked in person, {} for the
  // general card (no row → nothing to tick off), null when closed.
  const [qr, setQr] = useState(null);

  const loadData = useCallback(async () => {
    try {
      setLists(await services.review.getGoogleReviewRequests());
    } catch (error) {
      utils.functions.swalToast(t("googleReviewsPage.loadError"), "error");
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const whatsappHref = (row) => {
    const phone = toWhatsAppNumber(row.phoneNumber);
    const message = t("reservations.contract.reviewRequest.message", {
      name: titleCaseTr(row.firstName || row.companyTitle),
      url: constants.website.googleReviewUrl,
    });
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  };

  // The link itself opens WhatsApp; this only moves the row to "İstendi" and
  // stores it (optimistically — a failed save reloads the real state).
  const markRequested = (row) => {
    const requestedAt = new Date().toISOString();
    setLists((prev) => ({
      pending: prev.pending.filter((r) => r.id !== row.id),
      requested: [{ ...row, requestedAt }, ...prev.requested],
    }));
    services.review.markGoogleReviewRequested(row.id).catch(() => {
      utils.functions.swalToast(t("googleReviewsPage.saveError"), "error");
      loadData();
    });
  };

  const undo = async (row) => {
    setBusyId(row.id);
    try {
      await services.review.clearGoogleReviewRequested(row.id);
      await loadData();
    } catch (error) {
      utils.functions.swalToast(t("googleReviewsPage.saveError"), "error");
    } finally {
      setBusyId(null);
    }
  };

  const rowsByView = {
    pending: lists.pending.filter((row) => !phoneIssueOf(row)),
    badPhone: lists.pending.filter(phoneIssueOf),
    requested: lists.requested,
  };
  const rows = rowsByView[view];
  const isPending = view !== "requested";

  return (
    <div className="admin-google-reviews">
      <div className="admin-google-reviews__toolbar">
        <h2>{t("googleReviewsPage.title")}</h2>
        <Button size="sm" variant="outline-secondary" className="admin-google-reviews__qr" onClick={() => setQr({})}>
          <BsQrCode /> {t("googleReviewsPage.qr.button")}
        </Button>
        <ButtonGroup>
          {VIEWS.map((v) => (
            <Button key={v} size="sm" variant={view === v ? "primary" : "outline-primary"} onClick={() => setView(v)}>
              {t(`googleReviewsPage.views.${v}`)}
              <span className="admin-google-reviews__count">{rowsByView[v].length}</span>
            </Button>
          ))}
        </ButtonGroup>
      </div>
      <p className="admin-google-reviews__hint">{t(view === "badPhone" ? "googleReviewsPage.badPhoneHint" : "googleReviewsPage.hint")}</p>

      {loading ? (
        <Loading height={300} />
      ) : (
        <Table hover responsive className="admin-google-reviews__table">
          <thead>
            <tr>
              <th>{t("googleReviewsPage.table.customer")}</th>
              <th>{t("googleReviewsPage.table.lastReturn")}</th>
              <th className="text-center">{t("googleReviewsPage.table.rentals")}</th>
              {!isPending && <th>{t("googleReviewsPage.table.requestedAt")}</th>}
              <th aria-label={t("googleReviewsPage.table.actions")} />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={isPending ? 4 : 5} className="text-center admin-google-reviews__empty">
                  {t(`googleReviewsPage.empty.${view}`)}
                </td>
              </tr>
            )}
            {rows.map((row) => {
              const issue = isPending ? phoneIssueOf(row) : null;
              return (
                <tr key={row.id}>
                  <td className="admin-google-reviews__name">{titleCaseTr(row.name)}</td>
                  <td>{formatDate(row.lastReturnedAt)}</td>
                  <td className="text-center">{row.rentals}</td>
                  {!isPending && <td>{formatDate(row.requestedAt)}</td>}
                  <td className="admin-google-reviews__actions">
                    {isPending ? (
                      <>
                        <Button
                          size="sm"
                          variant="outline-secondary"
                          title={t("googleReviewsPage.qr.rowTitle")}
                          onClick={() => setQr({ row })}
                        >
                          <BsQrCode /> {t("googleReviewsPage.qr.rowButton")}
                        </Button>
                        {issue ? (
                          <Button
                            as={Link}
                            size="sm"
                            variant="outline-warning"
                            className="admin-google-reviews__fix"
                            to={`${constants.routes.adminUsers}/${row.id}`}
                            title={t("googleReviewsPage.phoneIssue.fixTitle")}
                          >
                            <BsExclamationTriangle />{" "}
                            {t(`googleReviewsPage.phoneIssue.${issue}`, { total: row.phoneCount })}
                          </Button>
                        ) : (
                          <Button
                            as="a"
                            size="sm"
                            variant="outline-success"
                            href={whatsappHref(row)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => markRequested(row)}
                          >
                            <FaWhatsapp /> {t("googleReviewsPage.open")}
                          </Button>
                        )}
                      </>
                    ) : (
                      <Button size="sm" variant="link" disabled={busyId === row.id} onClick={() => undo(row)}>
                        {t("googleReviewsPage.undo")}
                      </Button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}

      <ReviewQrModal
        show={qr !== null}
        onHide={() => setQr(null)}
        customerName={qr?.row ? titleCaseTr(qr.row.name) : undefined}
        onMarkRequested={qr?.row ? () => markRequested(qr.row) : undefined}
      />
    </div>
  );
};

export default AdminGoogleReviewsPage;
