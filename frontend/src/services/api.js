/**
 * Cliente HTTP centralizado para MediTurno.
 * Todas las peticiones incluyen `credentials: 'include'` para transportar cookies HttpOnly.
 * Nunca almacena tokens en localStorage ni sessionStorage.
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export class ApiError extends Error {
  constructor(message, status, details = null, retryAfter = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
    this.retryAfter = retryAfter;
  }
}

export async function apiRequest(endpoint, options = {}) {
  const { method = 'GET', body, headers = {}, signal } = options;
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  const defaultHeaders = {
    'Accept': 'application/json',
    ...(!isFormData ? { 'Content-Type': 'application/json' } : {}),
    ...headers,
  };

  const config = {
    method,
    credentials: 'include',
    headers: defaultHeaders,
    signal,
  };

  if (body !== undefined) {
    config.body = isFormData ? body : JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await response.json();
  }

  if (!response.ok) {
    const retryAfterHeader = response.headers.get('Retry-After');
    const retryAfter = retryAfterHeader ? parseInt(retryAfterHeader, 10) : null;
    const firstValidationError = payload?.errors
      ? Object.values(payload.errors).flat()[0]
      : null;
    throw new ApiError(
      payload?.error || firstValidationError || payload?.message || `Error HTTP ${response.status}`,
      response.status,
      payload?.detalles || payload?.errors || null,
      Number.isFinite(retryAfter) ? retryAfter : null
    );
  }

  return payload;
}

