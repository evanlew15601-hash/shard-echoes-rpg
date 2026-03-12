import React from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useGame } from './GameProvider';

import { LocalStorageSaveManager } from '@/save/localStorageSaveManager';
import { DisplaySettingsDialog } from './DisplaySettingsDialog';
import { ArchivesLoreDialog } from './ArchivesLoreDialog';
import { Settings } from 'lucide-react';

export function MainMenu() {
  const { dispatch } = useGame();
  const [hasSave, setHasSave] = React.useState(false);
  const [showSettings, setShowSettings] = React.useState(false);
  const [showArchives, setShowArchives] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    const saveManager = new LocalStorageSaveManager();

    saveManager
      .loadSlot('auto')
      .then((save) => {
        if (!cancelled) {
          setHasSave(!!save);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setHasSave(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const startNewGame = () => {
    dispatch({ type: 'START_GAME' });
  };

  const continueGame = () => {
    if (!hasSave) return;
    const saveManager = new LocalStorageSaveManager();

    void saveManager
      .loadSlot('auto')
      .then((save) => {
        if (!save) return;
        dispatch({ type: 'LOAD_GAME', state: save.state });
      })
      .catch(() => {
        // Ignore load errors; button will remain enabled until the next refresh
      });
  };

  return (
    <div className="game-screen">
      <DisplaySettingsDialog open={showSettings} onClose={() => setShowSettings(false)} />
      <ArchivesLoreDialog open={showArchives} onOpenChange={setShowArchives} />

      {/* Modern CRPG background: minimal, readable, low-motion */}
      <div className="game-background">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background/80 to-background" />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, hsl(var(--primary) / 0.14), transparent 55%), radial-gradient(circle at 80% 30%, hsl(var(--secondary) / 0.10), transparent 55%), radial-gradient(circle at 50% 85%, hsl(var(--accent) / 0.08), transparent 55%)',
          }}
        />
      </div>

      <div className="game-vignette" />
      <div className="game-letterbox" />

      {/* Top-right settings shortcut so players can fix sizing before starting */}
      <div className="absolute top-6 right-6 z-30">
        <Button
          variant="outline"
          size="sm"
          className="bg-background/70 backdrop-blur-sm border-border/60"
          type="button"
          onClick={() => setShowSettings(true)}
        >
          <Settings className="w-4 h-4 mr-2" />
          Display
        </Button>
      </div>

      {/* Main Menu Content */}
      <div className="game-content flex-1 flex items-center justify-center py-10">
        <Card className="menu-panel w-full max-w-xl">
          <div className="p-8 md:p-10 text-center space-y-8 md:space-y-10">
            <div className="space-y-3 md:space-y-4">
              <h1 className="heading-hero text-foreground">
                EMBERVALE
              </h1>
              <p className="heading-scene text-foreground/90">
                Echoes of the Shard
              </p>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                Choice-driven narrative RPG with party tactics and consequence-forward questlines.
              </p>
            </div>

            <div className="space-y-3 md:space-y-4">
              <Button
                variant="default"
                size="lg"
                className="w-full text-base md:text-lg font-semibold py-3 md:py-3.5"
                onClick={startNewGame}
              >
                New Game
              </Button>

              <Button
                variant="outline"
                size="lg"
                className="w-full text-base md:text-lg py-3 md:py-3.5"
                onClick={continueGame}
                disabled={!hasSave}
              >
                {hasSave ? 'Continue' : 'Continue (No Save)'}
              </Button>

              <Button
                variant="ghost"
                size="lg"
                className="w-full text-sm md:text-base text-muted-foreground hover:text-foreground py-3 md:py-3.5"
                type="button"
                onClick={() => setShowArchives(true)}
              >
                Archives
              </Button>
            </div>

            <div className="pt-6 md:pt-8 border-t border-border/40 space-y-2 text-left">
              <p className="text-xs text-muted-foreground">
                Tip: Use <span className="text-foreground/80">Display</span> to adjust UI scale and reduced effects.
              </p>
              <p className="text-xs text-muted-foreground">
                Saves are stored locally in your browser.
              </p>
            </div>
          </div>
        </Card>
      </div>

      <div className="absolute bottom-6 left-6 z-30">
        <div className="text-xs text-muted-foreground/80 bg-card/60 backdrop-blur-sm px-3 py-2 rounded-lg border border-border/30">
          Pre-alpha build
        </div>
      </div>
    </div>
  );
}