"use client";

import { useCallback, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { db, getFirebaseAuth } from "@/lib/firebase";
import { COLLECTIONS } from "@/lib/firestore";

/**
 * status:
 *  - loading    -> auth state not resolved yet
 *  - signed-out -> no Firebase user
 *  - checking   -> signed in, checking admins/{uid}
 *  - admin      -> member of the admins collection
 *  - denied     -> signed in, but not an admin
 *  - error      -> admin lookup failed
 */
export function useAdminAuth() {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return undefined;

    return onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      if (!currentUser) {
        setStatus("signed-out");
        return;
      }

      setStatus("checking");
      try {
        const adminDoc = await getDoc(
          doc(db, COLLECTIONS.admins, currentUser.uid)
        );
        setStatus(adminDoc.exists() ? "admin" : "denied");
      } catch {
        setStatus("error");
      }
    });
  }, []);

  const signIn = useCallback(async (email, password) => {
    const auth = getFirebaseAuth();
    if (!auth) throw new Error("Authentication is only available in the browser.");
    await signInWithEmailAndPassword(auth, email, password);
  }, []);

  const logOut = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (auth) await signOut(auth);
  }, []);

  return { user, status, signIn, logOut };
}
