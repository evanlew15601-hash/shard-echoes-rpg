import React, { createContext, useContext, useEffect, useState } from 'react';

type UiScale = 'compact' | 'standard' | 'large' | 'mobile';
type EffectsMode = 'full' | 'reduced';

interface UISettingsContextValue {
  uiScale: UiScale;
  setUiScale: (scale: UiScale) => void;
  effectsMode: EffectsMode;
  setEffectsMode: (mode: EffectsMode) => void;
}

const UISettingsContext = createContext<UISettingsContextValue | undefined>(
  undefined,
);

const UI_SETTINGS_STORAGE_KEY = 'embervale_ui_settings';

function getInitialScale(): UiScale {
  if (typeof window === 'undefined') {
    return 'standard';
  }

  try {
    const stored = window.localStorage.getItem(UI_SETTINGS_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed && typeof parsed.uiScale === 'string') {
        return parsed.uiScale as UiScale;
      }
    }
  } catch {
    // Ignore storage errors and fall back to a sensible default
  }

  // Default scales based on viewport width:
  // - Phones: dedicated mobile layout
  // - Small laptops / tablets: compact but still close to desktop
  // - Larger screens: standard
  if (window.innerWidth < 640) {
    return 'mobile';
  }
  if (window.innerWidth < 1024) {
    return 'compact';
  }
  return 'standard';
}

function getInitialEffectsMode(): EffectsMode {
  if (typeof window === 'undefined') {
    return 'full';
  }

  try {
    const stored = window.localStorage.getItem(UI_SETTINGS_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed && typeof parsed.effectsMode === 'string') {
        return parsed.effectsMode as EffectsMode;
      }
    }
  } catch {
    // Ignore storage errors and fall back to full effects
  }

  return 'full';
}

export function UISettingsProvider({ children }: { children: React.ReactNode }) {
  const [uiScale, setUiScale] = useState<UiScale>(getInitialScale);
  const [effectsMode, setEffectsMode] = useState<EffectsMode>(getInitialEffectsMode);

  // Persist settings locally
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        UI_SETTINGS_STORAGE_KEY,
        JSON.stringify({ uiScale, effectsMode }),
      );
    } catch {
      // Ignore storage errors
    }
  }, [uiScale, effectsMode]);

  // Expose the current scale via a data attribute so global styles can react
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.dataset.uiScale = uiScale;
  }, [uiScale]);

  // Expose the current effects mode via a data attribute for reduced-effects styling
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (effectsMode === 'reduced') {
      document.documentElement.dataset.effects = 'reduced';
    } else {
      delete document.documentElement.dataset.effects;
    }
  }, [effectsMode]);

  return (
    <UISettingsContext.Provider value={{ uiScale, setUiScale, effectsMode, setEffectsMode }}>
      {children}
    </UISettingsContext.Provider>
  );
}

export function useUISettings() {
  const ctx = useContext(UISettingsContext);
  if (!ctx) {
    throw new Error('useUISettings must be used within a UISettingsProvider');
  }
  return ctx;
}