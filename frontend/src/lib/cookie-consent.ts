
export const CONSENT_STORAGE_KEY =
  "prasa-cookie-consent";

export const CONSENT_VERSION = 1;

export const CONSENT_CHANGED_EVENT =
  "prasa-consent-changed";

export const CONSENT_SETTINGS_EVENT =
  "prasa-consent-settings";

export interface CookiePreferences {
  essential: true;
  analytics: boolean;
  marketing: boolean;
  version: number;
  updatedAt: string;
}

export function getCookiePreferences():
  | CookiePreferences
  | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const stored = localStorage.getItem(
      CONSENT_STORAGE_KEY
    );

    if (!stored) return null;

    const parsed = JSON.parse(stored);

    if (
      parsed.version !== CONSENT_VERSION ||
      parsed.essential !== true ||
      typeof parsed.analytics !== "boolean" ||
      typeof parsed.marketing !== "boolean" ||
      typeof parsed.updatedAt !== "string"
    ) {
      return null;
    }

    return parsed as CookiePreferences;
  } catch {
    return null;
  }
}

export function saveCookiePreferences(
  analytics: boolean,
  marketing: boolean
): CookiePreferences {
  const preferences: CookiePreferences = {
    essential: true,
    analytics,
    marketing,
    version: CONSENT_VERSION,
    updatedAt: new Date().toISOString(),
  };

  localStorage.setItem(
    CONSENT_STORAGE_KEY,
    JSON.stringify(preferences)
  );

  window.dispatchEvent(
    new CustomEvent(CONSENT_CHANGED_EVENT, {
      detail: preferences,
    })
  );

  return preferences;
}

export function openCookieSettings() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new Event(CONSENT_SETTINGS_EVENT)
    );
  }
}

export function hasAnalyticsConsent(): boolean {
  return getCookiePreferences()?.analytics === true;
}

export function hasMarketingConsent(): boolean {
  return getCookiePreferences()?.marketing === true;
}
