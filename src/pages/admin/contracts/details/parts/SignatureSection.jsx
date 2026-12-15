import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Form, Spinner } from "react-bootstrap";
import { BsFileEarmarkCheck, BsFileEarmarkX } from "react-icons/bs";
import moment from "moment/moment";
import { services } from "../../../../../services";
import "./signature-section.scss";

// Left card: whether the printed contract has actually been signed —
// KABİS-style, a simple switch that stamps the acting admin + date on the
// null -> set transition (see contracts.controller.updateContract). Patches
// straight through on every change instead of riding the form's "Kaydet" —
// same reasoning as KbsSection's release: it's a single, self-contained
// stamp, so there's no reason to make it depend on remembering to hit
// "Kaydet" (which also disappears entirely once the contract is closed, see
// ContractActions) — open or closed, checking the switch saves immediately.
const SignatureSection = ({ formik, locked = false, onChangeSigned, contractId }) => {
  const { t } = useTranslation("admin");
  const c = (key, opts) => t(`reservations.contract.signature.${key}`, opts);

  const [saving, setSaving] = useState(false);
  // Documents the customer signed in the Saha app (newest first).
  const [digital, setDigital] = useState([]);

  useEffect(() => {
    if (!contractId) return;
    services.contract
      .getSignatures(contractId)
      .then(setDigital)
      .catch(() => {});
  }, [contractId]);

  // Download URLs live 5 minutes: fetch fresh ones on click. The tab is opened
  // first, synchronously, so the popup blocker lets it through.
  const openDocument = async (id) => {
    const tab = window.open("", "_blank");
    try {
      const rows = await services.contract.getSignatures(contractId);
      setDigital(rows);
      const row = rows.find((r) => r.id === id);
      if (row && tab) tab.location.href = row.documentUrl;
      else tab?.close();
    } catch {
      tab?.close();
    }
  };
  const signedAt = formik.values.signedAt || "";
  const signed = !!signedAt;

  const patch = async (value) => {
    setSaving(true);
    try {
      await onChangeSigned(value);
    } finally {
      setSaving(false);
    }
  };

  const toggle = (checked) => patch(checked ? moment().format("YYYY-MM-DD") : "");

  return (
    <section className={`contract-card contract-page__sign is-${signed ? "signed" : "pending"}`}>
      <h3>{c("title")}</h3>

      <div className="contract-page__sign-row">
        <Form.Check
          type="switch"
          id="contract-signed"
          label={c("statusLabel")}
          checked={signed}
          // Once closed, marking it signed can still be done (see toggle
          // above), but un-signing an already-signed, closed contract can't —
          // same one-way-after-close rule KbsSection's release/undo follows.
          disabled={saving || (signed && locked)}
          onChange={(e) => toggle(e.target.checked)}
        />
        <span className={`contract-page__sign-badge is-${signed ? "signed" : "pending"}`}>
          {saving ? <Spinner animation="border" size="sm" /> : signed ? <BsFileEarmarkCheck /> : <BsFileEarmarkX />}
          {signed ? c("statusSigned") : c("statusPending")}
        </span>
      </div>

      {signed ? (
        <div className="contract-page__sign-track">
          <label className="contract-page__sign-date">
            <span>{c("dateLabel")}</span>
            <Form.Control
              type="date"
              value={signedAt}
              disabled={saving || locked}
              onChange={(e) => patch(e.target.value)}
            />
          </label>
          {formik.values.signedBy && (
            <p className="contract-page__sign-stamp">
              {c("stamp", { name: formik.values.signedBy, date: moment(signedAt).format("DD.MM.YYYY") })}
            </p>
          )}
        </div>
      ) : (
        <p className="contract-page__sign-hint">{c(locked ? "hintClosed" : "hint")}</p>
      )}

      {digital.length > 0 && (
        <div className="contract-page__sign-digital">
          <h4>{c("digitalTitle")}</h4>
          <ul>
            {digital.map((row) => (
              <li key={row.id}>
                <div>
                  <strong>{t(`reservations.contract.print.${row.docType}.tab`)}</strong>
                  <span>
                    {row.signerName} · {moment(row.signedAt).format("DD.MM.YYYY HH:mm")}
                    {row.collectedByName ? ` · ${c("collectedBy", { name: row.collectedByName })}` : ""}
                  </span>
                </div>
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => openDocument(row.id)}>
                  {c("openDocument")}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};

export default SignatureSection;
