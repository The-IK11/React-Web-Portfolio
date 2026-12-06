/**
 * Turn a document title into a safe, readable Firestore document ID.
 * Used when creating new CMS content so IDs stay stable and human-readable.
 */
export function slugify(value) {
  const slug = String(value ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");

  return slug || "item";
}
