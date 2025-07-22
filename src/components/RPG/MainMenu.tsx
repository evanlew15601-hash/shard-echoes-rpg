import React from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useGame } from './GameProvider';
import heroImage from '@/assets/embervale-hero.jpg';

export function MainMenu() {
  const { dispatch } = useGame();

  const startNewGame = () => {
    dispatch({ type: 'START_GAME' });
  };

  return (
    <div className="min-h-screen atmospheric-background floating-particles relative overflow-hidden">
      {/* Hero Background */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-40 parallax-bg"
        style={{ backgroundImage: `url(${heroImage})` }}
      />
      
      {/* Mystical Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/20 to-background/80" />
      
      {/* Main Menu Content */}
      <div className="relative z-10 flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md bg-card/90 backdrop-blur-sm border-2 border-primary/20 shadow-deep">
          <div className="p-8 text-center space-y-8">
            {/* Title */}
            <div className="space-y-4">
              <h1 className="text-4xl font-bold bg-gradient-mystical bg-clip-text text-transparent animate-glow-pulse">
                EMBERVALE
              </h1>
              <p className="text-lg text-accent font-medium">
                Echoes of the Shard
              </p>
              <div className="w-24 h-0.5 bg-gradient-mystical mx-auto opacity-60" />
            </div>

            {/* Menu Options */}
            <div className="space-y-4">
              <Button 
                variant="mystical" 
                size="lg"
                className="w-full text-lg font-bold"
                onClick={startNewGame}
              >
                Begin Your Journey
              </Button>
              
              <Button 
                variant="outline" 
                size="lg"
                className="w-full border-accent/30 hover:border-accent/50"
                disabled
              >
                Continue (Coming Soon)
              </Button>
              
              <Button 
                variant="ghost" 
                size="lg"
                className="w-full text-muted-foreground"
                disabled
              >
                Settings
              </Button>
            </div>

            {/* Lore Snippet */}
            <div className="pt-6 border-t border-border/30">
              <p className="text-sm text-muted-foreground leading-relaxed italic">
                "In the wake of the Sundering, ancient shards scattered across the realm, 
                their echoes calling to those brave enough to seek forbidden truths..."
              </p>
            </div>
          </div>
        </Card>
      </div>
      
      {/* Animated Elements */}
      <div className="absolute bottom-4 left-4 text-xs text-muted-foreground/60">
        v1.0 - A Narrative RPG Experience
      </div>
    </div>
  );
}