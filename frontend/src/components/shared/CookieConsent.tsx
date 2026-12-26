
"use client";

import {
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";

import Link from "next/link";

import {
  Cookie,
  Settings2,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/Button";

import {
  CONSENT_CHANGED_EVENT,
  CONSENT_SETTINGS_EVENT,
  CONSENT_STORAGE_KEY,
  getCookiePreferences,
  saveCookiePreferences,
  openCookieSettings,
} from "@/lib/cookie-consent";

function subscribe(callback: () => void) {
  window.addEventListener(
    CONSENT_CHANGED_EVENT,
    callback
  );

  window.addEventListener("storage", callback);

  return () => {
    window.removeEventListener(
      CONSENT_CHANGED_EVENT,
      callback
    );

    window.removeEventListener(
      "storage",
      callback
    );
  };
}

function getSnapshot(): string {
  try {
    return (
      localStorage.getItem(CONSENT_STORAGE_KEY) ?? ""
    );
  } catch {
    return "";
  }
}

function getServerSnapshot(): string {
  return "server";
}

export function CookieSettingsButton() {
  return (
    <button
      type="button"
      onClick={openCookieSettings}
      className="min-h-11 text-left text-sm text-slate-300 hover:text-white hover:underline"
    >
      Cookie Settings
    </button>
  );
}

export function CookieConsent() {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const [showSettings, setShowSettings] =
    useState(false);

  const [analytics, setAnalytics] =
    useState(false);

  const [marketing, setMarketing] =
    useState(false);

  const [error, setError] = useState("");

  const preferences =
    snapshot === "server"
      ? null
      : getCookiePreferences();

  const showBanner =
    snapshot !== "server" && !preferences;

  useEffect(() => {
    function handleOpenSettings() {
      const saved = getCookiePreferences();

      setAnalytics(saved?.analytics ?? false);
      setMarketing(saved?.marketing ?? false);
      setError("");
      setShowSettings(true);
    }

    window.addEventListener(
      CONSENT_SETTINGS_EVENT,
      handleOpenSettings
    );

    return () => {
      window.removeEventListener(
        CONSENT_SETTINGS_EVENT,
        handleOpenSettings
      );
    };
  }, []);

  function save(
    allowAnalytics: boolean,
    allowMarketing: boolean
  ) {
    try {
      saveCookiePreferences(
        allowAnalytics,
        allowMarketing
      );

      setError("");
      setShowSettings(false);
    } catch {
      setError(
        "Your preferences could not be saved. Optional tracking remains disabled on this development website."
      );
    }
  }

  if (!showBanner && !showSettings) {
    return null;
  }

  return (
    <section
      aria-labelledby="cookie-consent-title"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-h-[calc(100dvh-1.5rem)] max-w-4xl overflow-y-auto rounded-xl border border-border bg-white p-5 shadow-elevated sm:inset-x-6 sm:bottom-6 sm:p-7"
    >
      <div className="flex items-start gap-4">
        <div className="hidden size-12 shrink-0 items-center justify-center rounded-lg bg-light-blue text-primary sm:flex">
          <Cookie
            size={26}
            aria-hidden="true"
          />
        </div>

        <div className="min-w-0 flex-1">
          <h2
            id="cookie-consent-title"
            className="text-xl font-semibold"
          >
            {showSettings
              ? "Cookie Preferences"
              : "Your Privacy Choices"}
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-muted">
            Choose your preferences for optional
            website storage and future tracking.
            Analytics and marketing tracking are
            currently disabled.
          </p>

          <Link
            href="/cookie-policy"
            className="mt-2 inline-block text-sm font-medium text-primary underline"
          >
            Read our Cookie Policy
          </Link>
        </div>

        {showSettings && (
          <button
            type="button"
            aria-label="Close cookie preferences"
            onClick={() => setShowSettings(false)}
            className="flex size-11 shrink-0 items-center justify-center rounded-md text-muted hover:bg-light-gray"
          >
            <X size={22} />
          </button>
        )}
      </div>

      {showSettings && (
        <div className="mt-6 space-y-3">
          <div className="flex items-center justify-between gap-4 rounded-lg border border-border p-4">
            <div>
              <h3 className="text-sm font-semibold">
                Essential
              </h3>

              <p className="mt-1 text-xs text-muted">
                Necessary website functionality.
              </p>
            </div>

            <span className="text-xs font-medium text-success">
              Always active
            </span>
          </div>

          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-border p-4">
            <div>
              <span className="text-sm font-semibold">
                Analytics
              </span>

              <p className="mt-1 text-xs text-muted">
                Optional website usage measurement.
              </p>
            </div>

            <input
              type="checkbox"
              checked={analytics}
              onChange={(event) =>
                setAnalytics(event.target.checked)
              }
              className="size-5 shrink-0 accent-primary"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-border p-4">
            <div>
              <span className="text-sm font-semibold">
                Marketing
              </span>

              <p className="mt-1 text-xs text-muted">
                Optional marketing-related tracking.
              </p>
            </div>

            <input
              type="checkbox"
              checked={marketing}
              onChange={(event) =>
                setMarketing(event.target.checked)
              }
              className="size-5 shrink-0 accent-primary"
            />
          </label>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="mt-4 text-sm text-error"
        >
          {error}
        </p>
      )}

      <div className="mt-6 grid gap-3 sm:flex sm:flex-wrap sm:justify-end">
        {!showSettings && (
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Settings2 size={16} />}
            onClick={openCookieSettings}
          >
            Customize
          </Button>
        )}

        <Button
          variant="secondary"
          size="sm"
          onClick={() => save(false, false)}
        >
          Reject Optional
        </Button>

        {showSettings && (
          <Button
            variant="primary"
            size="sm"
            onClick={() =>
              save(analytics, marketing)
            }
          >
            Save Preferences
          </Button>
        )}

        <Button
          variant="primary"
          size="sm"
          onClick={() => save(true, true)}
        >
          Accept All
        </Button>
      </div>
    </section>
  );
}
