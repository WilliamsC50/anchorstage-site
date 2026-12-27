"use client";

// One venue screen: shows a QR until an owner pairs it, then shows its content
// and keeps it fresh without anyone touching the device.
//
//   401  this device is not paired (or was unpaired): forget the key, show a QR.
//   anything else that fails: keep what is on screen and try again.

import { useEffect, useState } from "react";
import DisplayCanvas from "./DisplayCanvas";
import PairingScreen from "./PairingScreen";
import type { Feed, LiveFeed, Pairing } from "./feed";

const KEY_HEADER = "x-aso-screen-key";
const STATUS_POLL_MS = 3000;
const RETRY_MS = 5000;
const REQUEST_TIMEOUT_MS = 15000;

type View =
  | { name: "LOADING" }
  | { name: "PAIRING"; pairing: Pairing | null; busy: boolean }
  | { name: "SHOWING"; feed: LiveFeed }
  | { name: "OFF" };

// Storage can be missing, full, or blocked. The server also keeps the key in a
// cookie, so losing one of the two is fine.
function readKey(name: string): string | null {
  try {
    return window.localStorage.getItem(name);
  } catch {
    return null;
  }
}
function writeKey(name: string, value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(name);
    else window.localStorage.setItem(name, value);
  } catch {
    // This device keeps nothing; the cookie or a paired address covers it.
  }
}

/** The key inside a paired address: /screen#key=… */
function keyFromAddress(): string | null {
  const match = /^#key=([A-Za-z0-9_-]{43})$/.exec(window.location.hash);
  return match ? match[1] : null;
}

export default function ScreenPlayer({ screenSlug }: { screenSlug: string }) {
  const [view, setView] = useState<View>({ name: "LOADING" });

  useEffect(() => {
    const storageName = `aso-screen-key:${screenSlug}`;
    const base = `/api/screen/${screenSlug}`;
    let stopped = false;
    let wake: (() => void) | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const sleep = (ms: number) =>
      new Promise<void>((resolve) => {
        wake = resolve;
        timer = setTimeout(resolve, ms);
      });

    async function request(path: string, method: "GET" | "POST", key: string | null) {
      const abort = new AbortController();
      const limit = setTimeout(() => abort.abort(), REQUEST_TIMEOUT_MS);
      try {
        const res = await fetch(base + path, {
          method,
          cache: "no-store",
          credentials: "same-origin",
          headers: key ? { [KEY_HEADER]: key } : {},
          signal: abort.signal,
        });
        return { status: res.status, body: res.ok ? await res.json() : null };
      } catch {
        return { status: 0, body: null };
      } finally {
        clearTimeout(limit);
      }
    }

    /** The feed, "UNPAIRED", or null when it could not be decided right now. */
    async function loadFeed(): Promise<Feed | "UNPAIRED" | null> {
      const fromAddress = keyFromAddress();
      const stored = readKey(storageName);
      const keys = [...new Set([fromAddress, stored].filter((k): k is string => k !== null))];
      // Every request also carries the cookie, so with no key left try it alone.
      for (const key of keys.length > 0 ? keys : [null]) {
        const res = await request("/feed", "GET", key);
        if (res.status === 200) return res.body as Feed;
        if (res.status !== 401) return null;
      }
      return "UNPAIRED";
    }

    /** Shows a QR until this device is approved. */
    async function pair() {
      setView((v) => (v.name === "PAIRING" ? v : { name: "PAIRING", pairing: null, busy: false }));
      while (!stopped) {
        const started = await request("/pairing", "POST", null);
        if (stopped) return;
        if (started.status !== 200) {
          setView((v) => ({ name: "PAIRING", pairing: v.name === "PAIRING" ? v.pairing : null, busy: true }));
          await sleep(started.status === 429 ? 30000 : RETRY_MS);
          continue;
        }
        const pairing = started.body as Pairing;
        // Kept from the start: if the device restarts right after approval, it
        // comes back paired. Until then this key opens nothing.
        writeKey(storageName, pairing.secret);
        setView({ name: "PAIRING", pairing, busy: false });

        while (!stopped) {
          await sleep(STATUS_POLL_MS);
          if (stopped) return;
          const res = await request("/pairing/status", "POST", pairing.secret);
          const state = res.status === 200 ? (res.body as { state: string }).state : null;
          if (state === "APPROVED") {
            memoryKey = pairing.secret;
            return;
          }
          if (state === "EXPIRED") break; // new code
        }
      }
    }

    // For devices that keep nothing at all: the key lasts while the page is open.
    let memoryKey: string | null = null;

    async function run() {
      while (!stopped) {
        let feed = await loadFeed();
        if (feed === "UNPAIRED" && memoryKey) {
          const res = await request("/feed", "GET", memoryKey);
          feed = res.status === 200 ? (res.body as Feed) : res.status === 401 ? "UNPAIRED" : null;
        }
        if (stopped) return;
        if (feed === "UNPAIRED") {
          writeKey(storageName, null);
          memoryKey = null;
          await pair();
          continue;
        }
        if (feed === null) {
          await sleep(RETRY_MS);
          continue;
        }
        setView(feed.state === "OK" ? { name: "SHOWING", feed } : { name: "OFF" });
        await sleep(Math.max(5, feed.poll_seconds) * 1000);
      }
    }
    run();

    // Pasting a paired address into the open page only changes the "#" part.
    const onHashChange = () => window.location.reload();
    window.addEventListener("hashchange", onHashChange);
    return () => {
      stopped = true;
      clearTimeout(timer);
      wake?.();
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [screenSlug]);

  switch (view.name) {
    case "SHOWING":
      return <DisplayCanvas feed={view.feed} />;
    case "PAIRING":
      return <PairingScreen pairing={view.pairing} busy={view.busy} />;
    case "OFF":
      return <PairingScreen message="This screen is turned off" />;
    default:
      return <PairingScreen message="" />;
  }
}
