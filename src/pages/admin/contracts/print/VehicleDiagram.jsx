import { useTranslation } from "react-i18next";

// Ek-2 damage diagram: left / front / right / rear line drawings of the car
// being handed over, printed blank so staff circle existing damage by hand
// and note the code (Ç / G / K / E). The vector drawings live in
// public/img/hasar, one set per body family (see diagram-family.js); the
// right side is the left one mirrored.
const VIEWS = [
  { key: "left", label: "viewLeft", file: "left" },
  { key: "front", label: "viewFront", file: "front" },
  { key: "right", label: "viewRight", file: "left", mirrored: true },
  { key: "rear", label: "viewRear", file: "rear" },
];

const VehicleDiagram = ({ family }) => {
  const { t } = useTranslation("admin");
  const d = (key) => t(`reservations.contract.print.tutanak.${key}`);

  return (
    <div className="cprint-diagram">
      <div className="cprint-diagram__grid">
        {VIEWS.map(({ key, label, file, mirrored }) => (
          <figure key={key} className="cprint-diagram__view">
            <div className={`cprint-diagram__art${mirrored ? " cprint-diagram__art--mirrored" : ""}`}>
              <img src={`/img/hasar/${family}-${file}.svg`} alt={d(label)} />
            </div>
            <figcaption>{d(label)}</figcaption>
          </figure>
        ))}
      </div>
      <p className="cprint-diagram__legend">{d("diagramLegend")}</p>
    </div>
  );
};

export default VehicleDiagram;
