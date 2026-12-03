import { DEFAULT_PROFILE_SETTINGS, getDb } from "./db";
import { getRawSessionTokenFromCookies, sanitizeUser } from "./auth";
import type { AcademyProfileSettings, UserRecord } from "./types";

export async function getCurrentUser(): Promise<UserRecord | null> {
  const rawToken = await getRawSessionTokenFromCookies();
  if (!rawToken) return null;

  const db = getDb();
  const row = db
    .prepare(
      `SELECT u.* FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ? AND datetime(s.expires_at) > datetime('now') AND u.is_active = 1`
    )
    .get(rawToken) as (UserRecord & { password_hash?: string }) | undefined;

  if (!row) return null;
  return sanitizeUser(row);
}

export function getAcademySettings(): AcademyProfileSettings {
  const db = getDb();
  const row = db
    .prepare("SELECT value_json FROM site_settings WHERE key = 'profile'")
    .get() as { value_json: string } | undefined;
  if (!row) {
    return DEFAULT_PROFILE_SETTINGS;
  }
  const parsed = JSON.parse(row.value_json) as Partial<AcademyProfileSettings>;
  return {
    ...DEFAULT_PROFILE_SETTINGS,
    ...parsed,
    customColors: {
      primary:
        parsed.customColors?.primary ??
        DEFAULT_PROFILE_SETTINGS.customColors!.primary,
      accent:
        parsed.customColors?.accent ??
        DEFAULT_PROFILE_SETTINGS.customColors!.accent,
      secondary:
        parsed.customColors?.secondary ??
        DEFAULT_PROFILE_SETTINGS.customColors!.secondary,
    },
    homeSections: {
      ...DEFAULT_PROFILE_SETTINGS.homeSections!,
      ...(parsed.homeSections || {}),
    },
    wordpressConfig: {
      ...DEFAULT_PROFILE_SETTINGS.wordpressConfig!,
      ...(parsed.wordpressConfig || {}),
    },
    socialLinks: {
      ...DEFAULT_PROFILE_SETTINGS.socialLinks,
      ...(parsed.socialLinks || {}),
    },
    paymentConfig: {
      ...DEFAULT_PROFILE_SETTINGS.paymentConfig,
      ...(parsed.paymentConfig || {}),
    },
  };
}
