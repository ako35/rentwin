// Which damage-diagram drawing set (public/img/hasar/<family>-*.svg) a car gets
// on the Ek-2 handover report. The model name decides first, because
// Vehicle.bodyType is not always accurate (a Transit çift kabin can be saved
// as BINEK); the body type is the fallback.

const norm = (s) =>
  (s || "")
    .toLocaleUpperCase("tr-TR")
    .replace(/İ/g, "I")
    .replace(/Ş/g, "S")
    .replace(/Ç/g, "C")
    .replace(/Ğ/g, "G")
    .replace(/Ü/g, "U")
    .replace(/Ö/g, "O")
    .replace(/\s+/g, " ")
    .trim();

const MODEL_FAMILIES = [
  // Fleet models with their own drawings. The generic sets further down are
  // drawn from a Clio, Egea, 5008, Fiorino, Ducato, Transit and Isuzu NPR.
  [/OCTAVIA/, "octavia"],
  [/TALIANT/, "taliant"],
  [/\b408\b/, "p408"],
  [/DOBLO/, "doblo"],
  [/COMBO/, "combo"],
  [/\bC3\b(?! AIRCROSS)/, "c3"],
  [/PANDA/, "panda"],
  [/SANDERO/, "sandero"],
  [/CIFT KABIN|DOUBLE CAB|PICK ?UP|KAMYONET/, "pickup"],
  [/NPR|NQR|NNR|CANTER|ATEGO|KAMYON/, "truck"],
  // Before the big vans: "Transit Courier" / "Transit Connect" are small ones.
  [/FIORINO|COURIER|CONNECT|CADDY|KANGOO|PARTNER|BERLINGO|RIFTER|NEMO|BIPPER|EXPRESS/, "kombi"],
  [/DUCATO|TRANSIT|BOXER|JUMPER|SPRINTER|CRAFTER|MASTER|MOVANO|DAILY/, "panelvan"],
  [/5008|3008|2008|DUSTER|TUCSON|QASHQAI|KUGA|KADJAR|TIGUAN|AIRCROSS|T-ROC|SPORTAGE/, "suv"],
  [/CLIO|208|POLO|FIESTA|CORSA|I20|YARIS|FABIA|IBIZA|MICRA|500/, "hatch"],
  [/EGEA|301|SYMBOL|ELYSEE|MEGANE|COROLLA|CIVIC|ACCENT|JETTA|PASSAT|SUPERB|FLUENCE|LINEA/, "sedan"],
];

const BODY_TYPE_FAMILY = {
  BINEK: "sedan",
  SUV: "suv",
  PANELVAN_MINIBUS: "kombi",
  KAMYONET: "pickup",
};

export const diagramFamily = ({ brand, model, bodyType } = {}) => {
  const name = norm(`${brand || ""} ${model || ""}`);
  const hit = MODEL_FAMILIES.find(([re]) => re.test(name));
  return hit ? hit[1] : BODY_TYPE_FAMILY[bodyType] || "sedan";
};
