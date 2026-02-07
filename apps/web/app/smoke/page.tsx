"use client";

import { useEffect, useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { db, functions } from "@/lib/firebaseClient";

export default function SmokePage() {
  const [firestoreOk, setFirestoreOk] = useState<boolean | null>(null);
  const [functionOk, setFunctionOk] = useState<boolean | null>(null);

  useEffect(() => {
    const run = async () => {
      const pingRef = doc(db, "meta", "ping");
      await setDoc(pingRef, { ok: true, ts: Date.now() }, { merge: true });
      const snap = await getDoc(pingRef);
      setFirestoreOk(snap.exists());

      const healthCheck = httpsCallable(functions, "healthCheck");
      const res = await healthCheck();
      setFunctionOk((res.data as any)?.ok === true);
    };
    run().catch(() => {
      setFirestoreOk(false);
      setFunctionOk(false);
    });
  }, []);

  return (
    <div style={{ padding: 24 }}>
      <h1>Smoke Tests</h1>
      <p>Firestore: {firestoreOk === null ? "…" : firestoreOk ? "OK" : "FAIL"}</p>
      <p>Functions: {functionOk === null ? "…" : functionOk ? "OK" : "FAIL"}</p>
    </div>
  );
}
