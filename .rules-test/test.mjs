import assert from "node:assert/strict";
import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from "firebase/firestore";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import {
  COLLECTIONS,
  createDocument,
  deleteDocument,
  getSiteSettings,
  saveSiteSettings,
} from "@/lib/firestore";
import { buildContentPayload } from "@/lib/contentValidation";
import { SITE_SETTINGS_DOC_ID } from "@/lib/siteSettingsDefaults";
import {
  buildSettingsValues,
  buildSiteSettingsPayload,
  validateSiteSettings,
} from "@/lib/siteSettingsValidation";

const BASE =
  "http://127.0.0.1:8080/v1/projects/demo-rules-test/databases/(default)/documents";
const adminUid = auth.currentUser.uid;
const reference = doc(db, COLLECTIONS.siteSettings, SITE_SETTINGS_DOC_ID);
const denied = (error) => error?.code === "permission-denied";

async function signIn(email) {
  await signInWithEmailAndPassword(auth, email, "password123");
}

// The frontend path must match the rule path exactly.
assert.equal(COLLECTIONS.siteSettings, "siteSettings");
assert.equal(SITE_SETTINGS_DOC_ID, "general");
assert.equal(reference.path, "siteSettings/general");

// ---- anonymous -----------------------------------------------------------
// A missing document is readable (404) rather than forbidden (403).
const missing = await fetch(`${BASE}/siteSettings/general`);
assert.equal(missing.status, 404, "anonymous read is allowed for a missing doc");

const anonymousCreate = await fetch(`${BASE}/siteSettings/general`, {
  method: "PATCH",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ fields: { profile: { mapValue: { fields: {} } } } }),
});
assert.equal(anonymousCreate.status, 403, "anonymous create is denied");

const anonymousDelete = await fetch(`${BASE}/siteSettings/general`, {
  method: "DELETE",
});
assert.equal(anonymousDelete.status, 403, "anonymous delete is denied");

// ---- admin create --------------------------------------------------------
const values = buildSettingsValues(null);
values["profile.name"] = "Rules Test Name";
values["profile.role"] = "Rules Test Role";
values["about.additionalText"] = "First extra block.\n\nSecond extra block.";
assert.deepEqual(validateSiteSettings(values), {});

await saveSiteSettings(buildSiteSettingsPayload(values));
let record = await getSiteSettings();
assert.ok(record, "admin created siteSettings/general");
assert.equal(record.profile.name, "Rules Test Name");
assert.equal(record.animations.profileStyle, "float");
assert.ok(record.createdAt?.toMillis, "createdAt is a server timestamp");
const createdAt = record.createdAt.toMillis();

// Public read works once the document exists.
const publicRead = await fetch(`${BASE}/siteSettings/general`);
assert.equal(publicRead.status, 200, "anonymous read is allowed");
const publicBody = await publicRead.json();
assert.equal(
  publicBody.fields.profile.mapValue.fields.name.stringValue,
  "Rules Test Name"
);

// ---- non-admin -----------------------------------------------------------
await signIn("viewer@rules.test");
const viewerUid = auth.currentUser.uid;
assert.ok(viewerUid !== adminUid);

// Viewer can read public settings.
record = await getSiteSettings();
assert.equal(record.profile.name, "Rules Test Name");

// Viewer can read their own (missing) admin record, but not another admin's.
const ownAdminRecord = await getDoc(doc(db, COLLECTIONS.admins, viewerUid));
assert.equal(ownAdminRecord.exists(), false);
await assert.rejects(
  () => getDoc(doc(db, COLLECTIONS.admins, adminUid)),
  denied,
  "non-admin cannot read another admin record"
);

await assert.rejects(
  () => saveSiteSettings(buildSiteSettingsPayload(values)),
  denied,
  "non-admin cannot update settings"
);
await assert.rejects(
  () => deleteDoc(reference),
  denied,
  "non-admin cannot delete settings"
);
await assert.rejects(
  () => updateDoc(reference, { profile: record.profile, updatedAt: serverTimestamp() }),
  denied,
  "non-admin cannot write settings directly"
);

// Existing CMS still rejects non-admin writes.
const projectValues = {
  title: "Rules Regression Project",
  description: "Created only inside the Firestore emulator.",
  technologies: "Flutter, Firebase",
  imageUrl: "https://example.com/regression.jpg",
  displayOrder: "999",
};
const projectData = buildContentPayload("projects", projectValues, {
  mode: "create",
}).data;
await assert.rejects(
  () => createDocument("projects", "rules-regression-project", projectData),
  denied,
  "non-admin cannot create portfolio content"
);

// ---- admin validation and updates ---------------------------------------
await signIn("admin@rules.test");

await saveSiteSettings(
  buildSiteSettingsPayload(
    { ...values, "profile.name": "Rules Test Updated" },
    ["profile"]
  )
);
record = await getSiteSettings();
assert.equal(record.profile.name, "Rules Test Updated");
assert.equal(record.createdAt.toMillis(), createdAt, "createdAt stays immutable");

const currentProfile = record.profile;
const currentAnimations = record.animations;

await assert.rejects(
  () =>
    updateDoc(reference, {
      createdAt: Timestamp.fromMillis(0),
      updatedAt: serverTimestamp(),
    }),
  denied,
  "createdAt cannot be changed"
);
await assert.rejects(
  () => updateDoc(reference, { updatedAt: Timestamp.fromMillis(0) }),
  denied,
  "updatedAt must be request.time"
);
await assert.rejects(
  () => updateDoc(reference, { extraField: "nope", updatedAt: serverTimestamp() }),
  denied,
  "unknown top-level fields are rejected"
);
await assert.rejects(
  () =>
    updateDoc(reference, {
      profile: { ...currentProfile, extraField: "nope" },
      updatedAt: serverTimestamp(),
    }),
  denied,
  "unknown nested profile fields are rejected"
);
await assert.rejects(
  () =>
    updateDoc(reference, {
      animations: { ...currentAnimations, profileStyle: "wild" },
      updatedAt: serverTimestamp(),
    }),
  denied,
  "unsupported animation styles are rejected"
);
await assert.rejects(
  () =>
    updateDoc(reference, {
      profile: { ...currentProfile, photoUrl: "http://insecure.example.com/a.jpg" },
      updatedAt: serverTimestamp(),
    }),
  denied,
  "non-HTTPS photo URLs are rejected"
);
await assert.rejects(
  () => deleteDocument(COLLECTIONS.siteSettings, SITE_SETTINGS_DOC_ID),
  denied,
  "settings deletion is denied even for admins"
);

// Existing CMS admin CRUD still works.
await createDocument("projects", "rules-regression-project", projectData);
await deleteDocument("projects", "rules-regression-project");
assert.ok(await getSiteSettings(), "settings survive portfolio CRUD");

console.log(
  "Rules tests passed: path, public read, admin create/update, non-admin denial, admin-record isolation, timestamp immutability, unknown-field/style/URL rejection, delete denial, CMS regression."
);
