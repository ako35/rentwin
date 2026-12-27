const { Router } = require("express");
const { register, login, renewSession } = require("./auth.controller");
const { authLimiter } = require("../../middleware/rate-limit");
const authenticate = require("../../middleware/authenticate");

const router = Router();

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.post("/session/renew", authenticate, renewSession);

module.exports = router;
