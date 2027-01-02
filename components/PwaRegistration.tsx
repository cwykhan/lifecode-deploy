"use client";
import { useEffect } from "react";

export default function PwaRegistration() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/kupfate-sw.js", { scope: "/", updateViaCache: "none" })
      .catch((error) => console.warn("Kupfate install support unavailable", error));
  }, []);
  return null;
}
