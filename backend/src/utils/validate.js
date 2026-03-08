import { HttpError } from "./http-error.js";

export function validate(schema, payload, message = "Validation failed") {
  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    throw new HttpError(
      400,
      message,
      parsed.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    );
  }
  return parsed.data;
}

