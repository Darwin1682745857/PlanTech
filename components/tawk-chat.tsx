"use client";

import { useEffect } from "react";

/**
 * TawkChat
 * Client-only component that injects the Tawk.to chat widget script.
 * Controlled via NEXT_PUBLIC_TAWK_ID environment variable.
 *
 * Best practices implemented:
 * - Loads only on client (useEffect + 'use client')
 * - Idempotent (doesn't append script if already present)
 * - Controlled by env var so it can be disabled in environments where you don't want it
 */
export default function TawkChat() {
  useEffect(() => {
    const id = process.env.NEXT_PUBLIC_TAWK_ID;
    if (!id) {
      console.warn(
        "TawkChat: NEXT_PUBLIC_TAWK_ID is not set. Chat will not be loaded.",
      );
      return;
    }

    if (typeof window === "undefined") return;

    // If API already exists, do nothing
    if ((window as any).Tawk_API) {
      console.info(
        "TawkChat: Tawk_API already present on window, skipping script injection.",
      );
      return;
    }

    // Create script element
    const s1 = document.createElement("script");
    s1.async = true;
    s1.src = `https://embed.tawk.to/${id}`;
    s1.charset = "UTF-8";
    s1.setAttribute("crossorigin", "*");
    s1.setAttribute("data-tawk-id", id);

    s1.onload = () => console.info("TawkChat: embed script loaded (onload)");
    s1.onerror = (err) =>
      console.error("TawkChat: embed script failed to load", err);

    // Append to head if possible, otherwise body
    const parent = document.head || document.body;
    parent.appendChild(s1);
    console.info("TawkChat: script appended", s1.src);

    // Poll for Tawk_API to become available (the widget initializes async)
    const start = Date.now();
    const checkInterval = setInterval(() => {
      if ((window as any).Tawk_API) {
        console.info("TawkChat: Tawk_API is available on window");
        clearInterval(checkInterval);
      } else if (Date.now() - start > 15000) {
        console.warn(
          "TawkChat: Tawk_API did not become available within 15s. Check widget id and network/CSP.",
        );
        clearInterval(checkInterval);
      }
    }, 500);

    // Cleanup: clear interval if unmount
    return () => clearInterval(checkInterval);
  }, []);

  return null;
}
