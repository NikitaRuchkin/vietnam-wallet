export const SESSION_COOKIE = "vw_session";

/** ~100 years — "вечный" токен */
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 365 * 100;

export type AuthUser = {
  id: string;
  login: string;
  name: string;
  initials: string;
};
