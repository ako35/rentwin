const jwt = require("jsonwebtoken");
const { createHash } = require("crypto");

// Short fingerprint of the account's password hash, carried in every token.
// bcrypt re-salts on each change, so a new password changes the fingerprint
// and every token issued before it stops working (authenticate.js compares).
const passwordStamp = (passwordHash) =>
  createHash("sha256").update(String(passwordHash || "")).digest("base64url").slice(0, 16);

// "Beni hatırla" tokens live longer and are swapped for a fresh one while the
// person keeps using the site (POST /session/renew), so only a break of this
// many days, a password change or a sign-out ends the session.
const REMEMBER_EXPIRES_IN = "30d";

const signToken = (user, { remember = false } = {}) =>
  jwt.sign(
    { sub: user.id, pwd: passwordStamp(user.passwordHash), ...(remember ? { rem: true } : {}) },
    process.env.JWT_SECRET,
    { expiresIn: remember ? REMEMBER_EXPIRES_IN : process.env.JWT_EXPIRES_IN || "7d" }
  );

// Takes the payload authenticate.js has just verified. Only remembered sessions
// renew; the password stamp is carried over, so a renewed token still dies with
// the next password change.
const renewToken = ({ sub, pwd, rem }) =>
  rem === true && pwd ? jwt.sign({ sub, pwd, rem: true }, process.env.JWT_SECRET, { expiresIn: REMEMBER_EXPIRES_IN }) : null;

const verifyToken = (token) => jwt.verify(token, process.env.JWT_SECRET);

module.exports = { signToken, renewToken, verifyToken, passwordStamp };
