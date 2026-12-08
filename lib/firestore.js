import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db, firebaseConfig } from "./firebase";
import { SITE_SETTINGS_DOC_ID } from "./siteSettingsDefaults";

export const COLLECTIONS = {
  projects: "projects",
  experiences: "experiences",
  skills: "skills",
  services: "services",
  publications: "publications",
  education: "education",
  certifications: "certifications",
  contactMessages: "contactMessages",
  admins: "admins",
  siteSettings: "siteSettings",
};

/** Public content collections, in display order on the home page. */
export const PUBLIC_CONTENT_COLLECTIONS = [
  COLLECTIONS.projects,
  COLLECTIONS.experiences,
  COLLECTIONS.skills,
  COLLECTIONS.services,
  COLLECTIONS.publications,
  COLLECTIONS.education,
  COLLECTIONS.certifications,
];

const byDisplayOrder = (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0);

function mapSnapshot(snapshot) {
  return snapshot.docs
    .map((entry) => ({ id: entry.id, ...entry.data() }))
    .sort(byDisplayOrder);
}

/** How long to wait for the realtime listener before using the REST fallback. */
const REST_FALLBACK_DELAY_MS = 3000;
const REST_REQUEST_TIMEOUT_MS = 8000;
const LOAD_TIMEOUT_MS = 15000;

function fromFirestoreValue(value) {
  if (!value || typeof value !== "object") return value;

  if ("nullValue" in value) return null;
  if ("stringValue" in value) return value.stringValue;
  if ("booleanValue" in value) return value.booleanValue;
  if ("integerValue" in value) return Number(value.integerValue);
  if ("doubleValue" in value) return Number(value.doubleValue);
  if ("timestampValue" in value) return value.timestampValue;
  if ("referenceValue" in value) return value.referenceValue;
  if ("bytesValue" in value) return value.bytesValue;
  if ("geoPointValue" in value) return value.geoPointValue;
  if ("arrayValue" in value) {
    return (value.arrayValue.values ?? []).map(fromFirestoreValue);
  }
  if ("mapValue" in value) {
    return Object.fromEntries(
      Object.entries(value.mapValue.fields ?? {}).map(([key, entry]) => [
        key,
        fromFirestoreValue(entry),
      ])
    );
  }

  return null;
}

function mapRestResponse(rows) {
  return rows
    .filter((row) => row.document)
    .map((row) => {
      const { name, fields } = row.document;
      const data = Object.fromEntries(
        Object.entries(fields ?? {}).map(([key, value]) => [
          key,
          fromFirestoreValue(value),
        ])
      );

      return { id: name.split("/").pop(), ...data };
    })
    .sort(byDisplayOrder);
}

/**
 * One-shot read through the Firestore REST API.
 *
 * `onSnapshot` normally resolves immediately, but a stalled WebChannel/listen
 * stream can leave its callbacks silent forever. The REST endpoint is a
 * separate request, still authenticated by the public client config and still
 * evaluated against the deployed security rules. It is only used as a recovery
 * path, never as a replacement for Firestore.
 */
async function fetchPublishedFromRest(collectionName, signal) {
  const { projectId, apiKey } = firebaseConfig;

  if (!projectId || !apiKey) {
    throw new Error("Firebase client configuration is incomplete.");
  }

  const response = await fetch(
    `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:runQuery?key=${apiKey}`,
    {
      method: "POST",
      cache: "no-store",
      signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: collectionName }],
          where: {
            fieldFilter: {
              field: { fieldPath: "isPublished" },
              op: "EQUAL",
              value: { booleanValue: true },
            },
          },
          limit: 500,
        },
      }),
    }
  );

  const body = await response.json().catch(() => null);

  if (!response.ok || body?.error) {
    const error = new Error(
      body?.error?.message || `Firestore REST request failed (${response.status}).`
    );
    error.code =
      body?.error?.status === "PERMISSION_DENIED"
        ? "permission-denied"
        : "unavailable";
    throw error;
  }

  return mapRestResponse(Array.isArray(body) ? body : []);
}

/**
 * Realtime subscription to published documents.
 * The `isPublished == true` filter is required by the Firestore rules.
 *
 * Loading always reaches a terminal state:
 * - a normal snapshot resolves immediately;
 * - a stalled listener falls back to a one-shot REST read after 3s;
 * - a hard 15s timeout, or any failure of both paths, surfaces an error.
 */
export function subscribeToPublished(collectionName, { onData, onError }) {
  let closed = false;
  let resolved = false;
  let failed = false;
  let fallbackStarted = false;
  let unsubscribe = () => {};
  let fallbackTimer;
  let loadTimeout;
  let restController;
  let restTimeout;

  const clearTimers = () => {
    clearTimeout(fallbackTimer);
    clearTimeout(loadTimeout);
    clearTimeout(restTimeout);
  };

  const settle = (items, meta) => {
    if (closed) return;
    resolved = true;
    failed = false;
    clearTimers();
    restController?.abort();
    onData(items, meta);
  };

  const fail = (error) => {
    if (closed || resolved || failed) return;
    failed = true;
    clearTimers();
    restController?.abort();
    console.error(`[firestore] Failed to load "${collectionName}".`, error);
    onError?.(error);
  };

  const fallbackToRest = async () => {
    if (closed || resolved || fallbackStarted) return;
    fallbackStarted = true;

    restController = new AbortController();
    restTimeout = setTimeout(
      () => restController.abort(),
      REST_REQUEST_TIMEOUT_MS
    );

    try {
      const items = await fetchPublishedFromRest(
        collectionName,
        restController.signal
      );
      if (!closed && !resolved) settle(items, { source: "rest" });
    } catch (error) {
      if (!closed && !resolved) {
        const loadError =
          error?.name === "AbortError"
            ? new Error("Firestore did not respond before the timeout.")
            : error;
        fail(loadError);
      }
    } finally {
      clearTimeout(restTimeout);
    }
  };

  try {
    const publishedQuery = query(
      collection(db, collectionName),
      where("isPublished", "==", true)
    );

    unsubscribe = onSnapshot(
      publishedQuery,
      (snapshot) => {
        if (closed) return;

        // An empty cache snapshot means "not synced yet", not "no documents".
        // Wait for a server snapshot (or the REST fallback) before showing the
        // empty state.
        if (snapshot.metadata?.fromCache && snapshot.empty) return;

        settle(mapSnapshot(snapshot), {
          fromCache: Boolean(snapshot.metadata?.fromCache),
        });
      },
      (error) => {
        if (closed || resolved) return;

        // A permission problem will fail through REST too, so surface it now.
        if (error?.code === "permission-denied") {
          fail(error);
          return;
        }

        fallbackToRest();
      }
    );
  } catch (error) {
    fallbackToRest();
  }

  fallbackTimer = setTimeout(fallbackToRest, REST_FALLBACK_DELAY_MS);
  loadTimeout = setTimeout(() => {
    if (!closed && !resolved) {
      fail(new Error("Timed out while loading Firestore data."));
    }
  }, LOAD_TIMEOUT_MS);

  return () => {
    closed = true;
    clearTimers();
    restController?.abort();
    unsubscribe();
  };
}

/** Admin-only: list every document, including unpublished drafts. */
export async function getDocuments(collectionName) {
  const snapshot = await getDocs(collection(db, collectionName));
  return mapSnapshot(snapshot);
}

/** Backwards-compatible alias for the original admin loader. */
export async function fetchAllDocuments(collectionName) {
  return getDocuments(collectionName);
}

/** Admin-only: read one document, including drafts. Returns null if missing. */
export async function getDocumentById(collectionName, documentId) {
  const snapshot = await getDoc(doc(db, collectionName, documentId));
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
}

/**
 * Admin-only: create a document with server timestamps.
 *
 * A transaction rejects an existing ID instead of silently overwriting the
 * document. New content always starts as a draft, matching the CMS workflow.
 */
export async function createDocument(collectionName, documentId, data) {
  const reference = doc(db, collectionName, documentId);

  await runTransaction(db, async (transaction) => {
    const existing = await transaction.get(reference);

    if (existing.exists()) {
      const error = new Error(
        `A document with the ID "${documentId}" already exists.`
      );
      error.code = "already-exists";
      throw error;
    }

    transaction.set(reference, {
      ...data,
      isPublished: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });
}

/**
 * Admin-only: update editable fields and refresh updatedAt.
 *
 * createdAt is always stripped so it can never be overwritten while editing.
 * `unsetFields` clears optional fields the editor deliberately emptied.
 */
export async function updateDocument(
  collectionName,
  documentId,
  data,
  unsetFields = []
) {
  const { createdAt, id, ...editable } = data;
  void createdAt;
  void id;

  const payload = {
    ...editable,
    updatedAt: serverTimestamp(),
  };

  for (const field of unsetFields) {
    payload[field] = deleteField();
  }

  await updateDoc(doc(db, collectionName, documentId), payload);
}

/** Admin-only: toggle a document's published state. */
export async function setDocumentPublished(collectionName, documentId, isPublished) {
  await updateDoc(doc(db, collectionName, documentId), {
    isPublished,
    updatedAt: serverTimestamp(),
  });
}

/** Admin-only: delete a document. */
export async function deleteDocument(collectionName, documentId) {
  await deleteDoc(doc(db, collectionName, documentId));
}

/** Read the single public settings document. Returns null when not created. */
export async function getSiteSettings() {
  const snapshot = await getDoc(
    doc(db, COLLECTIONS.siteSettings, SITE_SETTINGS_DOC_ID)
  );

  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
}

/**
 * Admin-only: create or update siteSettings/general.
 *
 * A transaction keeps createdAt immutable and avoids a blind overwrite if the
 * document is created or edited from two admin tabs at the same time.
 */
export async function saveSiteSettings(data) {
  const reference = doc(
    db,
    COLLECTIONS.siteSettings,
    SITE_SETTINGS_DOC_ID
  );
  const { id, createdAt, updatedAt, ...editable } = data;
  void id;
  void createdAt;
  void updatedAt;

  await runTransaction(db, async (transaction) => {
    const existing = await transaction.get(reference);

    if (existing.exists()) {
      transaction.update(reference, {
        ...editable,
        updatedAt: serverTimestamp(),
      });
    } else {
      transaction.set(reference, {
        ...editable,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  });
}

/**
 * Public: subscribe to the live settings document.
 *
 * The public provider holds one subscription for the whole app, so updates made
 * in the admin dashboard appear without polling or a full page reload.
 */
export function subscribeToSiteSettings({ onData, onError }) {
  return onSnapshot(
    doc(db, COLLECTIONS.siteSettings, SITE_SETTINGS_DOC_ID),
    (snapshot) => {
      onData(snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null);
    },
    (error) => {
      onError?.(error);
    }
  );
}

/** Admin-only: move a contact message through its status workflow. */
export async function updateMessageStatus(documentId, status) {
  await updateDoc(doc(db, COLLECTIONS.contactMessages, documentId), {
    status,
    updatedAt: serverTimestamp(),
  });
}

/** Public: submit the contact form. Allowed by rules, no authentication needed. */
export async function submitContactMessage({ name, email, subject, message }) {
  return addDoc(collection(db, COLLECTIONS.contactMessages), {
    name: name.trim(),
    email: email.trim(),
    subject: subject.trim(),
    message: message.trim(),
    status: "new",
    createdAt: serverTimestamp(),
  });
}
