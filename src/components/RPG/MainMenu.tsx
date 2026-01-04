import React from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useGame } from './GameProvider';
import heroImage from '@/assets/embervale-hero.jpg';

export function MainMenu() {
  const { dispatch } = useGame();
  const [hasSave, setHasSave] = React.useState(false);

  const startNewGame = () => {
    dispatch({ type: 'START_GAME' });
  };

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const existing = window.localStorage.getItem('embervale_save');
      setHasSave(!!existing);
    } catch {
      // If storage is unavailable (e.g. Safari private mode or sandboxed iframe),
      // just treat it as though there is no save file rather than crashing render.
      setHasSave(false);
    }
  }, []);

  const continueGame = () => {
    if (!hasSave) return;
    if (typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem('embervale_save');
      if (!raw) return;
      const parsed = JSON.parse(raw);
      // Stash the saved state for GameWithSave to pick up on next render
      window.localStorage.setItem('embervale_pending_load', JSON.stringify(parsed));
      // Trigger the game to move out of the menu; GameWithSave will then load the pending state
      dispatch({ type: 'LOAD_GAME', state: parsed });
    } catch {
      // Ignore malformed saves or storage errors
    }
  };

  return (
    <div className="min-h-screen atmospheric-background floating-particles mystical-orbs relative overflow-hidden">
      {/* Dynamic Hero Background with Parallax */}
      <div className="absolute inset-0">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-50 parallax-layer-1 pixel-perfect"
          style={{ backgroundImage: `url(${heroImage})` }}
        />
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-30 parallax-layer-2"
          style={{ 
            backgroundImage: `url(${heroImage})`,
            filter: 'blur(1px) contrast(1.2)'
          }}
        />
      </div>
      
      {/* Atmospheric Overlays */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/10 to-background/90" />
      <div className="mystical-mist" />
      <div className="ember-sparks" />
      
      {/* Main Menu Content */}
      <div className="relative z-10 flex min-h-screen items-center justify-center p-4">
        <div className="fantasy-border hover-mystical">
          <Card className="w-full max-w-lg bg-card/95 backdrop-blur-lg border-2 border-primary/30 shadow-deep mystical-glow">
            <div className="p-10 text-center space-y-10">
              {/* Cinematic Title */}
              <div className="space-y-6">
                <h1 className="text-6xl font-decorative font-black cinematic-text animate-mystical-pulse">
                  EMBERVALE
                </h1>
                <div className="relative">
                  <p className="text-2xl font-ancient glow-text">
                    Echoes of the Shard
                  </p>
                  <div className="absolute -inset-4 bg-gradient-mystical opacity-20 blur-2xl rounded-full" />
                </div>
                <div className="flex justify-center">
                  <div className="w-32 h-1 bg-gradient-mystical rounded-full animate-glow-pulse" />
                </div>
              </div>

              {/* Enhanced Menu Options */}
              <div className="space-y-6">
                <Button 
                  variant="mystical" 
                  size="lg"
                  className="w-full text-xl font-fantasy font-bold py-4 hover-mystical fantasy-border"
                  onClick={startNewGame}
                >
                  <span className="relative z-10">Begin Your Journey</span>
                </Button>
                
                <Button 
                  variant="outline" 
                  size="lg"
                  className="w-full text-lg font-fantasy border-accent/40 hover:border-accent/70 hover-ember py-3"
                  onClick={continueGame}
                  disabled={!hasSave}
                >
                  {hasSave ? 'Continue' : 'Continue (No Save)'}
                </Button>
                
                <Button 
                  variant="ghost" 
                  size="lg"
                  className="w-full text-muted-foreground font-fantasy hover:text-accent py-3"
                  disabled
                >
                  Archives & Lore
                </Button>
              </div>

              {/* Enhanced Lore Section */}
              <div className="pt-8 border-t border-border/40 space-y-4">
                <div className="relative">
                  <p className="text-sm font-prose text-muted-foreground leading-relaxed italic max-w-md mx-auto">
                    "In the wake of the Sundering, ancient shards scattered across the realm, 
                    their echoes calling to those brave enough to seek forbidden truths..."
                  </p>
                  <div className="absolute -inset-2 bg-primary/5 rounded-lg -z-10" />
                </div>
                
                {/* Atmospheric Status Indicators */}
                <div className="flex justify-center space-x-6 text-xs font-fantasy">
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
      </div>
      
      {/* Enhanced Footer with Version and Atmosphere */}
      <div className="absolute bottom-6 left-6 space-y-2">
        <div className="text-xs font-fantasy text-muted-foreground/80 bg-card/60 backdrop-blur-sm px-3 py-2 rounded-lg border border-border/30">
          v1.0 - A Cinematic RPG Experience
        </div>
        <div className="text-xs font-prose text-muted-foreground/60 italic">
          "Where every choice echoes through eternity..."
        </div>
      </div>
      
      {/* Floating Orbs for Atmosphere */}
      <div className="absolute top-1/4 left-1/4 w-4 h-4 bg-primary/60 rounded-full blur-sm animate-float-orb" />
      <div className="absolute top-3/4 right-1/3 w-3 h-3 bg-accent/50 rounded-full blur-sm animate-float-orb" style={{ animationDelay: '5s' }} />
      <div className="absolute top-1/2 right-1/4 w-2 h-2 bg-secondary/70 rounded-full blur-sm animate-float-orb" style={{ animationDelay: '10s' }} />
    </div>
  );
}