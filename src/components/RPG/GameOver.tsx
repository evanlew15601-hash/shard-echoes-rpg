import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skull, RotateCcw, Home, Loader2 } from 'lucide-react';
import { useGame } from './GameProvider';
import { LocalStorageSaveManager } from '@/save/localStorageSaveManager';

export function GameOver() {
  const { dispatch } = useGame();
  const [loadingAuto, setLoadingAuto] = React.useState(false);
  const [autoMissing, setAutoMissing] = React.useState(false);

  const reloadAutoSave = async () => {
    setLoadingAuto(true);
    setAutoMissing(false);

    const saveManager = new LocalStorageSaveManager();
    const save = await saveManager.loadSlot('auto');

    if (!save) {
      setAutoMissing(true);
      setLoadingAuto(false);
      return;
    }

    dispatch({ type: 'LOAD_GAME', state: save.state });
    setLoadingAuto(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-background">
      <div className="game-screen atmospheric-background floating-particles flex items-center justify-center">
        <div className="game-background">
          <div className="absolute inset-0 bg-gradient-to-b from-destructive/15 via-background/35 to-background/95" />
        </div>
        <div className="game-vignette" />
        <div className="game-letterbox" />

        <div className="game-content max-w-xl">
          <Card className="bg-card/95 border-destructive/30 shadow-deep">
            <div className="p-6 md:p-8 space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-destructive/15 border border-destructive/30 flex items-center justify-center">
                  <Skull className="w-5 h-5 text-destructive" />
                </div>
                <div>
                  <h2 className="font-decorative text-2xl text-foreground">You’ve Fallen</h2>
                  <p className="text-sm text-muted-foreground">
                    Your journey ends here—unless you have a record to return to.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <Button
                  type="button"
                  variant="mystical"
                  className="w-full justify-center"
                  onClick={reloadAutoSave}
                  disabled={loadingAuto}
                >
                  {loadingAuto ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Loading Auto Save…
                    </>
                  ) : (
                    <>
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Reload Auto Save
                    </>
                  )}
                </Button>

                {autoMissing && (
                  <div className="text-xs text-destructive/80">
                    No auto save found.
                  </div>
                )}

                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-center"
                  onClick={() => dispatch({ type: 'START_GAME' })}
                >
                  Start New Game
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-center"
                  onClick={() => dispatch({ type: 'SET_GAME_PHASE', phase: 'menu' })}
                >
                  <Home className="w-4 h-4 mr-2" />
                  Main Menu
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
