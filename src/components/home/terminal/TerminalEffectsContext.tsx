"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export const EFFECT_KEYS = ["typing", "matrixRain", "cursor"] as const;

export type EffectKey = (typeof EFFECT_KEYS)[number];

export type TerminalEffects = Record<EffectKey, boolean>;

const DEFAULT_EFFECTS: TerminalEffects = {
  typing: true,
  matrixRain: true,
  cursor: true,
};

const STORAGE_KEY = "flagsdev-visual-effects";

interface ContextValue {
  effects: TerminalEffects;
  setEffect: (key: EffectKey, enabled: boolean) => void;
  setAll: (enabled: boolean) => void;
  allEnabled: boolean;
  allDisabled: boolean;
  hydrated: boolean;
}

const TerminalEffectsContext = createContext<ContextValue | null>(null);

function validateEffects(value: unknown): TerminalEffects {
  if (!value || typeof value !== "object") {
    return DEFAULT_EFFECTS;
  }

  const saved = value as Record<string, unknown>;

  return {
    typing: typeof saved.typing === "boolean" ? saved.typing : true,
    matrixRain: typeof saved.matrixRain === "boolean" ? saved.matrixRain : true,
    cursor: typeof saved.cursor === "boolean" ? saved.cursor : true,
  };
}

export function TerminalEffectsProvider({ children }: { children: ReactNode }) {
  const [effects, setEffects] = useState<TerminalEffects>(DEFAULT_EFFECTS);

  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        Promise.resolve().then(() => {
          setEffects(validateEffects(JSON.parse(saved)));
        });
      }
    } catch {}

    Promise.resolve().then(() => {
      setHydrated(true);
    });

    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        try {
          setEffects(
            event.newValue
              ? validateEffects(JSON.parse(event.newValue))
              : DEFAULT_EFFECTS,
          );
        } catch {
          setEffects(DEFAULT_EFFECTS);
        }
      }
    };

    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(effects));
    } catch {}
  }, [effects, hydrated]);

  const setEffect = useCallback((key: EffectKey, enabled: boolean) => {
    setEffects((previous) => ({
      ...previous,
      [key]: enabled,
    }));
  }, []);

  const setAll = useCallback((enabled: boolean) => {
    setEffects({
      typing: enabled,
      matrixRain: enabled,
      cursor: enabled,
    });
  }, []);

  const allEnabled = EFFECT_KEYS.every((key) => effects[key]);
  const allDisabled = EFFECT_KEYS.every((key) => !effects[key]);

  return (
    <TerminalEffectsContext.Provider
      value={{
        effects,
        setEffect,
        setAll,
        allEnabled,
        allDisabled,
        hydrated,
      }}
    >
      {children}
    </TerminalEffectsContext.Provider>
  );
}

export function useTerminalEffects() {
  const context = useContext(TerminalEffectsContext);

  if (!context) {
    throw new Error(
      "useTerminalEffects must be used inside TerminalEffectsProvider",
    );
  }

  return context;
}
