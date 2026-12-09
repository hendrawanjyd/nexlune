"use client";

import { createContext, useContext, useSyncExternalStore } from "react";

export type RegionCode = "ID" | "MY";
export type LanguageCode = "ID" | "EN";

type RegionContextValue = {
  region: RegionCode;
  language: LanguageCode;
  currency: "IDR" | "MYR";
  setRegion: (region: RegionCode) => void;
  setLanguage: (language: LanguageCode) => void;
};

const REGION_KEY = "nexlune_region";
const LANGUAGE_KEY = "nexlune_language";
const CHANGE_EVENT = "nexlune-region-change";

const RegionContext = createContext<RegionContextValue | null>(null);

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

function getRegionSnapshot(): RegionCode {
  const stored = window.localStorage.getItem(REGION_KEY);
  return stored === "MY" ? "MY" : "ID";
}

function getLanguageSnapshot(): LanguageCode {
  const stored = window.localStorage.getItem(LANGUAGE_KEY);
  return stored === "EN" ? "EN" : "ID";
}

function getServerRegion(): RegionCode {
  return "ID";
}

function getServerLanguage(): LanguageCode {
  return "ID";
}

export function RegionProvider({ children }: { children: React.ReactNode }) {
  const region = useSyncExternalStore(subscribe, getRegionSnapshot, getServerRegion);
  const language = useSyncExternalStore(
    subscribe,
    getLanguageSnapshot,
    getServerLanguage
  );

  function setRegion(nextRegion: RegionCode) {
    window.localStorage.setItem(REGION_KEY, nextRegion);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }

  function setLanguage(nextLanguage: LanguageCode) {
    window.localStorage.setItem(LANGUAGE_KEY, nextLanguage);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }

  const currency = region === "MY" ? "MYR" : "IDR";

  return (
    <RegionContext.Provider
      value={{ region, language, currency, setRegion, setLanguage }}
    >
      {children}
    </RegionContext.Provider>
  );
}

export function useRegion() {
  const ctx = useContext(RegionContext);
  if (!ctx) {
    throw new Error("useRegion must be used inside RegionProvider");
  }
  return ctx;
}