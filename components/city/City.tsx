"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const hints = {
  ready:
    "click the city to walk the cat, the bridge to let it out, or the lamp for the lights. drag to turn it",
  napping: "shh, the cat is napping. click it to wake it up",
  away: "the cat went out. it will be back in a moment",
};

interface Door {
  words: string;
  href: string;
}

interface Controls {
  setSound: (on: boolean) => void;
  pullLamp: () => void;
  dispose: () => void;
}

/** Dark mode is `data-theme` on <html>: colors are in globals.css, and layout.tsx restores it on load. */
const isDark = () => document.documentElement.dataset.theme === "dark";

function setDark(dark: boolean) {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  try {
    localStorage.setItem("theme", dark ? "dark" : "light");
  } catch {
    // storage is blocked: it still works, it just won't be remembered
  }
}

/** The interactive map, plus the hint and the glowing link that follow it around. */
export default function City() {
  const host = useRef<HTMLDivElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const doorBox = useRef<HTMLDivElement>(null);
  const city = useRef<Controls | null>(null);

  const [ready, setReady] = useState(false);
  const [hint, setHint] = useState<keyof typeof hints>("ready");
  const [soundOn, setSoundOn] = useState(true);
  const [door, setDoor] = useState<Door | null>(null);
  const [doorOpen, setDoorOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    // three.js is large, so it loads after the words are already on screen
    import("./createCity")
      .then(({ createCity }) => {
        if (cancelled || !host.current || !foot.current || !doorBox.current) return;
        city.current = createCity({
          host: host.current,
          foot: foot.current,
          door: doorBox.current,
          dark: isDark(),
          onLights: setDark,
          onHint: setHint,
          onDoor: (next: Door | null) => {
            if (next) setDoor(next); // keep the old words while the link fades out
            setDoorOpen(next !== null);
          },
        });
        setReady(true);
      })
      .catch((error) => {
        // no WebGL: the page still works, just without the map
        console.warn("The city could not be drawn.", error);
      });

    return () => {
      cancelled = true;
      city.current?.dispose();
      city.current = null;
    };
  }, []);

  function toggleSound() {
    city.current?.setSound(!soundOn);
    setSoundOn(!soundOn);
  }

  /** The same as clicking the lamp. Without the map there is no cat to ask, so it just switches. */
  function pullLamp() {
    if (city.current) city.current.pullLamp();
    else setDark(!isDark());
  }

  return (
    <div
      className={`transition-opacity duration-250 ${ready ? "opacity-100" : "opacity-0"}`}
    >
      <div
        ref={host}
        aria-hidden
        className="fixed inset-0 cursor-grab touch-none active:cursor-grabbing"
      />

      <div
        ref={doorBox}
        aria-live="polite"
        className="pointer-events-none fixed top-0 left-0 z-10"
      >
        {door && (
          <Link
            href={door.href}
            className="city-door"
            data-open={doorOpen || undefined}
          >
            {door.words}
          </Link>
        )}
      </div>

      <div ref={foot} className="city-foot">
        <span>{hints[hint]}</span>
        <button type="button" onClick={toggleSound} disabled={!ready}>
          {soundOn ? "sound on" : "sound off"}
        </button>
        {/* the lamp is part of the drawing, so this is how it's reached by keyboard */}
        <button
          type="button"
          onClick={pullLamp}
          className="sr-only focus-visible:not-sr-only"
        >
          pull the lamp string
        </button>
      </div>
    </div>
  );
}
