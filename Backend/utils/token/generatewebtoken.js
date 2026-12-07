const jwt = require("jsonwebtoken");

const generateToken = (userOrId, expiresIn = "7d") => {
  const isObj = typeof userOrId === "object" && userOrId !== null && (userOrId._id || userOrId.id);
  const id = isObj ? userOrId._id || userOrId.id : userOrId;
  const role = isObj ? userOrId.role : undefined;

  const payload = role ? { id, role } : { id };

  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn });
};

module.exports = generateToken;
