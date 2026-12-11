// Coduri de eroare PostgreSQL folosite de controllere (MVC si API)
const UNIQUE_VIOLATION = '23505';

// true daca eroarea vine dintr-o constrangere UNIQUE (ex. domeniu duplicat)
export function isUniqueViolation(err: unknown): boolean {
  const e = err as { code?: string; driverError?: { code?: string } };
  return e?.code === UNIQUE_VIOLATION || e?.driverError?.code === UNIQUE_VIOLATION;
}
