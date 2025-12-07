const jwt = require("jsonwebtoken");

const usertokenverify = async (req, res, next) => {
  try {
    const token = req.headers["authorization"]; // Bearer token

    if (!token) {
      return res.status(401).json({
        Status: 401,
        message: "Token is required"
      });
    }

    // If token comes as "Bearer <token>"
    const actualToken = token.startsWith("Bearer ")
      ? token.split(" ")[1]
      : token;

    // Verify token
    const decoded = jwt.verify(actualToken, "MY_SECRET_KEY"); // use env later

    // Attach user info to request
    req.user = decoded;
    next();

  } catch (error) {
    return res.status(401).json({
      Status: 401,
      message: "Invalid or expired token"
    });
  }
};

module.exports = usertokenverify;
