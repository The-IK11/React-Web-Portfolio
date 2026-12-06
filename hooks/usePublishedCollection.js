"use client";

import { useCallback, useEffect, useState } from "react";
import { subscribeToPublished } from "@/lib/firestore";

/**
 * Subscribes to a published Firestore collection and exposes the UI states
 * every dynamic section needs: loading, error, empty and retry.
 */
export function usePublishedCollection(collectionName) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    const unsubscribe = subscribeToPublished(collectionName, {
      onData: (data) => {
        if (!active) return;
        setItems(data);
        setError(null);
        setLoading(false);
      },
      onError: (err) => {
        if (!active) return;
        setError(err);
        setLoading(false);
      },
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [collectionName, attempt]);

  const retry = useCallback(() => {
    setError(null);
    setLoading(true);
    setAttempt((value) => value + 1);
  }, []);

  return {
    items,
    loading,
    error,
    retry,
    isEmpty: !loading && !error && items.length === 0,
  };
}
