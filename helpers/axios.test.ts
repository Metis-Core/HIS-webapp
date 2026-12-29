import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api, publicApi, refreshSession } from './axios';
import tokenStore from './tokens';

const unauthorized = (config: InternalAxiosRequestConfig) =>
  new AxiosError('Unauthorized', 'ERR_BAD_REQUEST', config, null, {
    status: 401,
    statusText: 'Unauthorized',
    data: {},
    headers: {},
    config,
  });

describe('session refresh', () => {
  const originalAdapter = api.defaults.adapter;

  beforeEach(() => {
    vi.spyOn(tokenStore, 'getRefreshToken').mockReturnValue('refresh-1');
    vi.spyOn(tokenStore, 'setRefreshToken').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    api.defaults.adapter = originalAdapter;
    tokenStore.setAccessToken(null);
  });

  it('sends one refresh when several callers need it at once', async () => {
    const post = vi
      .spyOn(publicApi, 'post')
      .mockResolvedValue({ data: { accessToken: 'access-2', refreshToken: 'refresh-2' } });

    const [first, second] = await Promise.all([refreshSession(), refreshSession()]);

    expect(post).toHaveBeenCalledTimes(1);
    expect(first).toBe(second);
    expect(tokenStore.getAccessToken()).toBe('access-2');
  });

  it('retries with the newer token instead of refreshing again when a refresh finished in the meantime', async () => {
    const post = vi.spyOn(publicApi, 'post');
    tokenStore.setAccessToken('access-1');
    const sentWith: unknown[] = [];
    const adapter: AxiosAdapter = async (config) => {
      sentWith.push(config.headers.Authorization);
      if (sentWith.length === 1) {
        tokenStore.setAccessToken('access-2');
        throw unauthorized(config);
      }
      return { data: { ok: true }, status: 200, statusText: 'OK', headers: {}, config };
    };
    api.defaults.adapter = adapter;

    const response = await api.get('/patients');

    expect(response.data).toEqual({ ok: true });
    expect(sentWith).toEqual(['Bearer access-1', 'Bearer access-2']);
    expect(post).not.toHaveBeenCalled();
  });
});
