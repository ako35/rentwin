import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import axios from "axios";
import html2canvas from "html2canvas";
import moment from "moment/moment";
import { buildPrintData } from "../admin/contracts/print/build-print-data";
import GenelSozlesme from "../admin/contracts/print/GenelSozlesme";
import Ek1Form from "../admin/contracts/print/Ek1Form";
import Tutanak from "../admin/contracts/print/Tutanak";
import SignaturePad from "./SignaturePad";
import "../admin/contracts/print/style.scss";
import "./style.scss";

const API_URL = import.meta.env.VITE_APP_API_URL;
const DOC_TYPES = ["sozlesme", "ek1", "tutanak"];
const DOCS = { sozlesme: GenelSozlesme, ek1: Ek1Form, tutanak: Tutanak };
const MAX_DOCUMENT_BYTES = 2.8 * 1024 * 1024;

// Customer signing page, opened by the Rentwin Saha app in a WebView with
// /imza#<session token>. The customer reads and signs each of the three
// printed documents; every signature is saved with a snapshot of the signed
// page. The token lives only in memory (the fragment is cleared from the URL).
// Kept at module level: StrictMode runs state initializers twice, and the
// second run would find the fragment already cleared.
let sessionToken = "";
const readToken = () => {
  const fromHash = window.location.hash.replace(/^#/, "");
  if (fromHash) {
    sessionToken = fromHash;
    window.history.replaceState(null, "", window.location.pathname);
  }
  return sessionToken;
};

// Tells the app (react-native-webview) what happened; a no-op in a browser.
const notifyApp = (message) => window.ReactNativeWebView?.postMessage(JSON.stringify(message));

const canvasToBlob = (canvas, type, quality) => new Promise((resolve) => canvas.toBlob(resolve, type, quality));

const ContractSignPage = () => {
  const { t, i18n } = useTranslation("admin");
  const { t: tc } = useTranslation("common");
  const p = useCallback((key) => t(`reservations.contract.print.${key}`), [t]);
  const s = useCallback((key, opts) => t(`contractSign.${key}`, opts), [t]);

  const [token] = useState(readToken);
  const [contract, setContract] = useState(null);
  const [signatures, setSignatures] = useState([]);
  const [error, setError] = useState(token ? null : "noSession");
  const [docType, setDocType] = useState("sozlesme");
  const [padOpen, setPadOpen] = useState(false);
  const [padEmpty, setPadEmpty] = useState(true);
  const [signerName, setSignerName] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  // Signatures captured in this session, shown on the documents: { [docType]: { src, name, at } }
  const [local, setLocal] = useState({});

  const padRef = useRef(null);
  const captureRef = useRef(null);
  const headers = useMemo(() => ({ "x-sign-token": token }), [token]);

  useEffect(() => {
    document.title = "Rentwin — Sözleşme imzası";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  useEffect(() => {
    if (!token) return;
    axios
      .get(`${API_URL}/sign/contract`, { headers })
      .then(({ data }) => {
        setContract(data.contract);
        setSignatures(data.signatures || []);
      })
      .catch((err) => setError(err?.response?.status === 401 ? "expired" : "load"));
  }, [token, headers]);

  const data = useMemo(() => buildPrintData(contract, p, tc), [contract, p, tc]);

  const latestByDoc = useMemo(() => {
    const map = {};
    signatures.forEach((sig) => {
      map[sig.docType] = sig;
    });
    return map;
  }, [signatures]);

  const defaultSigner = data ? data.contactPerson || (data.customerName !== "—" ? data.customerName : "") : "";

  const openPad = () => {
    setSignerName((name) => name || defaultSigner);
    setAgreed(false);
    setSaveError(null);
    setPadOpen(true);
  };

  const nextUnsigned = (after, signedNow) =>
    DOC_TYPES.find((d) => d !== after && !latestByDoc[d] && !signedNow[d]) || null;

  const confirmSignature = async () => {
    if (saving || padEmpty || !agreed || signerName.trim().length < 3) return;
    setSaving(true);
    setSaveError(null);
    const signedDoc = docType;
    try {
      const signatureBlob = await padRef.current.toBlob();
      const src = URL.createObjectURL(signatureBlob);
      const mark = { src, name: signerName.trim(), at: moment().format("DD.MM.YYYY HH:mm") };
      const withMark = { ...local, [signedDoc]: mark };
      setLocal(withMark);

      // Let the capture copy render the signature, then wait for the image.
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const img = captureRef.current?.querySelector(".cprint-signed__img");
      if (img && !img.complete) await new Promise((r) => img.addEventListener("load", r, { once: true }));

      let documentBlob = null;
      for (const scale of [1.6, 1.2, 0.9]) {
        const canvas = await html2canvas(captureRef.current, { scale, backgroundColor: "#fff", useCORS: true });
        documentBlob = await canvasToBlob(canvas, "image/jpeg", 0.85);
        if (documentBlob && documentBlob.size <= MAX_DOCUMENT_BYTES) break;
      }

      const form = new FormData();
      form.append("docType", signedDoc);
      form.append("signerName", mark.name);
      form.append("signature", signatureBlob, "signature.png");
      form.append("document", documentBlob, `${signedDoc}.jpg`);
      const { data: saved } = await axios.post(`${API_URL}/sign/documents`, form, { headers });

      setSignatures(saved.signatures || []);
      setPadOpen(false);
      notifyApp({ type: "signed", docType: signedDoc });
      const next = nextUnsigned(signedDoc, withMark);
      if (next) setDocType(next);
    } catch (err) {
      setLocal((current) => {
        const copy = { ...current };
        delete copy[signedDoc];
        return copy;
      });
      setSaveError(err?.response?.status === 401 ? s("expired") : err?.response?.data?.message || s("saveError"));
    } finally {
      setSaving(false);
    }
  };

  if (error) {
    return (
      <div className="sign-page sign-page--message">
        <p>{s(error === "noSession" ? "noSession" : error === "expired" ? "expired" : "loadError")}</p>
      </div>
    );
  }
  if (!data) {
    return (
      <div className="sign-page sign-page--message">
        <p>{s("loading")}</p>
      </div>
    );
  }

  const Doc = DOCS[docType];
  const signedCount = DOC_TYPES.filter((d) => latestByDoc[d]).length;
  const current = latestByDoc[docType];

  return (
    <div className="sign-page" data-bs-theme="light">
      <header className="sign-page__head">
        <div>
          <strong>{s("title")}</strong>
          <span>
            {data.contractNo} · {data.plate}
          </span>
        </div>
        <div className="sign-page__lang">
          {["tr", "en"].map((lng) => (
            <button
              key={lng}
              type="button"
              className={i18n.language === lng ? "is-active" : ""}
              onClick={() => i18n.changeLanguage(lng)}
            >
              {lng.toUpperCase()}
            </button>
          ))}
        </div>
      </header>

      <nav className="sign-page__tabs">
        {DOC_TYPES.map((d) => (
          <button key={d} type="button" className={d === docType ? "is-active" : ""} onClick={() => setDocType(d)}>
            {latestByDoc[d] ? "✓ " : ""}
            {p(`${d}.tab`)}
          </button>
        ))}
      </nav>

      <p className="sign-page__progress">{s("progress", { count: signedCount, total: DOC_TYPES.length })}</p>

      <article className="cprint-sheet sign-page__sheet">
        <Doc data={data} p={p} signature={local[docType]} />
      </article>

      {/* Off-screen A4-width copy: this is what gets photographed with the signature. */}
      <div className="sign-page__capture" aria-hidden="true">
        <article className="cprint-sheet" ref={captureRef}>
          <Doc data={data} p={p} signature={local[docType]} />
        </article>
      </div>

      <footer className="sign-page__bar">
        {current ? (
          <span className="sign-page__done">
            {s("signedBy", { name: current.signerName, date: moment(current.signedAt).format("DD.MM.YYYY HH:mm") })}
          </span>
        ) : (
          <span className="sign-page__hint">{s("readHint")}</span>
        )}
        <div className="sign-page__actions">
          <button type="button" className="sign-btn" onClick={openPad}>
            {current ? s("signAgain") : s("sign")}
          </button>
          <button type="button" className="sign-btn sign-btn--ghost" onClick={() => notifyApp({ type: "close" })}>
            {s("finish")}
          </button>
        </div>
      </footer>

      {padOpen && (
        <div className="sign-modal" role="dialog" aria-modal="true">
          <div className="sign-modal__card">
            <h2>{s("modalTitle", { doc: p(`${docType}.tab`) })}</h2>
            <label className="sign-modal__field">
              <span>{s("signerName")}</span>
              <input value={signerName} onChange={(e) => setSignerName(e.target.value)} autoComplete="name" />
            </label>
            <div className="sign-modal__pad">
              <SignaturePad ref={padRef} onChange={setPadEmpty} />
              <span className="sign-modal__pad-hint">{s("padHint")}</span>
            </div>
            <label className="sign-modal__agree">
              <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
              <span>{s("agree", { doc: p(`${docType}.tab`) })}</span>
            </label>
            {saveError && <p className="sign-modal__error">{saveError}</p>}
            <div className="sign-modal__actions">
              <button type="button" className="sign-btn sign-btn--ghost" disabled={saving} onClick={() => padRef.current?.clear()}>
                {s("clear")}
              </button>
              <button type="button" className="sign-btn sign-btn--ghost" disabled={saving} onClick={() => setPadOpen(false)}>
                {s("cancel")}
              </button>
              <button
                type="button"
                className="sign-btn"
                disabled={saving || padEmpty || !agreed || signerName.trim().length < 3}
                onClick={confirmSignature}
              >
                {saving ? s("saving") : s("confirm")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContractSignPage;
