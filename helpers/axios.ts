import axios, { AxiosError, type AxiosResponse } from 'axios';
import { AuthEndpointEnum } from '@/enum';
import type { IAuthTokens } from '@/interfaces';
import { isFailureEnvelope } from './errors';
import tokenStore from './tokens';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://test.metisanalytica.com';

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = tokenStore.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise: Promise<IAuthTokens> | null = null;

/**
 * Refresh tokens rotate, so two refreshes racing with the same token would get the second one refused and sign
 * the user out. Every caller (sign-in bootstrap and the 401 retry below) shares the one refresh in flight.
 */
export function refreshSession(): Promise<IAuthTokens> {
  refreshPromise ??= (async () => {
    try {
      const refreshToken = tokenStore.getRefreshToken();
      if (!refreshToken) throw new Error('No refresh token');
      const { data } = await publicApi.post<IAuthTokens>(AuthEndpointEnum.REFRESH, { refreshToken });
      tokenStore.setTokens(data);
      return data;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

/**
 * Some legacy endpoints answered failures with HTTP 200 and `{ status: 'failed' }`.
 * Treat that body as an error so callers never mistake it for data.
 */
const rejectFailureEnvelope = (res: AxiosResponse): AxiosResponse | Promise<never> => {
  if (!isFailureEnvelope(res.data)) return res;
  const status = res.status >= 400 ? res.status : 500;
  return Promise.reject(
    new AxiosError(res.data.error.message, res.data.error.code, res.config, res.request, { ...res, status }),
  );
};

api.interceptors.response.use(rejectFailureEnvelope, async (error) => {
  const original = error.config;
  if (error.response?.status === 401 && !original._retry) {
    original._retry = true;
    try {
      const current = tokenStore.getAccessToken();
      // A refresh that finished after this request was sent already replaced its token; just send it again.
      if (!current || original.headers.Authorization === `Bearer ${current}`) await refreshSession();
      original.headers.Authorization = `Bearer ${tokenStore.getAccessToken()}`;
      return api(original);
    } catch {
      tokenStore.clear();
      if (typeof window !== 'undefined') window.location.href = '/auth';
      return Promise.reject(error);
    }
  }
  return Promise.reject(error);
});

export const publicApi = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

publicApi.interceptors.response.use(rejectFailureEnvelope);
