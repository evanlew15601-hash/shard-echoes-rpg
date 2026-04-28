import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import { useUISettings } from './UISettingsContext';

interface DisplaySettingsDialogProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Centralised display/settings panel used from both the main menu
 * and the in-game HUD. This keeps behaviour consistent everywhere.
 */
export function DisplaySettingsDialog({ open, onClose }: DisplaySettingsDialogProps) {
  const { uiScale, setUiScale, effectsMode, setEffectsMode } = useUISettings();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-background/95 backdrop-blur-sm flex items-center justify-center pointer-events-auto">
      <Card className="w-full max-w-md bg-card/95 border-primary/30 shadow-deep">
        <div className="p-4 md:p-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg md:text-xl font-decorative font-bold">
                Display Settings
              </h2>
              <p className="text-xs md:text-sm text-muted-foreground">
                Adjust the interface scale so it fits comfortably on your screen.
              </p>
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={onClose}
              className="flex-shrink-0"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          {/* UI Scale */}
          <div className="space-y-3">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              UI Scale
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant={uiScale === 'mobile' ? 'dialogue' : 'outline'}
                size="sm"
                onClick={() => setUiScale('mobile')}
              >
                Mobile / Phone
              </Button>
              <Button
                type="button"
                variant={uiScale === 'compact' ? 'dialogue' : 'outline'}
                size="sm"
                onClick={() => setUiScale('compact')}
              >
                Compact (Chromebook / Small Laptop)
              </Button>
              <Button
                type="button"
                variant={uiScale === 'standard' ? 'dialogue' : 'outline'}
                size="sm"
                onClick={() => setUiScale('standard')}
              >
                Standard (Desktop / Large Laptop)
              </Button>
              <Button
                type="button"
                variant={uiScale === 'large' ? 'dialogue' : 'outline'}
                size="sm"
                onClick={() => setUiScale('large')}
              >
                Large (TV / Accessibility)
              </Button>
            </div>
            <p className="text-[11px] text-muted-foreground">
              On smaller displays like Chromebooks or low‑resolution laptops, the{' '}
              <span className="font-semibold">Compact</span> setting reduces text size,
              spacing, and cinematic bars so HUD and dialogue stay fully visible. On phones,
              the <span className="font-semibold">Mobile</span> option further trims the
              cinematic bars and dialogue padding so more of the scene fits on screen.
            </p>
          </div>

          {/* Visual Effects */}
          <div className="space-y-3">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Visual Effects
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant={effectsMode === 'full' ? 'dialogue' : 'outline'}
                size="sm"
                onClick={() => setEffectsMode('full')}
              >
                Full
              </Button>
              <Button
                type="button"
                variant={effectsMode === 'reduced' ? 'dialogue' : 'outline'}
                size="sm"
                onClick={() => setEffectsMode('reduced')}
              >
                Reduced (Fewer Glows / Motion)
              </Button>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Reduced mode keeps layouts and readability the same but turns down heavy
              particle effects, glows, and motion for a calmer, lighter presentation.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}