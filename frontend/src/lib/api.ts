// src/lib/api.ts


/**
 * Simple wrapper around fetch that automatically adds the Sanctum token
 * from AuthContext. Returns parsed JSON and throws on non‑2xx responses.
 */
export async function api<T>(endpoint: string, init?: RequestInit): Promise<T> {
  // We can't use hooks (like useAuth) here because api() is a regular async function
  // Instead, read the token directly from localStorage
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  
  const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://127.0.0.1:8000/api';
  const headers: HeadersInit = {
    Accept: 'application/json',
    ...(init?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const response = await fetch(`${base}/${endpoint}`, {
    ...init,
    headers: { ...headers, ...(init?.headers ?? {}) },
  });

  const data = (await response.json()) as T;
  if (!response.ok) {
    throw new Error((data as any).message || 'API error');
  }
  return data;
}
