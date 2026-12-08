/** Turn Firebase SDK failures into actionable admin-facing messages. */
export function describeFirestoreError(error) {
  switch (error?.code) {
    case "permission-denied":
      return "Permission denied by Firestore rules. Confirm the approved rules are deployed and that your account is listed in admins/{uid}.";
    case "already-exists":
      return "A document with this ID already exists. Change the title slightly and try again.";
    case "not-found":
      return "That document no longer exists. Refresh the collection and try again.";
    case "unavailable":
      return "Firestore is unreachable right now. Check your connection and try again.";
    case "deadline-exceeded":
      return "The request timed out. Please try again.";
    case "failed-precondition":
      return "Firestore rejected this write. Check that all required fields are valid.";
    case "invalid-argument":
      return "Firestore rejected this write because a field is invalid. Check the URLs, numbers and list items.";
    default:
      return error?.message || "The operation failed. Please try again.";
  }
}
