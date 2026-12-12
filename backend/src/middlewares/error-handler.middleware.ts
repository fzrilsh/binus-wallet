import type { ErrorRequestHandler, RequestHandler, Response } from "express";
import { ZodError } from "zod";

type FieldErrors = Record<string, string[]>;

interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail: string;
  code: string;
  errors?: FieldErrors;
}

export class AppError extends Error {
  readonly status: number;
  readonly code: string;
  readonly title: string;
  readonly errors?: FieldErrors;

  constructor(status: number, code: string, title: string, detail: string, errors?: FieldErrors) {
    super(detail);
    this.name = "AppError";
    this.status = status;
    this.code = code;
    this.title = title;
    this.errors = errors;
  }
}

export function sendProblem(res: Response, problem: Omit<ProblemDetails, "type">): void {
  res
    .status(problem.status)
    .type("application/problem+json")
    .json({ type: "about:blank", ...problem });
}

function toFieldErrors(error: ZodError): FieldErrors {
  const fieldErrors: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.join(".") : "_";
    (fieldErrors[key] ??= []).push(issue.message);
  }
  return fieldErrors;
}

function isJsonParseError(err: unknown): boolean {
  return typeof err === "object" && err !== null && "type" in err && err.type === "entity.parse.failed";
}

export const notFoundHandler: RequestHandler = (req, res) => {
  sendProblem(res, {
    title: "Endpoint tidak ditemukan",
    status: 404,
    detail: `Tidak ada endpoint ${req.method} ${req.path}.`,
    code: "NOT_FOUND",
  });
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    sendProblem(res, {
      title: err.title,
      status: err.status,
      detail: err.message,
      code: err.code,
      errors: err.errors,
    });
    return;
  }

  if (err instanceof ZodError) {
    sendProblem(res, {
      title: "Input tidak valid",
      status: 400,
      detail: "Periksa kembali isian kamu.",
      code: "VALIDATION_ERROR",
      errors: toFieldErrors(err),
    });
    return;
  }

  if (isJsonParseError(err)) {
    sendProblem(res, {
      title: "Input tidak valid",
      status: 400,
      detail: "Body request bukan JSON yang valid.",
      code: "VALIDATION_ERROR",
    });
    return;
  }

  console.error(err);
  sendProblem(res, {
    title: "Terjadi kesalahan pada server",
    status: 500,
    detail: "Silakan coba lagi beberapa saat lagi.",
    code: "INTERNAL_ERROR",
  });
};
