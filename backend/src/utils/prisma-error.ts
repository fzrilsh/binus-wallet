const collectErrorCodes = (err: unknown, codes = new Set<string>(), seen = new Set<object>(), depth = 0) => {
  if (depth > 5 || typeof err !== "object" || err === null || seen.has(err)) {
    return codes;
  }
  seen.add(err);

  const record = err as Record<string, unknown>;
  for (const field of ["code", "originalCode"]) {
    if (typeof record[field] === "string") {
      codes.add(record[field]);
    }
  }

  for (const nested of ["meta", "driverAdapterError", "cause"]) {
    collectErrorCodes(record[nested], codes, seen, depth + 1);
  }

  return codes;
};

export const isUniqueViolation = (err: unknown) => {
  const codes = collectErrorCodes(err);
  return codes.has("P2002") || codes.has("23505");
};

export const isDeadlock = (err: unknown) => {
  const codes = collectErrorCodes(err);
  return codes.has("P2034") || codes.has("40P01");
};
