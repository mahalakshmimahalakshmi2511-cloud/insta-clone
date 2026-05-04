import jwt from "jsonwebtoken";

const isAuthenticated = async (req, res, next) => {
  try {
    const token = req.cookies.token || req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "Access token not found",
        success: false,
        errorType: "NO_TOKEN"
      });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
      req.id = decoded.userId;
      req.user = { id: decoded.userId };
      next();
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({
          message: "Access token expired",
          success: false,
          errorType: "TOKEN_EXPIRED"
        });
      } else {
        return res.status(401).json({
          message: "Invalid access token",
          success: false,
          errorType: "INVALID_TOKEN"
        });
      }
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Authentication error",
      success: false
    });
  }
};

export default isAuthenticated;