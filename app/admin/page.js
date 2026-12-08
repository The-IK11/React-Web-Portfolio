"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  FileText,
  Inbox,
  LayoutTemplate,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Spinner } from "@/components/AsyncState";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { getContentSchema, getImageField } from "@/lib/contentSchema";
import {
  COLLECTIONS,
  PUBLIC_CONTENT_COLLECTIONS,
  deleteDocument,
  getDocumentById,
  getDocuments,
  setDocumentPublished,
  updateMessageStatus,
} from "@/lib/firestore";
import { describeFirestoreError } from "@/lib/firestoreErrors";
import AdminNotice from "@/components/admin/AdminNotice";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import ContentForm from "@/components/admin/ContentForm";
import SiteSettingsPanel from "@/components/admin/SiteSettingsPanel";
import SmartImage from "@/components/SmartImage";

const messageStatuses = ["new", "read", "replied", "archived"];

const SETTINGS_CONTENT_VIEW = "settings:content";
const SETTINGS_ANIMATIONS_VIEW = "settings:animations";

function formatDate(value) {
  if (!value) return "—";
  if (typeof value.toDate === "function") {
    return value.toDate().toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }
  return "—";
}

function collectionLabel(collectionName) {
  if (collectionName === COLLECTIONS.contactMessages) return "Messages";
  return getContentSchema(collectionName)?.label ?? collectionName;
}

function documentTitle(collectionName, document) {
  return collectionName === COLLECTIONS.contactMessages
    ? document.subject
    : document.title;
}

function LoginForm({ onSignIn }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onSignIn(email.trim(), password);
    } catch (err) {
      console.error("Admin sign-in failed:", err);
      setError(
        "Sign-in failed. Check the email and password, and confirm Email/Password is enabled in Firebase Authentication."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 sm:p-8">
        <h1 className="space-font mb-2 text-2xl font-bold text-zinc-100">
          Admin sign in
        </h1>
        <p className="mb-6 text-sm text-zinc-400">
          Portfolio administration is restricted to members of the{" "}
          <code className="rounded bg-zinc-800 px-1 py-0.5 text-xs">admins</code>{" "}
          collection.
        </p>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="mb-2 block text-sm text-zinc-400">
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-zinc-100 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-2 block text-sm text-zinc-400"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-zinc-100 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-violet-600 px-6 py-3 font-medium text-white transition-colors hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Signing in..." : "Sign in"}
          </button>

          {error ? (
            <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </p>
          ) : null}
        </form>
      </div>

      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 text-sm text-zinc-500 transition-colors hover:text-violet-300"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to portfolio
      </Link>
    </div>
  );
}

function PublishBadge({ isPublished }) {
  return (
    <span
      className={`rounded-md border px-2 py-0.5 text-[11px] ${
        isPublished
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
          : "border-zinc-700 bg-zinc-800 text-zinc-400"
      }`}
    >
      {isPublished ? "published" : "draft"}
    </span>
  );
}

function Dashboard({ user, onSignOut }) {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [activeCollection, setActiveCollection] = useState(
    PUBLIC_CONTENT_COLLECTIONS[0]
  );
  const [busyKey, setBusyKey] = useState("");
  const [notice, setNotice] = useState(null);
  const [editing, setEditing] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const collections = useMemo(
    () => [...PUBLIC_CONTENT_COLLECTIONS, COLLECTIONS.contactMessages],
    []
  );

  const tabItems = useMemo(
    () => [
      ...PUBLIC_CONTENT_COLLECTIONS.map((name) => ({
        id: name,
        label: collectionLabel(name),
        icon: FileText,
        count: data[name]?.length ?? 0,
      })),
      {
        id: SETTINGS_CONTENT_VIEW,
        label: "Site content",
        icon: LayoutTemplate,
        count: null,
      },
      {
        id: SETTINGS_ANIMATIONS_VIEW,
        label: "Animations",
        icon: Sparkles,
        count: null,
      },
      {
        id: COLLECTIONS.contactMessages,
        label: "Messages",
        icon: Inbox,
        count: data[COLLECTIONS.contactMessages]?.length ?? 0,
      },
    ],
    [data]
  );

  const loadAll = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const results = await Promise.all(
        collections.map((name) => getDocuments(name))
      );
      setData(
        Object.fromEntries(collections.map((name, index) => [name, results[index]]))
      );
    } catch (error) {
      console.error("Failed to load Firestore documents:", error);
      setLoadError(
        error?.code === "permission-denied"
          ? "Permission denied. Make sure the approved security rules are deployed and that your account is listed in admins/{uid}."
          : "Could not load documents. Check the Firestore rules and your connection."
      );
    } finally {
      setLoading(false);
    }
  }, [collections]);

  useEffect(() => {
    // Defer the first fetch so the effect body itself never sets state.
    const timer = setTimeout(loadAll, 0);
    return () => clearTimeout(timer);
  }, [loadAll]);

  useEffect(() => {
    if (!notice) return undefined;

    const timeout = setTimeout(
      () => setNotice(null),
      notice.type === "error" ? 10000 : 6000
    );

    return () => clearTimeout(timeout);
  }, [notice]);

  const notify = useCallback((type, message) => {
    setNotice({ type, message });
  }, []);

  const refreshCollection = useCallback(async (collectionName) => {
    const documents = await getDocuments(collectionName);
    setData((current) => ({ ...current, [collectionName]: documents }));
  }, []);

  const runQuickAction = async (
    key,
    collectionName,
    action,
    successMessage
  ) => {
    setBusyKey(key);
    setNotice(null);

    try {
      await action();
      await refreshCollection(collectionName);
      notify("success", successMessage);
    } catch (error) {
      console.error("Admin action failed:", error);
      notify("error", describeFirestoreError(error));
    } finally {
      setBusyKey("");
    }
  };

  const togglePublished = (collectionName, document) =>
    runQuickAction(
      `publish-${collectionName}-${document.id}`,
      collectionName,
      () =>
        setDocumentPublished(
          collectionName,
          document.id,
          !document.isPublished
        ),
      `Updated "${documentTitle(collectionName, document)}" publication state.`
    );

  const changeStatus = (message, status) =>
    runQuickAction(
      `message-${message.id}-${status}`,
      COLLECTIONS.contactMessages,
      () => updateMessageStatus(message.id, status),
      `Message marked as ${status}.`
    );

  const openCreate = () => {
    if (!getContentSchema(activeCollection)) return;
    setEditing({ collection: activeCollection, record: null });
  };

  const openEdit = async (collectionName, document) => {
    const key = `load-${collectionName}-${document.id}`;
    setBusyKey(key);
    setNotice(null);

    try {
      const fresh = await getDocumentById(collectionName, document.id);

      if (!fresh) {
        notify("error", "That document no longer exists. Refresh the collection.");
        return;
      }

      setEditing({ collection: collectionName, record: fresh });
    } catch (error) {
      console.error("Failed to load document for editing:", error);
      notify("error", describeFirestoreError(error));
    } finally {
      setBusyKey("");
    }
  };

  const handleSaved = async (collectionName, message) => {
    setEditing(null);
    notify("success", message);

    try {
      await refreshCollection(collectionName);
    } catch (error) {
      console.error("Saved document but failed to refresh the list:", error);
      notify(
        "error",
        `Saved, but the list could not refresh. ${describeFirestoreError(error)}`
      );
    }
  };

  const askDelete = (collectionName, document) => {
    setConfirmTarget({ collection: collectionName, document });
  };

  const confirmDelete = async () => {
    if (!confirmTarget) return;

    const { collection: collectionName, document } = confirmTarget;
    const title = documentTitle(collectionName, document);

    setConfirmBusy(true);
    setNotice(null);

    try {
      await deleteDocument(collectionName, document.id);
      await refreshCollection(collectionName);
      setConfirmTarget(null);
      notify("success", `Deleted "${title}".`);
    } catch (error) {
      console.error("Delete failed:", error);
      setConfirmTarget(null);
      notify("error", describeFirestoreError(error));
    } finally {
      setConfirmBusy(false);
    }
  };

  const isMessages = activeCollection === COLLECTIONS.contactMessages;
  const isSettingsView =
    activeCollection === SETTINGS_CONTENT_VIEW ||
    activeCollection === SETTINGS_ANIMATIONS_VIEW;
  const activeSettingsView =
    activeCollection === SETTINGS_ANIMATIONS_VIEW ? "animations" : "content";
  const activeSchema = getContentSchema(activeCollection);
  const activeDocuments = data[activeCollection] || [];
  const activeImageField = getImageField(activeCollection);
  const contentDocumentCount = PUBLIC_CONTENT_COLLECTIONS.reduce(
    (total, name) => total + (data[name]?.length ?? 0),
    0
  );

  return (
    <div>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="space-font text-2xl font-bold text-zinc-100 sm:text-3xl">
            Portfolio admin
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Signed in as <span className="text-zinc-300">{user?.email}</span>
            {!loading ? (
              <span className="text-zinc-600">
                {" "}
                · {contentDocumentCount} content documents
              </span>
            ) : null}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadAll}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-300 transition-colors hover:border-violet-500/40 hover:text-violet-300 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-300 transition-colors hover:border-red-500/40 hover:text-red-300"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </div>

      <AdminNotice notice={notice} onClose={() => setNotice(null)} />

      <nav aria-label="Collections" className="mb-6 overflow-x-auto">
        <div className="flex min-w-max gap-2 border-b border-zinc-800 pb-2">
          {tabItems.map((item) => {
            const isActive = item.id === activeCollection;
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveCollection(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors ${
                  isActive
                    ? "border-violet-500/50 bg-violet-500/10 text-violet-200"
                    : "border-transparent text-zinc-400 hover:border-zinc-800 hover:bg-zinc-900 hover:text-zinc-200"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
                {item.count !== null ? (
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[11px] ${
                      isActive
                        ? "bg-violet-500/20 text-violet-200"
                        : "bg-zinc-800 text-zinc-400"
                    }`}
                  >
                    {loading ? "…" : item.count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </nav>

      {isSettingsView ? (
        <SiteSettingsPanel
          key={activeCollection}
          view={activeSettingsView}
          onNotice={notify}
        />
      ) : loading ? (
        <Spinner label="Loading Firestore documents" />
      ) : loadError ? (
        <div className="flex items-start gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-200">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-medium">Access problem</p>
            <p className="mt-1 text-red-200/80">{loadError}</p>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-4 sm:p-5">
            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
              <div>
                <h2 className="space-font text-lg font-semibold text-zinc-100">
                  {collectionLabel(activeCollection)}{" "}
                  <span className="text-sm font-normal text-zinc-500">
                    ({activeDocuments.length})
                  </span>
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  {isMessages
                    ? "Messages submitted through the public contact form."
                    : activeSchema?.description}
                </p>
              </div>

              {!isMessages ? (
                <button
                  type="button"
                  onClick={openCreate}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-violet-600 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-violet-500"
                >
                  <Plus className="h-4 w-4" />
                  Add new
                </button>
              ) : null}
            </div>

            {activeDocuments.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 bg-zinc-950/40 px-6 py-10 text-center">
                {isMessages ? (
                  <Inbox className="mb-3 h-7 w-7 text-zinc-600" />
                ) : (
                  <FileText className="mb-3 h-7 w-7 text-zinc-600" />
                )}
                <p className="text-sm font-medium text-zinc-300">
                  No {isMessages ? "messages" : collectionLabel(activeCollection).toLowerCase()} yet
                </p>
                <p className="mt-1 max-w-md text-xs text-zinc-500">
                  {isMessages
                    ? "Messages submitted through the contact form will appear here."
                    : `Create your first ${activeSchema?.singular} with the Add new button.`}
                </p>
                {!isMessages ? (
                  <button
                    type="button"
                    onClick={openCreate}
                    className="mt-4 inline-flex items-center gap-2 rounded-lg border border-violet-500/40 bg-violet-500/10 px-3 py-2 text-xs font-medium text-violet-200 transition-colors hover:bg-violet-500/20"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add {activeSchema?.singular}
                  </button>
                ) : null}
              </div>
            ) : (
              <ul className="space-y-2">
                {activeDocuments.map((document) => {
                  const title = documentTitle(activeCollection, document);
                  const busyPublish =
                    busyKey === `publish-${activeCollection}-${document.id}`;
                  const busyLoad =
                    busyKey === `load-${activeCollection}-${document.id}`;
                  const imageUrl = activeImageField
                    ? document[activeImageField.name]
                    : "";

                  return (
                    <li
                      key={document.id}
                      className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-3 sm:p-4"
                    >
                      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
                        <div className="flex min-w-0 items-center gap-3">
                          {activeImageField ? (
                            <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900">
                              <SmartImage
                                src={imageUrl}
                                alt={title || document.id}
                                fallbackLabel={title || "No image"}
                              />
                            </div>
                          ) : (
                            <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-600 sm:flex">
                              <FileText className="h-4 w-4" />
                            </div>
                          )}

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="truncate font-medium text-zinc-200">
                                {title || document.id}
                              </p>
                              {isMessages ? (
                                <span className="rounded-md border border-zinc-700 bg-zinc-800 px-2 py-0.5 text-[11px] text-zinc-300">
                                  {document.status}
                                </span>
                              ) : (
                                <PublishBadge isPublished={document.isPublished} />
                              )}
                            </div>
                            <p className="mt-1 truncate text-xs text-zinc-500">
                              {document.id} · created {formatDate(document.createdAt)}
                              {!isMessages && document.displayOrder !== undefined
                                ? ` · order ${document.displayOrder}`
                                : ""}
                            </p>
                            {isMessages ? (
                              <p className="mt-2 line-clamp-2 text-sm text-zinc-400">
                                {document.name} ({document.email}) — {document.message}
                              </p>
                            ) : null}
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                          {!isMessages ? (
                            <>
                              <button
                                type="button"
                                disabled={busyLoad}
                                onClick={() =>
                                  openEdit(activeCollection, document)
                                }
                                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-300 transition-colors hover:border-violet-500/40 hover:text-violet-300 disabled:opacity-50"
                              >
                                {busyLoad ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Pencil className="h-3.5 w-3.5" />
                                )}
                                Edit
                              </button>

                              <button
                                type="button"
                                disabled={busyPublish}
                                onClick={() =>
                                  togglePublished(activeCollection, document)
                                }
                                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-300 transition-colors hover:border-violet-500/40 hover:text-violet-300 disabled:opacity-50"
                              >
                                {busyPublish ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : document.isPublished ? (
                                  <EyeOff className="h-3.5 w-3.5" />
                                ) : (
                                  <Eye className="h-3.5 w-3.5" />
                                )}
                                {document.isPublished ? "Unpublish" : "Publish"}
                              </button>
                            </>
                          ) : (
                            <select
                              value={document.status}
                              disabled={busyKey.startsWith(
                                `message-${document.id}`
                              )}
                              onChange={(event) =>
                                changeStatus(document, event.target.value)
                              }
                              aria-label={`Status for ${title || document.id}`}
                              className="rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-xs text-zinc-300 focus:border-violet-500 focus:outline-none"
                            >
                              {messageStatuses.map((status) => (
                                <option key={status} value={status}>
                                  {status}
                                </option>
                              ))}
                            </select>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              askDelete(activeCollection, document)
                            }
                            aria-label={`Delete ${title || document.id}`}
                            className="rounded-lg border border-zinc-700 bg-zinc-950 p-1.5 text-zinc-400 transition-colors hover:border-red-500/40 hover:text-red-300"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-4 text-sm text-zinc-500">
            <h2 className="mb-1 font-medium text-zinc-300">Admins</h2>
            <p>
              Admin membership is managed in the Firebase Console under{" "}
              <code className="rounded bg-zinc-800 px-1 py-0.5 text-xs">
                admins/&#123;uid&#125;
              </code>
              . Client writes to that collection are blocked by the security
              rules, including for existing admins.
            </p>
          </section>
        </div>
      )}

      {editing ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:items-center sm:p-6">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={
              editing.record ? "Edit content" : "Create content"
            }
            className="my-auto w-full max-w-2xl rounded-2xl border border-zinc-800 bg-zinc-950 p-4 shadow-2xl sm:p-6"
          >
            <ContentForm
              key={`${editing.collection}-${editing.record?.id ?? "new"}`}
              collectionName={editing.collection}
              record={editing.record}
              documents={data[editing.collection] || []}
              onCancel={() => setEditing(null)}
              onSaved={(message) =>
                handleSaved(editing.collection, message)
              }
            />
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title={`Delete "${confirmTarget ? documentTitle(confirmTarget.collection, confirmTarget.document) : ""}"?`}
        description="This permanently removes the document from Firestore. Public pages update immediately and this action cannot be undone."
        busy={confirmBusy}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

export default function AdminPage() {
  const { user, status, signIn, logOut } = useAdminAuth();

  return (
    <main className="px-6 pb-20 pt-28">
      <div className="container mx-auto max-w-5xl">
        {status === "loading" ? (
          <Spinner label="Checking session" />
        ) : status === "signed-out" ? (
          <LoginForm onSignIn={signIn} />
        ) : status === "checking" ? (
          <Spinner label="Verifying administrator access" />
        ) : status === "denied" ? (
          <div className="mx-auto max-w-md rounded-2xl border border-amber-500/30 bg-amber-500/5 p-6 text-center">
            <ShieldAlert className="mx-auto mb-3 h-8 w-8 text-amber-300" />
            <h1 className="mb-2 text-lg font-semibold text-zinc-100">
              Not an administrator
            </h1>
            <p className="mb-5 text-sm text-zinc-400">
              {user?.email} is signed in, but there is no{" "}
              <code className="rounded bg-zinc-800 px-1 py-0.5 text-xs">
                admins/{user?.uid}
              </code>{" "}
              document. Ask the project owner to add it in the Firebase Console.
            </p>
            <button
              type="button"
              onClick={logOut}
              className="rounded-lg bg-zinc-800 px-4 py-2 text-sm text-zinc-200 transition-colors hover:bg-zinc-700"
            >
              Sign out
            </button>
          </div>
        ) : status === "error" ? (
          <div className="mx-auto max-w-md rounded-2xl border border-red-500/30 bg-red-500/5 p-6 text-center">
            <ShieldAlert className="mx-auto mb-3 h-8 w-8 text-red-300" />
            <h1 className="mb-2 text-lg font-semibold text-zinc-100">
              Could not verify admin access
            </h1>
            <p className="mb-5 text-sm text-zinc-400">
              The admins collection could not be read. Check the Firestore rules
              and your connection.
            </p>
            <button
              type="button"
              onClick={logOut}
              className="rounded-lg bg-zinc-800 px-4 py-2 text-sm text-zinc-200 transition-colors hover:bg-zinc-700"
            >
              Sign out
            </button>
          </div>
        ) : (
          <Dashboard user={user} onSignOut={logOut} />
        )}
      </div>
    </main>
  );
}
