const { Router } = require("express");
const authenticate = require("../../middleware/authenticate");
const requireStaff = require("../../middleware/require-staff");
const { getFieldSchedule, getFieldContract, saveFieldReadings, returnFieldContract } = require("./field.controller");

const router = Router();

// Rentwin Saha mobile app (Staff or Administrator). Photo upload/list stay on
// contract-photos routes.
router.get("/field/schedule/auth", authenticate, requireStaff, getFieldSchedule);
router.get("/field/contracts/:id/auth", authenticate, requireStaff, getFieldContract);
router.put("/field/contracts/:id/readings/auth", authenticate, requireStaff, saveFieldReadings);
router.post("/field/contracts/:id/return/auth", authenticate, requireStaff, returnFieldContract);

module.exports = router;
