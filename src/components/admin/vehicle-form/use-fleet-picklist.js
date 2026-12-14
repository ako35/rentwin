import { useEffect, useMemo, useState } from "react";
import { services } from "../../../services";

// Plates compare case-insensitively and ignoring spaces ("35 ARL 781" == "35arl781").
export const normPlate = (p) => (p || "").toUpperCase().replace(/\s+/g, "");

// Loads branches + the distinct brand/model pairs already in the fleet, and
// derives the brand/model combobox option lists for the vehicle form.
export const useFleetPicklist = (formik) => {
  const [branches, setBranches] = useState([]);
  const [fleet, setFleet] = useState([]);

  useEffect(() => {
    services.branch.getBranches().then(setBranches).catch(() => setBranches([]));
    services.vehicle
      .getVehiclesAdmin()
      .then((list) =>
        setFleet(
          (list || []).map((v) => ({
            id: v.id,
            brand: (v.brand || "").trim(),
            model: (v.model || "").trim(),
            plate: normPlate(v.licensePlate),
            owner: (v.ownerName || "").trim(),
          }))
        )
      )
      .catch(() => setFleet([]));
  }, []);

  const selectedBrand = (formik.values.brand || "").trim().toLowerCase();

  // Always include the vehicle currently being edited's own brand/model, even
  // if it's the only one of its kind in the fleet — otherwise a one-off value
  // never counts as "known" and the field is stuck showing the free-text
  // escape hatch instead of its real dropdown.
  const brandOptions = useMemo(() => {
    const own = (formik.values.brand || "").trim();
    return [...new Set([...fleet.map((v) => v.brand).filter(Boolean), ...(own ? [own] : [])])].sort((a, b) =>
      a.localeCompare(b)
    );
  }, [fleet, formik.values.brand]);

  // Models already used for the selected brand; falls back to every known model
  // when the brand is new / unmatched.
  const modelOptions = useMemo(() => {
    const own = (formik.values.model || "").trim();
    const forBrand = fleet.filter((v) => v.brand.toLowerCase() === selectedBrand && v.model);
    const source = forBrand.length ? forBrand : fleet;
    return [...new Set([...source.map((v) => v.model).filter(Boolean), ...(own ? [own] : [])])].sort((a, b) =>
      a.localeCompare(b)
    );
  }, [fleet, selectedBrand, formik.values.model]);

  // Owners already entered on other vehicles (Rentwin, a leasing company, a
  // partner…), so the same name is picked rather than retyped with a typo.
  const ownerOptions = useMemo(() => {
    const own = (formik.values.ownerName || "").trim();
    return [...new Set([...fleet.map((v) => v.owner).filter(Boolean), ...(own ? [own] : [])])].sort((a, b) =>
      a.localeCompare(b, "tr")
    );
  }, [fleet, formik.values.ownerName]);

  // True when the typed plate already belongs to another vehicle (edit mode
  // excludes the vehicle being edited).
  const plateTaken = useMemo(() => {
    const plate = normPlate(formik.values.licensePlate);
    if (!plate) return false;
    return fleet.some((v) => v.plate === plate && v.id !== formik.values.id);
  }, [fleet, formik.values.licensePlate, formik.values.id]);

  // Picking a model that belongs to exactly one brand in the fleet auto-fills Marka.
  const handleModelPicked = (model) => {
    const key = model.trim().toLowerCase();
    if (!key) return;
    const matchedBrands = [
      ...new Set(fleet.filter((v) => v.model.toLowerCase() === key).map((v) => v.brand).filter(Boolean)),
    ];
    if (matchedBrands.length === 1 && matchedBrands[0] !== formik.values.brand) {
      formik.setFieldValue("brand", matchedBrands[0]);
    }
  };

  return { branches, brandOptions, modelOptions, ownerOptions, plateTaken, handleModelPicked };
};
