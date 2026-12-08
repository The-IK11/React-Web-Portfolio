"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, RefreshCw, Settings, Sparkles } from "lucide-react";
import { Spinner } from "@/components/AsyncState";
import SiteSettingsForm from "@/components/admin/SiteSettingsForm";
import { getSiteSettings } from "@/lib/firestore";
import { describeFirestoreError } from "@/lib/firestoreErrors";

export default function SiteSettingsPanel({ view = "content", onNotice }) {
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [version, setVersion] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");

    try {
      const next = await getSiteSettings();
      setRecord(next);
      setVersion((current) => current + 1);
    } catch (error) {
      console.error("Could not load site settings:", error);
      setLoadError(describeFirestoreError(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(load, 0);
    return () => clearTimeout(timer);
  }, [load]);

  const handleSaved = async (message) => {
    try {
      const next = await getSiteSettings();
      setRecord(next);
      setVersion((current) => current + 1);
      onNotice?.("success", message);
    } catch (error) {
      console.error("Saved site settings but could not reload them:", error);
      onNotice?.(
        "error",
        `Settings were saved, but the panel could not reload them. ${describeFirestoreError(error)}`
      );
    }
  };

  if (loading) {
    return <Spinner label="Loading site settings" />;
  }

  if (loadError) {
    const isPermission = /permission/i.test(loadError);

    return (
      <section className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-300" />
          <div className="min-w-0">
            <h2 className="font-medium text-red-100">
              Site settings are not available yet
            </h2>
            <p className="mt-1 text-sm text-red-200/80">{loadError}</p>
            {isPermission ? (
              <p className="mt-3 text-xs leading-relaxed text-red-200/70">
                The approved production rules currently deny reads and writes to
                <code className="mx-1 rounded bg-red-950/50 px-1 py-0.5">
                  siteSettings/general
                </code>
                . Review the proposed local rule in{" "}
                <code className="rounded bg-red-950/50 px-1 py-0.5">
                  firestore.rules
                </code>
                , then deploy it after approval. Until then the public site uses
                the bundled static content.
              </p>
            ) : null}
            <button
              type="button"
              onClick={load}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-100 transition-colors hover:bg-red-500/20"
            >
              <RefreshCw className="h-4 w-4" />
              Try again
            </button>
          </div>
        </div>
      </section>
    );
  }

  const Icon = view === "animations" ? Sparkles : Settings;

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-2 text-violet-300">
            <Icon className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 className="space-font text-lg font-semibold text-zinc-100">
              {view === "animations"
                ? "Animation settings"
                : "Profile & website settings"}
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              {view === "animations"
                ? "These preferences are stored in siteSettings/general and applied on the public site immediately."
                : "Edit the identity, hero, about and footer content. Values fall back to the bundled static content whenever a setting is missing."}
            </p>
            <p className="mt-2 text-xs text-zinc-500">
              {record
                ? "A siteSettings/general document already exists. Saving preserves its createdAt timestamp."
                : "No siteSettings/general document exists yet. Saving will create it with the values below."}
            </p>
          </div>
        </div>
      </section>

      <SiteSettingsForm
        key={`${view}-${version}`}
        view={view}
        record={record}
        onSaved={handleSaved}
      />
    </div>
  );
}
