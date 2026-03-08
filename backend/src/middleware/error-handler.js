import { HttpError } from "../utils/http-error.js";
import { logger } from "../utils/logger.js";

export function notFoundHandler(req, _res, next) {
  next(new HttpError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err, req, res, _next) {
  const isCastError = err?.name === "CastError";
  const statusCode = err instanceof HttpError ? err.statusCode : isCastError ? 400 : 500;
  const message = err instanceof HttpError
    ? err.message
    : isCastError
      ? "Invalid identifier format"
      : "Internal server error";

  logger.error(
    {
      requestId: req.requestId,
      statusCode,
      err: {
        name: err.name,
        message: err.message,
      },
    },
    "Request failed",
  );

  res.status(statusCode).json({
    ok: false,
    error: {
      message,
      details: err.details,
      requestId: req.requestId,
    },
  });
}

