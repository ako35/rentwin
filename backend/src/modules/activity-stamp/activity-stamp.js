// "Did anything change in the panel?" without touching the database, so a
// watcher polling every minute never wakes it. Every mutating request from a
// signed-in user (plus the two public forms) writes a timestamp object to
// private storage; GET /api/activity-stamp returns only a hash of it.
const { createHash } = require("crypto");

const KEY = "watch/activity-stamp.txt";
const MUTATING = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const PANEL_PATHS = /^\/(contracts|reservations|users|vehicles|vehicle-documents|corporates|field|contactmessage)(\/|$)/;
const PUBLIC_FORMS = /^\/contactmessage\/visitors\/?$/;
const CACHE_MS = 30 * 1000;

const createActivityStamp = ({ write, read, verify, now = Date.now }) => {
  let cached = null;

  const signedIn = (req) => {
    const [scheme, token] = String(req.headers.authorization || "").split(" ");
    if (scheme !== "Bearer" || !token) return false;
    try {
      verify(token);
      return true;
    } catch {
      return false;
    }
  };

  // Written before the handler runs: work left after the response is not
  // guaranteed to finish on serverless. The watcher waits before it looks.
  const mark = async (req, res, next) => {
    const relevant =
      MUTATING.has(req.method) &&
      PANEL_PATHS.test(req.path) &&
      (signedIn(req) || (req.method === "POST" && PUBLIC_FORMS.test(req.path)));
    if (relevant) {
      try {
        await write(KEY, String(now()));
        cached = null;
      } catch (error) {
        console.error("activity stamp write failed:", error.message);
      }
    }
    next();
  };

  const get = async (req, res) => {
    try {
      if (!cached || now() - cached.at > CACHE_MS) {
        const text = await read(KEY);
        const v = createHash("sha256").update(text || "").digest("hex").slice(0, 16);
        cached = { at: now(), v };
      }
      res.set("Cache-Control", "public, max-age=0, s-maxage=30").json({ v: cached.v });
    } catch (error) {
      console.error("activity stamp read failed:", error.message);
      res.status(503).json({ message: "Unavailable." });
    }
  };

  return { mark, get };
};

module.exports = { createActivityStamp, KEY };
