/** Validate an HTTPS URL. Mirrors the deployed Firestore rules. */
export function isValidHttpsUrl(value) {
  const url = String(value ?? "").trim();

  if (!url || url.length > 500 || /\s/.test(url)) return false;

  try {
    return new URL(url).protocol === "https:";
  } catch {
    return false;
  }
}
