import React, { createContext, useContext, useEffect, useState } from 'react';

type UiScale = 'compact' | 'standard' | 'large';

interface UISettingsContextValue {
  uiScale: UiScale;
  setUiScale: (scale: UiScale) => void;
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

  // Default to a more compact UI on small screens so the layout feels less cluttered
  return window.innerWidth < 768 ? 'compact' : 'standard';
}

export function UISettingsProvider({ children }: { children: React.ReactNode }) {
  const [uiScale, setUiScale] = useState<UiScale>(getInitialScale);

  // Persist settings locally
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        UI_SETTINGS_STORAGE_KEY,
        JSON.stringify({ uiScale }),
      );
    } catch {
      // Ignore storage errors
    }
  }, [uiScale]);

  // Expose the current scale via a data attribute so global styles can react
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.dataset.uiScale = uiScale;
  }, [uiScale]);

  return (
    <UISettingsContext.Provider value={{ uiScale, setUiScale }}>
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