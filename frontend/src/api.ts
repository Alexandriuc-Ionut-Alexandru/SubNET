// Lab8: clientul pentru API-ul din Lab7. Toate datele front-end-ului trec prin aceste functii (fetch + JSON).

export interface ZoneDto {
  id: number;
  domainName: string;
  status: string;
  defaultTtl: number;
  dnssecEnabled: boolean;
  createdAt: string;
  ownerId: number;
  ownerName: string | null;
  ownerEmail: string | null;
}

export interface RecordDto {
  id: number;
  type: string;
  host: string;
  value: string;
  ttl: number;
  priority: number | null;
}

export interface NameserverDto {
  hostName: string;
  ipAddress: string | null;
  isPrimary: boolean;
}

export interface ZoneDetailsDto extends ZoneDto {
  nameservers: NameserverDto[];
  records: RecordDto[];
  recordCount: number;
}

export interface UserDto {
  id: number;
  fullName: string;
  email: string;
}

// Body-ul trimis la POST / PUT
export interface ZoneInput {
  domainName: string;
  ownerId: number;
  status: string;
  defaultTtl: number;
  dnssecEnabled: boolean;
}

// Formatul erorilor intoarse de API (ProblemDetails)
export interface ProblemDetails {
  status: number;
  title: string;
  detail?: string;
  errors?: Record<string, string[]>;
}

export class ApiError extends Error {
  constructor(readonly status: number, readonly problem: ProblemDetails | null, message: string) {
    super(message);
  }
}

// In dezvoltare "/api" (proxy Vite); in productie adresa din .env.production (proiect-api-demo.com)
export const API_URL = (import.meta.env.VITE_API_URL ?? '/api').replace(/\/$/, '');

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (init.body) headers['Content-Type'] = 'application/json';

  let res: Response;
  try {
    res = await fetch(API_URL + path, { ...init, headers });
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    throw new ApiError(0, null, `API-ul nu raspunde la ${API_URL}. Verifica daca este pornit (npm run api).`);
  }

  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const problem = body as ProblemDetails | null;
    throw new ApiError(res.status, problem, problem?.detail ?? problem?.title ?? `Eroare HTTP ${res.status}`);
  }
  return body as T;
}

export const api = {
  getZones: (signal?: AbortSignal) => request<ZoneDto[]>('/zones', { signal }),                   // Get()
  getZone: (id: number, signal?: AbortSignal) => request<ZoneDetailsDto>(`/zones/${id}`, { signal }), // Get(id)
  createZone: (input: ZoneInput) =>                                                                // Post
    request<ZoneDetailsDto>('/zones', { method: 'POST', body: JSON.stringify(input) }),
  updateZone: (id: number, input: ZoneInput) =>                                                    // Put
    request<ZoneDetailsDto>(`/zones/${id}`, { method: 'PUT', body: JSON.stringify(input) }),
  deleteZone: (id: number) => request<void>(`/zones/${id}`, { method: 'DELETE' }),               // Delete (Lab9, logic)
  getUsers: (signal?: AbortSignal) => request<UserDto[]>('/users', { signal }),
};
