import { z } from "zod";
import { AppError } from "../middlewares/error-handler.middleware.js";

const uuidSchema = z.uuid();

export const parseIdempotencyKeyHeader = (headerValue: string | string[] | undefined) => {
  const raw = (Array.isArray(headerValue) ? headerValue[0] : headerValue)?.trim();

  if (!raw) {
    throw new AppError(
      400,
      "IDEMPOTENCY_KEY_MISSING",
      "Header Idempotency-Key wajib diisi",
      "Sertakan header Idempotency-Key berupa UUID yang valid.",
    );
  }

  if (!uuidSchema.safeParse(raw).success) {
    throw new AppError(400, "VALIDATION_ERROR", "Input tidak valid", "Periksa kembali isian kamu.", {
      "Idempotency-Key": ["Header Idempotency-Key harus berupa UUID yang valid"],
    });
  }

  return raw;
};

export const normalizeNote = (note?: string | null) => {
  const trimmed = note?.trim();
  return trimmed ? trimmed : null;
};
