"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import posthog from "posthog-js";
import { readSoundPref, writeSoundPref } from "@/app/lib/sound";

export default function SoundToggle() {
  const [isSoundOn, setIsSoundOn] = useState(false);
  const hasAutoEnabled = useRef(false);

  const setSound = useCallback((enabled: boolean) => {
    writeSoundPref(enabled);
    setIsSoundOn(enabled);
  }, []);

  // Start muted; on first user interaction, auto-enable sound
  useEffect(() => {
    // If user explicitly disabled sound, respect that
    if (readSoundPref() === false) return;

    const handleInteraction = () => {
      if (!hasAutoEnabled.current) {
        hasAutoEnabled.current = true;
        setSound(true);
      }
      document.removeEventListener("click", handleInteraction);
      document.removeEventListener("keydown", handleInteraction);
      document.removeEventListener("touchstart", handleInteraction);
    };

    document.addEventListener("click", handleInteraction);
    document.addEventListener("keydown", handleInteraction);
    document.addEventListener("touchstart", handleInteraction);

    return () => {
      document.removeEventListener("click", handleInteraction);
      document.removeEventListener("keydown", handleInteraction);
      document.removeEventListener("touchstart", handleInteraction);
    };
  }, [setSound]);

  useEffect(() => {
    // Dispatch custom event so other components can listen
    window.dispatchEvent(new CustomEvent("soundToggle", { detail: { enabled: isSoundOn } }));
  }, [isSoundOn]);

  const toggleSound = useCallback(() => {
    // Toggling counts as the first interaction, so don't let auto-enable undo it
    hasAutoEnabled.current = true;
    posthog.capture("sound_toggled", { enabled: !isSoundOn });
    setSound(!isSoundOn);
  }, [isSoundOn, setSound]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        toggleSound();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleSound]);

  return (
    <button
      onClick={toggleSound}
      className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-[calc(1rem+env(safe-area-inset-left))] z-50 p-2 hover:opacity-80 transition-opacity"
      aria-label={isSoundOn ? "Turn sound off" : "Turn sound on"}
      style={{ width: "48px", height: "48px" }}
    >
      {isSoundOn ? (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-full h-full text-white"
        >
          <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
        </svg>
      ) : (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-full h-full text-white"
        >
          <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
        </svg>
      )}
    </button>
  );
}
