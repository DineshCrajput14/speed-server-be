require("dotenv").config();

function checkRole(requiredRole) {
  return (req, res, next) => {
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        msg: "Unauthorized: Please log in.",
      });
    }

    if (user.role !== requiredRole) {
      return res.status(403).json({
        msg: `Access denied: Requires ${requiredRole} role.`,
      });
    }

    next();
  };
}

module.exports = { checkRole };

