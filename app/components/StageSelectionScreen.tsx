"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import posthog from "posthog-js";
import Buttons from "./Buttons";
import Arrow from "./Arrow";
import AboutSection from "./AboutSection";
import type { Ethan } from "@/app/page";
import { uiStrings } from "@/app/data/content";
import { playSfx } from "@/app/lib/sound";
import { isInteractiveTarget } from "@/app/lib/keyboard";



type StageSelectionScreenProps = {
  ethans: Ethan[];
  initialCharacterIndex?: number | null;
  onSelect: (ethan: Ethan) => void;
  active?: boolean;
};

type AnimationState = {
  outgoingIndex: number | null;
  incomingIndex: number;
  direction: "left" | "right";
  phase: "idle" | "animating";
};

export default function StageSelectionScreen({
  ethans,
  initialCharacterIndex,
  onSelect,
  active = true,
}: StageSelectionScreenProps) {
  const [animState, setAnimState] = useState<AnimationState>({
    outgoingIndex: null,
    incomingIndex:
      initialCharacterIndex != null && initialCharacterIndex >= 0
        ? Math.min(initialCharacterIndex, ethans.length - 1)
        : 0,
    direction: "right",
    phase: "idle",
  });

  useEffect(() => {
    if (
      initialCharacterIndex != null &&
      initialCharacterIndex >= 0 &&
      initialCharacterIndex < ethans.length &&
      animState.incomingIndex !== initialCharacterIndex
    ) {
      setAnimState((prev) => ({
        ...prev,
        incomingIndex: initialCharacterIndex,
      }));
    }
  }, [initialCharacterIndex, ethans.length]);
  const [isSmallScreen, setIsSmallScreen] = useState(false);
  // SoundToggle broadcasts the current value on mount
  const [isSoundOn, setIsSoundOn] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"select" | "about">("select");
  const [hoveredTab, setHoveredTab] = useState<"select" | "about" | null>(null);

  const currentEthan = ethans[animState.incomingIndex];

  useEffect(() => {
    if (!active) return;
    const detail = {
      color: currentEthan.color,
      secondaryColor: currentEthan.secondaryColor,
      thirdColor: currentEthan.thirdColor,
      name: currentEthan.name,
    };
    (window as unknown as { __activeCharacter?: typeof detail }).__activeCharacter = detail;
    window.dispatchEvent(new CustomEvent("characterChange", { detail }));
  }, [currentEthan, active]);

  // Disable vertical scrolling
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  // Detect screen size below sm breakpoint (640px)
  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 639px)");
    setIsSmallScreen(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setIsSmallScreen(e.matches);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  // Listen to sound toggle events
  useEffect(() => {
    const handleSoundToggle = (e: CustomEvent<{ enabled: boolean }>) => {
      setIsSoundOn(e.detail.enabled);
    };

    window.addEventListener("soundToggle", handleSoundToggle as EventListener);

    return () => {
      window.removeEventListener("soundToggle", handleSoundToggle as EventListener);
    };
  }, []);

  // Guards against a second navigation landing before the re-render that marks
  // the first one as animating (e.g. fast double-clicks)
  const isAnimatingRef = useRef(false);

  const navigateTo = useCallback((newIndex: number) => {
    if (isAnimatingRef.current) return;

    let wrappedIndex = newIndex;
    if (newIndex < 0) {
      wrappedIndex = ethans.length - 1;
    } else if (newIndex >= ethans.length) {
      wrappedIndex = 0;
    }

    const currentIndex = animState.incomingIndex;
    if (wrappedIndex === currentIndex) return;

    let dir: "left" | "right";
    if (newIndex < 0) {
      dir = "left";
    } else if (newIndex >= ethans.length) {
      dir = "right";
    } else {
      dir = wrappedIndex > currentIndex ? "right" : "left";
    }

    isAnimatingRef.current = true;
    setHoveredIndex(null);
    if (isSoundOn) playSfx("/sound-effects/menuselect.mov", 0.15);
    setAnimState({
      outgoingIndex: currentIndex,
      incomingIndex: wrappedIndex,
      direction: dir,
      phase: "animating",
    });
  }, [animState.incomingIndex, ethans.length, isSoundOn]);

  useEffect(() => {
    if (animState.phase === "animating") {
      const timer = setTimeout(() => {
        isAnimatingRef.current = false;
        setAnimState((prev) => ({ ...prev, outgoingIndex: null, phase: "idle" }));
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [animState.phase]);

  const handlePrevious = useCallback(() => {
    navigateTo(animState.incomingIndex - 1);
  }, [animState.incomingIndex, navigateTo]);
  const handleNext = useCallback(() => {
    navigateTo(animState.incomingIndex + 1);
  }, [animState.incomingIndex, navigateTo]);
  const handleDotClick = useCallback((index: number) => navigateTo(index), [navigateTo]);
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef(0);
  // After a wheel navigation, ignore wheel events until the gesture (including
  // trackpad momentum) has been quiet for a moment, so one swipe = one step
  const wheelLockedRef = useRef(false);
  const wheelUnlockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Horizontal wheel scroll to navigate
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const lockWheelUntilQuiet = () => {
      wheelLockedRef.current = true;
      if (wheelUnlockTimerRef.current) clearTimeout(wheelUnlockTimerRef.current);
      wheelUnlockTimerRef.current = setTimeout(() => {
        wheelLockedRef.current = false;
      }, 200);
    };

    const handleWheel = (e: WheelEvent) => {
      if (!active) return;
      if (activeTab === "about") return;
      if (wheelLockedRef.current) {
        lockWheelUntilQuiet();
        return;
      }
      if (animState.phase === "animating") return;
      const threshold = 50;
      if (e.deltaX > threshold) {
        lockWheelUntilQuiet();
        navigateTo(animState.incomingIndex + 1);
      } else if (e.deltaX < -threshold) {
        lockWheelUntilQuiet();
        navigateTo(animState.incomingIndex - 1);
      }
    };

    el.addEventListener("wheel", handleWheel, { passive: true });
    return () => el.removeEventListener("wheel", handleWheel);
  }, [active, activeTab, animState.incomingIndex, animState.phase, navigateTo]);

  // Touch swipe to navigate
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleTouchStart = (e: TouchEvent) => {
      if (!active) return;
      if (activeTab === "about") return;
      touchStartX.current = e.touches[0].clientX;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (!active) return;
      if (activeTab === "about") return;
      if (animState.phase === "animating") return;
      const deltaX = touchStartX.current - e.changedTouches[0].clientX;
      const threshold = 50;
      if (deltaX > threshold) {
        navigateTo(animState.incomingIndex + 1);
      } else if (deltaX < -threshold) {
        navigateTo(animState.incomingIndex - 1);
      }
    };

    el.addEventListener("touchstart", handleTouchStart, { passive: true });
    el.addEventListener("touchend", handleTouchEnd, { passive: true });
    return () => {
      el.removeEventListener("touchstart", handleTouchStart);
      el.removeEventListener("touchend", handleTouchEnd);
    };
  }, [active, activeTab, animState.incomingIndex, animState.phase, navigateTo]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!active) return;
      if (activeTab === "about") return;

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        navigateTo(animState.incomingIndex - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        navigateTo(animState.incomingIndex + 1);
      } else if (
        (e.key === "Enter" || e.key === " ") &&
        animState.phase === "idle" &&
        !isInteractiveTarget(e.target)
      ) {
        e.preventDefault();
        if (isSoundOn) playSfx("/sound-effects/selectCharacter.mp3");
        posthog.capture("character_selected", {
          character_name: ethans[animState.incomingIndex].name,
          character_slug: ethans[animState.incomingIndex].slug,
          selection_method: "keyboard",
        });
        onSelect(ethans[animState.incomingIndex]);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [active, activeTab, animState.incomingIndex, animState.phase, ethans, isSoundOn, onSelect, navigateTo]);

  const handleTabClick = (tab: "select" | "about") => {
    if (tab === activeTab) return;
    if (isSoundOn) playSfx("/sound-effects/menuselect.mov", 0.15);
    if (tab === "about") {
      posthog.capture("about_tab_viewed", {
        previous_tab: activeTab,
      });
    }
    setActiveTab(tab);
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden"
      style={{
        // Frame the scene to the part of the screen that's actually visible:
        // the body already pads by the safe areas, so take them off the height.
        // In-app browsers (X, Instagram) are short and report large insets, so
        // using 100vh here pushed the name banner and dots off the bottom.
        height: "calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom))",
        // Children size with cqh (% of this frame's height) instead of vh
        containerType: "size",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Background, fixed so it also fills the phone's safe areas (notch and
          home-indicator strips) that the body's safe-area padding leaves empty */}
      <div
        aria-hidden
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage: "url('/background.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className="absolute inset-0 bg-black/40" />
      </div>

      {/* Top bar toggle */}
      <div className="absolute top-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 px-1 py-1 bg-white rounded-full shadow-lg">
        <button
          onClick={() => handleTabClick("select")}
          onMouseEnter={() => setHoveredTab("select")}
          onMouseLeave={() => setHoveredTab(null)}
          className="px-4 py-2 rounded-full text-sm font-bold uppercase tracking-wide transition-colors duration-300"
          style={{
            backgroundColor: activeTab === "select" ? currentEthan.color : "transparent",
            color:
              activeTab === "select"
                ? currentEthan.slug === "engineer"
                  ? "white"
                  : "#171717"
                : hoveredTab === "select"
                  ? "#171717"
                  : "#6B6B6B",
          }}
        >
          Projects
        </button>
        <button
          onClick={() => handleTabClick("about")}
          onMouseEnter={() => setHoveredTab("about")}
          onMouseLeave={() => setHoveredTab(null)}
          className="px-4 py-2 rounded-full text-sm font-bold uppercase tracking-wide transition-colors duration-300"
          style={{
            backgroundColor: activeTab === "about" ? "#d1d5db" : "transparent",
            color: activeTab === "about" ? "#000" : hoveredTab === "about" ? "#171717" : "#6B6B6B",
          }}
        >
          About
        </button>
      </div>

      <Image
        src="/mountain.png"
        className="min-w-[100vw] min-h-[50cqh] max-h-[60cqh] absolute top-[50%] left-1/2 -translate-x-1/2 z-10"
        alt="Mountain"
        width={2038}
        height={916}
        priority
      />

      {/* Left and Right Clouds - visible on lg screens and above */}
      <Image
        src="/left cloud.png"
        alt="Left Cloud"
        width={1939}
        height={592}
        className="hidden lg:block absolute left-0 top-[15cqh] -translate-x-1/4 z-5 w-[40vw] h-auto opacity-80"
        priority
      />
      <Image
        src="/right cloud.png"
        alt="Right Cloud"
        width={1939}
        height={592}
        className="hidden lg:block absolute right-0 top-[15cqh] translate-x-1/3 z-5 w-[40vw] h-auto opacity-80"
        priority
      />
      {activeTab === "select" && (
        <>
          {/* Select your Ethan */}
          {/* Font also scales with height and the top never goes above the tab bar,
              so the heading doesn't cover the tabs on short/landscape screens.
              On short portrait phones (in-app browsers) it drops to one line so
              "Ethan" doesn't run into the circle. */}
          <h1 className="text-[min(17.5vw,10cqh)] short-phone:text-[min(11vw,12cqh)] short-phone:whitespace-nowrap md:text-[min(6rem,12vw,12cqh)] leading-none text-white text-center uppercase absolute z-20 top-[max(4.75rem,calc(16cqh-0.5lh))] md:top-[max(5rem,calc(20cqh-0.5lh))] left-0 right-0 mx-5 lg:mx-20 pointer-events-none">
            {uiStrings.selectCharacter}
          </h1>

          {/* CIRCLE */}
      <div
        className={`max-w-[509px] max-h-[509px] w-[40cqh] h-[40cqh] rounded-full absolute z-8`}
        style={{ 
          backgroundColor: currentEthan.color,
          transition: "background-color 800ms ease-out",
        }}
      />

      {/* Ethan's Character */}
      <div className="absolute top-[40%] left-1/2 -translate-x-1/2 z-20 h-[60cqh] w-fit flex items-center justify-center overflow-visible">
        {ethans.map((ethan: Ethan, index: number) => {
          const isOutgoing = animState.outgoingIndex === index;
          const isIncoming = animState.incomingIndex === index;
          const isAnimating = animState.phase === "animating";
          const dir = animState.direction;

          if (!isOutgoing && !isIncoming) return null;

          let translateX = "0";
          if (isAnimating && isOutgoing) {
            translateX = dir === "right" ? "-100vw" : "100vw";
          }

          const isHovered = hoveredIndex === index && isIncoming && !isAnimating;
          const scale = isHovered ? 1.08 : 1;
          const translateY = isHovered ? "-15px" : "0px";
          
          return (
            <div
              key={ethan.id}
              onMouseEnter={() => {
                if (isIncoming && !isAnimating) {
                  setHoveredIndex(index);
                }
              }}
              onMouseLeave={() => {
                setHoveredIndex(null);
              }}
              onClick={() => {
                if (isIncoming) {
                  if (isSoundOn) playSfx("/sound-effects/selectCharacter.mp3");
                  posthog.capture("character_selected", {
                    character_name: ethan.name,
                    character_slug: ethan.slug,
                    selection_method: "click",
                  });
                  onSelect(ethan);
                }
              }}
              className={`absolute flex items-center justify-center ${isIncoming ? 'cursor-pointer' : ''}`}
              style={{
                transform: `translateX(${translateX}) translateY(${translateY}) scale(${scale})`,
                transition: isAnimating ? "transform 800ms ease-out" : isIncoming ? "transform 300ms ease-out" : "none",
                ...(isIncoming && isAnimating && {
                  animation: `slideIn${dir === "right" ? "FromRight" : "FromLeft"} 800ms ease-out forwards`,
                }),
              }}
            >
              <Image
                src={ethan.image}
                alt={ethan.name}
                width={431}
                height={721}
                className="w-auto h-[60cqh] max-w-none"
                priority
              />
              <Image
                src={ethan.banner}
                alt={ethan.name}
                width={431}
                height={721}
                className="h-auto w-full max-w-none absolute z-20 scale-110 translate-y-[12cqh]"
                priority
              />
              <h1 className="text-[4cqh] absolute text-center uppercase z-20 scale-110 whitespace-nowrap translate-y-[11.5cqh]">
                The {ethan.name}
              </h1>
            </div>
          );
        })}
      </div>

      {/* Navigation Arrows */}
      <Arrow
        direction="left"
        color={isSmallScreen ? "black" : currentEthan.color}
        onClick={handlePrevious}
      />
      <Arrow
        direction="right"
        color={isSmallScreen ? "black" : currentEthan.color}
        onClick={handleNext}
      />

      {/* Buttons */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20">
        <Buttons
          activeIndex={animState.incomingIndex}
          totalDots={ethans.length}
          activeColor={currentEthan.color}
          onDotClick={handleDotClick}
        />
      </div>
        </>
      )}

      {activeTab === "about" && <AboutSection />}
    </div>
  );
}
