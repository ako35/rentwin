// Rentwin Saha endpoints: the field crew's own "Staff" role or a full
// Administrator. Staff never passes requireAdmin, so everything else
// (finance, customers, settings, contract editing) stays closed to it.
const STAFF_ROLES = ["Administrator", "Staff"];

const requireStaff = (req, res, next) => {
  if (!req.user?.roles?.some((role) => STAFF_ROLES.includes(role))) {
    return res.status(403).json({ message: "Staff access required." });
  }
  next();
};

module.exports = requireStaff;
module.exports.STAFF_ROLES = STAFF_ROLES;
