"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { subscribeToSiteSettings } from "@/lib/firestore";
import {
  DEFAULT_SITE_SETTINGS,
  normalizeSiteSettings,
} from "@/lib/siteSettingsDefaults";

const SiteSettingsContext = createContext({
  settings: DEFAULT_SITE_SETTINGS,
  status: "defaults",
});

/**
 * One shared realtime subscription for every public section.
 *
 * The static content in `data/` renders immediately, so the public page never
 * waits for Firestore or for admin authentication. When siteSettings/general
 * is available (or changes in the admin dashboard), consumers update in place.
 */
export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SITE_SETTINGS);
  const [status, setStatus] = useState("defaults");

  useEffect(() => {
    const unsubscribe = subscribeToSiteSettings({
      onData: (record) => {
        setSettings(normalizeSiteSettings(record));
        setStatus(record ? "live" : "defaults");
      },
      onError: () => {
        // A missing rule, offline connection or deleted document all fall back
        // to the bundled static content rather than breaking the public site.
        setSettings(DEFAULT_SITE_SETTINGS);
        setStatus("defaults");
      },
    });

    return unsubscribe;
  }, []);

  const value = useMemo(() => ({ settings, status }), [settings, status]);

  return (
    <SiteSettingsContext.Provider value={value}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
