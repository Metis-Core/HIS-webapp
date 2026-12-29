export enum AuthEndpointEnum {
  LOGIN = '/auth/login',
  REFRESH = '/auth/refresh',
  LOGOUT = '/auth/logout',
  ME = '/auth/me',
  ONBOARDING = '/auth/me/onboarding',
  CHANGE_PASSWORD = '/auth/change-password',
  PASSWORD_POLICY = '/auth/password-policy',
  PASSWORD_RESET_REQUESTS = '/auth/password-reset-requests',
}

export enum AuthCookieEnum {
  REFRESH_TOKEN = 'rt',
}

export enum JwtTokenTypeEnum {
  ACCESS = 'access',
  REFRESH = 'refresh',
}

export enum AuthErrorCodeEnum {
  INVALID_CREDENTIALS = 'INVALID_CREDENTIALS',
  ACCOUNT_INACTIVE = 'ACCOUNT_INACTIVE',
  ACCOUNT_SUSPENDED = 'ACCOUNT_SUSPENDED',
  /** 403 from any call while the account still has a password an administrator set. */
  PASSWORD_CHANGE_REQUIRED = 'PASSWORD_CHANGE_REQUIRED',
  REFRESH_FAILED = 'REFRESH_FAILED',
  NETWORK = 'NETWORK',
  UNKNOWN = 'UNKNOWN',
}

export enum AuthStatusEnum {
  IDLE = 'idle',
  LOADING = 'loading',
  AUTHENTICATED = 'authenticated',
  UNAUTHENTICATED = 'unauthenticated',
}
