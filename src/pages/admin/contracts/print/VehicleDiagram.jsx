import { useTranslation } from "react-i18next";
import { vehicleViews } from "./vehicle-views";

// Ek-2 damage diagram: left / front / right / rear line drawings of the car
// being handed over, printed blank so staff circle existing damage by hand
// and note the code (Ç / G / K / E). The drawings are vector (see
// vehicle-views.js) and picked per body family from the car's model, so a
// Transit çift kabin gets a pickup and a Fiorino a small van.
const VIEWS = [
  ["left", "viewLeft", "side"],
  ["front", "viewFront", "end"],
  ["right", "viewRight", "side"],
  ["rear", "viewRear", "end"],
];

const VehicleDiagram = ({ family }) => {
  const { t } = useTranslation("admin");
  const d = (key) => t(`reservations.contract.print.tutanak.${key}`);
  const views = vehicleViews(family);

  return (
    <div className="cprint-diagram">
      <div className="cprint-diagram__grid">
        {VIEWS.map(([key, label, kind]) => (
          <figure key={key} className={`cprint-diagram__view cprint-diagram__view--${kind}`}>
            <div
              className="cprint-diagram__art"
              role="img"
              aria-label={d(label)}
              // Markup is generated locally from fixed geometry, never from user input.
              dangerouslySetInnerHTML={{ __html: views[key] }}
            />
            <figcaption>{d(label)}</figcaption>
          </figure>
        ))}
      </div>
      <p className="cprint-diagram__legend">{d("diagramLegend")}</p>
    </div>
  );
};

export default VehicleDiagram;
