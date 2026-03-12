import React from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useGame } from './GameProvider';
import heroImage from '@/assets/embervale-hero.jpg';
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
    <div className="game-screen atmospheric-background floating-particles">
      <DisplaySettingsDialog open={showSettings} onClose={() => setShowSettings(false)} />
      <ArchivesLoreDialog open={showArchives} onOpenChange={setShowArchives} />

      {/* Dynamic Hero Background with Parallax */}
      <div className="game-background">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-55 parallax-layer-1 pixel-perfect"
          style={{ backgroundImage: `url(${heroImage})` }}
        />
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-30 parallax-layer-2"
          style={{
            backgroundImage: `url(${heroImage})`,
            filter: 'blur(1px) contrast(1.15)'
          }}
        />
        {/* Atmospheric Overlays */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/20 to-background/95" />
        <div className="mystical-mist" />
        <div className="ember-sparks" />
      </div>

      {/* Cinematic framing */}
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
        <Card className="menu-panel w-full max-w-xl hover-mystical">
          <div className="p-8 md:p-10 text-center space-y-8 md:space-y-10">
            {/* Cinematic Title */}
            <div className="space-y-4 md:space-y-6">
              <h1 className="heading-hero cinematic-text animate-cinematic-pulse">
                EMBERVALE
              </h1>
              <div className="relative">
                <p className="heading-scene font-ancient glow-text">
                  Echoes of the Shard
                </p>
                <div className="absolute -inset-4 bg-gradient-mystical opacity-20 blur-2xl rounded-full" />
              </div>
              <div className="flex justify-center">
                <div className="w-32 h-1 bg-gradient-mystical rounded-full" />
              </div>
            </div>

            {/* Enhanced Menu Options */}
            <div className="space-y-4 md:space-y-6">
              <Button
                variant="mystical"
                size="lg"
                className="button-primary-3d w-full text-lg md:text-xl font-fantasy font-bold py-3 md:py-4 hover-mystical"
                onClick={startNewGame}
              >
                <span className="relative z-10">Begin Your Journey</span>
              </Button>

              <Button
                variant="outline"
                size="lg"
                className="w-full text-base md:text-lg font-fantasy border-accent/40 hover:border-accent/70 hover-ember py-2.5 md:py-3"
                onClick={continueGame}
                disabled={!hasSave}
              >
                {hasSave ? 'Continue' : 'Continue (No Save)'}
              </Button>

              <Button
                variant="ghost"
                size="lg"
                className="w-full text-sm md:text-base text-muted-foreground font-fantasy hover:text-accent py-2.5 md:py-3"
                type="button"
                onClick={() => setShowArchives(true)}
              >
                Archives &amp; Lore
              </Button>
            </div>

              {/* Enhanced Lore Section */}
              <div className="pt-6 md:pt-8 border-t border-border/40 space-y-4">
                <div className="relative">
                  <p className="body-dialogue text-muted-foreground italic max-w-md mx-auto">
                    "In the wake of the Sundering, ancient shards scattered across the realm,
                    their echoes calling to those brave enough to seek forbidden truths..."
                  </p>
                  <div className="absolute -inset-2 bg-primary/5 rounded-lg -z-10" />
                </div>

                {/* Atmospheric Status Indicators */}
                <div className="flex flex-col sm:flex-row justify-center sm:space-x-6 space-y-2 sm:space-y-0 text-xs font-fantasy">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-primary rounded-full animate-glow-pulse" />
                    <span className="text-primary-glow">Mystical Energies: Active</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-secondary rounded-full animate-ember-flicker" />
                    <span className="text-secondary">Realm Status: Sundered</span>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Enhanced Footer with Version and Atmosphere */}
      <div className="absolute bottom-6 left-6 space-y-2 z-30">
        <div className="text-xs font-fantasy text-muted-foreground/80 bg-card/60 backdrop-blur-sm px-3 py-2 rounded-lg border border-border/30">
          v1.0 - A Cinematic RPG Experience
        </div>
        <div className="text-xs font-prose text-muted-foreground/60 italic">
          "Where every choice echoes through eternity..."
        </div>
      </div>

      {/* Floating Orbs for Atmosphere */}
      <div className="absolute top-1/4 left-1/4 w-4 h-4 bg-primary/60 rounded-full blur-sm animate-float-orb" />
      <div
        className="absolute top-3/4 right-1/3 w-3 h-3 bg-accent/50 rounded-full blur-sm animate-float-orb"
        style={{ animationDelay: '5s' }}
      />
      <div
        className="absolute top-1/2 right-1/4 w-2 h-2 bg-secondary/70 rounded-full blur-sm animate-float-orb"
        style={{ animationDelay: '10s' }}
      />
    </div>
  );
}