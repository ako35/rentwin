const { Router } = require("express");
const authenticate = require("../../middleware/authenticate");
const requireAdmin = require("../../middleware/require-admin");
const requireStaff = require("../../middleware/require-staff");
const { requestUpload, confirmUpload, listPhotos, deletePhoto } = require("./contract-photos.controller");

const router = Router();

// Mobile app: ask for a presigned R2 PUT URL, then confirm once the direct
// upload succeeded (Staff or Administrator). Web admin: list (gallery) +
// delete (delete stays Administrator-only).
router.post("/contracts/admin/:id/photos/upload-url/auth", authenticate, requireStaff, requestUpload);
router.post("/contracts/admin/:id/photos/auth", authenticate, requireStaff, confirmUpload);
router.get("/contracts/admin/:id/photos/auth", authenticate, requireStaff, listPhotos);
router.delete("/contracts/admin/photos/:id/auth", authenticate, requireAdmin, deletePhoto);

module.exports = router;
