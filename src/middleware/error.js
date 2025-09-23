

// src/middleware/error.js
import { ZodError } from "zod";

export function errorHandler(err, req, res, next) {
  // Zod input errors
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: "Validation failed",
      issues: err.issues.map(i => ({ path: i.path.join("."), message: i.message })),
    });
  }

  // Sequelize validation/constraint errors
  if (err?.name && (err.name === "SequelizeValidationError" || err.name === "SequelizeUniqueConstraintError")) {
    return res.status(400).json({
      error: "DB validation error",
      details: (err.errors || []).map(e => ({
        path: e.path,
        message: e.message,
        type: e.type,            // "unique violation" / "notNull Violation" / "Validation error"
        validatorKey: e.validatorKey, // e.g., "not_unique", "is_null"
        value: e.value
      })),
    });
  }

  // Axios errors (if any)
  if (err?.response) {
    return res.status(err.response.status || 400).json({
      error: err.response.data?.message || err.message || "Upstream error",
      upstream: err.response.data,
    });
  }

  // Fallback
  const status = err.status || 500;
  return res.status(status).json({ error: err.message || "Internal Server Error" });
}
