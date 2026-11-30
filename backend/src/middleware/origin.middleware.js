import { env } from "../config/env.js";

export function verifyOrigin(req, res, next) {
  const origin = req.get("origin");

  if (origin !== env.FRONTEND_URL) {
    return res.status(403).json({
      success: false,
      message: "Request origin not allowed",
    });
  }

  next();
}
