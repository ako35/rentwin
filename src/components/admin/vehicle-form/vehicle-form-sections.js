import { constants } from "../../../constants";
import { buildFuelEighthsOptions } from "../../../utils/fuel-eighths";

// Field layout for the vehicle "Araç" tab, grouped into Kimlik / Ruhsat
// sections. brand/model are editable comboboxes fed by the current fleet.
export const buildVehicleSections = ({ branches, brandOptions, modelOptions, ownerOptions = [], t, tCommon }) => {
  const withNames = (arr, resolve) => arr.map((item) => ({ ...item, name: resolve(item) }));
  const fuelEighthsOptions = buildFuelEighthsOptions(t);

  return [
    {
      key: "identity",
      items: [
        { name: "brand", editableSelect: true, options: brandOptions },
        { name: "model", editableSelect: true, options: modelOptions, autofillBrand: true },
        { name: "licensePlate" },
        { name: "modelYear", type: "number" },
        { name: "chassisNo" },
        { name: "engineNo" },
        { name: "color" },
        { name: "currentKm", type: "number" },
        { name: "maintenanceIntervalKm", type: "number", placeholder: "10000" },
        { name: "currentFuelEighths", type: "select", itemsArr: fuelEighthsOptions },
        {
          name: "transmission",
          type: "select",
          itemsArr: withNames(constants.transmissionTypes, (i) =>
            tCommon(`options.transmissionTypes.${i.value}`)
          ),
        },
        {
          name: "fuelType",
          type: "select",
          itemsArr: withNames(constants.fuelTypes, (i) => tCommon(`options.fuelTypes.${i.value}`)),
        },
        {
          name: "bodyType",
          type: "select",
          itemsArr: withNames(constants.vehicleBodyTypes, (i) =>
            tCommon(`options.vehicleBodyTypes.${i.value}`)
          ),
        },
      ],
    },
    {
      key: "registration",
      items: [
        { name: "registrationSerialNo" },
        { name: "registrationDate", type: "date" },
        { name: "ownerName", editableSelect: true, options: ownerOptions },
        {
          name: "branchId",
          type: "select",
          itemsArr: [
            { id: "", value: "", name: t("filterBar.allBranches") },
            ...branches.map((branch) => ({ id: branch.id, value: branch.id, name: branch.name })),
          ],
        },
      ],
    },
  ];
};
