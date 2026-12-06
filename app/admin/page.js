"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  LogOut,
  RefreshCw,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { Spinner } from "@/components/AsyncState";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import {
  COLLECTIONS,
  PUBLIC_CONTENT_COLLECTIONS,
  deleteDocument,
  fetchAllDocuments,
  setDocumentPublished,
  updateMessageStatus,
} from "@/lib/firestore";

const messageStatuses = ["new", "read", "replied", "archived"];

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

function Dashboard({ user, onSignOut }) {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [busyKey, setBusyKey] = useState("");
  const [notice, setNotice] = useState("");

  const collections = useMemo(
    () => [...PUBLIC_CONTENT_COLLECTIONS, COLLECTIONS.contactMessages],
    []
  );

  const loadAll = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const results = await Promise.all(
        collections.map((name) => fetchAllDocuments(name))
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
    loadAll();
  }, [loadAll]);

  const runAction = async (key, action, successMessage) => {
    setBusyKey(key);
    setNotice("");
    try {
      await action();
      setNotice(successMessage);
      await loadAll();
    } catch (error) {
      console.error("Admin action failed:", error);
      setNotice(
        error?.code === "permission-denied"
          ? "Permission denied by Firestore rules. Deploy the approved rules and verify admins/{uid}."
          : "The action failed. Please try again."
      );
    } finally {
      setBusyKey("");
    }
  };

  const togglePublished = (collectionName, document) =>
    runAction(
      `publish-${collectionName}-${document.id}`,
      () => setDocumentPublished(collectionName, document.id, !document.isPublished),
      `Updated "${document.title}" publication state.`
    );

  const remove = (collectionName, document) => {
    if (
      !window.confirm(
        `Delete "${document.title}" from ${collectionName}? This cannot be undone.`
      )
    ) {
      return;
    }
    return runAction(
      `delete-${collectionName}-${document.id}`,
      () => deleteDocument(collectionName, document.id),
      `Deleted "${document.title}".`
    );
  };

  const changeStatus = (message, status) =>
    runAction(
      `message-${message.id}-${status}`,
      () => updateMessageStatus(message.id, status),
      `Message marked as ${status}.`
    );

  return (
    <div>
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="space-font text-2xl font-bold text-zinc-100 sm:text-3xl">
            Portfolio admin
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Signed in as <span className="text-zinc-300">{user?.email}</span>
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

      {notice ? (
        <p
          role="status"
          className="mb-6 rounded-xl border border-violet-500/30 bg-violet-500/10 px-4 py-3 text-sm text-violet-200"
        >
          {notice}
        </p>
      ) : null}

      {loading ? (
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
        <div className="space-y-8">
          {collections.map((collectionName) => {
            const documents = data[collectionName] || [];
            const isMessages = collectionName === COLLECTIONS.contactMessages;

            return (
              <section key={collectionName}>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="space-font text-lg font-semibold text-zinc-100">
                    {collectionName}{" "}
                    <span className="text-sm font-normal text-zinc-500">
                      ({documents.length})
                    </span>
                  </h2>
                </div>

                {documents.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-zinc-800 px-4 py-6 text-sm text-zinc-500">
                    No documents.{" "}
                    {isMessages
                      ? "Messages submitted through the contact form will appear here."
                      : "Create documents in the Firebase Console or seed them from the approved content."}
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {documents.map((document) => {
                      const title = isMessages
                        ? document.subject
                        : document.title;
                      const busyPublish =
                        busyKey === `publish-${collectionName}-${document.id}`;
                      const busyDelete =
                        busyKey === `delete-${collectionName}-${document.id}`;

                      return (
                        <li
                          key={document.id}
                          className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4"
                        >
                          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="truncate font-medium text-zinc-200">
                                  {title || document.id}
                                </p>
                                {!isMessages ? (
                                  <span
                                    className={`rounded-md border px-2 py-0.5 text-[11px] ${
                                      document.isPublished
                                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                                        : "border-zinc-700 bg-zinc-800 text-zinc-400"
                                    }`}
                                  >
                                    {document.isPublished ? "published" : "draft"}
                                  </span>
                                ) : (
                                  <span className="rounded-md border border-zinc-700 bg-zinc-800 px-2 py-0.5 text-[11px] text-zinc-300">
                                    {document.status}
                                  </span>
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
                                  {document.name} ({document.email}) —{" "}
                                  {document.message}
                                </p>
                              ) : null}
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                              {!isMessages ? (
                                <button
                                  type="button"
                                  disabled={busyPublish}
                                  onClick={() =>
                                    togglePublished(collectionName, document)
                                  }
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-300 transition-colors hover:border-violet-500/40 hover:text-violet-300 disabled:opacity-50"
                                >
                                  {document.isPublished ? (
                                    <EyeOff className="h-3.5 w-3.5" />
                                  ) : (
                                    <Eye className="h-3.5 w-3.5" />
                                  )}
                                  {document.isPublished ? "Unpublish" : "Publish"}
                                </button>
                              ) : (
                                <select
                                  value={document.status}
                                  disabled={busyKey.startsWith(`message-${document.id}`)}
                                  onChange={(event) =>
                                    changeStatus(document, event.target.value)
                                  }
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
                                disabled={busyDelete}
                                onClick={() => remove(collectionName, document)}
                                aria-label={`Delete ${title || document.id}`}
                                className="rounded-lg border border-zinc-700 bg-zinc-950 p-1.5 text-zinc-400 transition-colors hover:border-red-500/40 hover:text-red-300 disabled:opacity-50"
                              >
                                {busyDelete ? (
                                  <Check className="h-4 w-4" />
                                ) : (
                                  <Trash2 className="h-4 w-4" />
                                )}
                              </button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })}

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
