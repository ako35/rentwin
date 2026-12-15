import { useTranslation } from "react-i18next";
import { constants } from "../../../../constants";
import { CompanyHeader, SignedMark } from "./print-primitives";

const { website } = constants;

// Article keys in print order: "aStamp" prints as MADDE 8 (stamp duty), so
// "a8" prints as MADDE 9. MADDE 5 (km limit / overage / fuel fee) gets a body
// rebuilt from the contract so the printed clause always matches EK-1.
const ARTICLE_KEYS = ["a1", "a2", "a3", "a4", "a5", "a6", "a7", "aStamp", "a8"];

const Paras = ({ text }) =>
  String(text || "")
    .split("\n")
    .filter(Boolean)
    .map((line, i) => (
      <p key={i} className={line.startsWith("•") ? "cprint-legal__bullet" : ""}>
        {line}
      </p>
    ));

const Article = ({ title, body }) => (
  <section className="cprint-legal__article">
    <h3>{title}</h3>
    <Paras text={body} />
  </section>
);

const GenelSozlesme = ({ data, p, signature }) => {
  const { t } = useTranslation("admin");
  const s = (key, opts) => t(`reservations.contract.print.sozlesme.${key}`, opts);

  // A contract created before lessorCompany existed keeps printing the old
  // combined two-company identity — only one that picked a specific company
  // gets that company's own legal name + the singular note. The body text
  // never names either company by brand; it only ever says "KİRALAYAN".
  const singleLessor = data.lessorCompany ? website.lessorCompanies[data.lessorCompany] : null;
  const lessorName = singleLessor ? singleLessor.legalName : website.legalName;
  const lessorNameShort = singleLessor ? singleLessor.legalNameShort : website.legalNameShort;
  const lessorNoteKey = singleLessor ? "lessorNoteSingle" : "lessorNote";

  const kmLimitText = data.kmUnlimited
    ? s("kmUnlimited")
    : [
        data.dailyKmLimit ? s("perDay", { n: data.dailyKmLimit }) : null,
        data.monthlyKmLimit ? s("perMonth", { n: data.monthlyKmLimit }) : null,
      ]
        .filter(Boolean)
        .join(" · ") || s("notSet");
  const kmOverageText = data.kmOverageFee ? s("feePerKm", { v: data.kmOverageFee }) : s("notSet");
  const fuelFeeText = data.fuelFeePerEighth
    ? s("feePerEighth", { v: data.fuelFeePerEighth })
    : s("notSet");
  const depositText = data.deposit ? s("depositAmount", { v: data.deposit }) : s("depositNone");
  const damageDeductibleText = data.damageDeductible
    ? s("damageDeductibleAmount", { v: data.damageDeductible })
    : s("damageDeductibleDefault");

  const madde5Body =
    (data.kmUnlimited
      ? s("a5unlimited")
      : s("a5limited", { kmLimit: kmLimitText, kmOverageFee: kmOverageText })) +
    "\n" +
    s("a5fuel", { fuelFee: fuelFeeText });

  // MADDE 4's first paragraph states the kasko deductible — a fixed sentence
  // when the contract doesn't override it (the historical "15.000 ₺ unless
  // EK-1 says otherwise" clause), else the contract's own amount.
  const madde4Para1 = `${s("a4_1")} ${
    data.damageDeductible
      ? s("a4_damageSet", { v: data.damageDeductible })
      : s("a4_damageDefault")
  }`;
  const madde4Body = [madde4Para1, s("a4_2"), s("a4_3"), s("a4_4")].join("\n");

  return (
    <div className="cprint-legal">
      <CompanyHeader subtitle={s("title")} data={data} p={p} />

      {/* TARAFLAR */}
      <section className="cprint-block">
        <h2>{s("partiesHeading")}</h2>
        <div className="cprint-legal__party">
          <div className="cprint-legal__party-label">{s("lessorTitle")}</div>
          <p>
            <strong>{s("lessorLabel")}:</strong> {lessorName}
          </p>
          <p className="cprint-legal__muted">{s(lessorNoteKey)}</p>
          <p>
            <strong>{s("addrLabel")}:</strong> {website.legalAddress}
          </p>
        </div>
        <div className="cprint-legal__party">
          <div className="cprint-legal__party-label">{s("lesseeTitle")}</div>
          <p>
            <strong>{s("lesseeLabel")}:</strong> {data.customerName} ({data.customerType})
          </p>
          <p>
            <strong>{s("addrLabel")}:</strong> {data.address}
          </p>
          <p>
            <strong>{p("idNo")}:</strong> {data.idNo}
            {data.taxOffice ? ` · ${p("taxOffice")}: ${data.taxOffice}` : ""}
            {data.contactPerson ? ` · ${p("contactPerson")}: ${data.contactPerson}` : ""}
            {data.contactPersonId ? ` · ${p("contactPersonId")}: ${data.contactPersonId}` : ""}
          </p>
        </div>
      </section>

      {/* EK SÜRÜCÜ(LER) — only printed when at least one is on file */}
      {data.drivers.length > 0 && (
        <section className="cprint-block">
          <h2>{s("driversHeading")}</h2>
          <table className="cprint-legal__driverstable">
            <thead>
              <tr>
                <th>{s("driversName")}</th>
                <th>{s("driversNationalId")}</th>
                <th>{s("driversPhone")}</th>
              </tr>
            </thead>
            <tbody>
              {data.drivers.map((d, i) => (
                <tr key={i}>
                  <td>{d.name}</td>
                  <td>{d.nationalId}</td>
                  <td>{d.phone}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* SÖZLEŞMEYE ESAS KİRALAMA BİLGİLERİ (EK-1 özeti) */}
      <section className="cprint-block">
        <h2>{s("summaryTitle")}</h2>
        <table className="cprint-legal__summary">
          <tbody>
            <tr>
              <th>{s("sumDate")}</th>
              <td>{data.contractDate}</td>
              <th>{s("sumVehicle")}</th>
              <td>
                {data.carName} — {data.plate}
              </td>
            </tr>
            <tr>
              <th>{s("sumPeriod")}</th>
              <td>{data.pickUp}</td>
              <th>{s("sumKmLimit")}</th>
              <td>{kmLimitText}</td>
            </tr>
            <tr>
              <th>{s("sumKmOverage")}</th>
              <td>{kmOverageText}</td>
              <th>{s("sumFuelFee")}</th>
              <td>{fuelFeeText}</td>
            </tr>
            <tr>
              <th>{s("sumDeposit")}</th>
              <td>{depositText}</td>
              <th>{s("sumDamageDeductible")}</th>
              <td>{damageDeductibleText}</td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* MADDELER */}
      <section className="cprint-block cprint-block--body">
        {ARTICLE_KEYS.map((key) => (
          <Article
            key={key}
            title={s(`${key}t`)}
            body={key === "a4" ? madde4Body : key === "a5" ? madde5Body : s(key)}
          />
        ))}
        <p className="cprint-legal__closing">{s("closing", { date: data.contractDate })}</p>
      </section>

      {/* İMZALAR */}
      <section className="cprint-sign">
        <div>
          <span>{s("signLessor")}</span>
          <span className="cprint-legal__sign-name">{lessorNameShort}</span>
          <div className="cprint-sign__line" />
          <span className="cprint-legal__sign-foot">{s("signStamp")}</span>
        </div>
        <div>
          <span>{s("signLessee")}</span>
          <span className="cprint-legal__sign-name">{data.customerName}</span>
          <SignedMark signature={signature} />
          <div className={`cprint-sign__line${signature ? " cprint-sign__line--signed" : ""}`} />
          <span className="cprint-legal__sign-foot">{s("signStamp")}</span>
        </div>
      </section>
    </div>
  );
};

export default GenelSozlesme;
