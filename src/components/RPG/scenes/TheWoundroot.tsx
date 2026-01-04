import React from 'react';
import { useGame } from '../GameProvider';
import { EmbervaleYamlScene } from '../EmbervaleYamlScene';
import { Card } from '@/components/ui/card';
import sceneHollowroot from '@/assets/scene-hollowroot.jpg';

export function TheWoundroot() {
  const { state } = useGame();

  return (
    <div className="game-screen atmospheric-background">
      {/* Enhanced Mystical Background with Distortion Effects */}
      <div className="game-background">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-60 parallax-layer-1 pixel-perfect"
          style={{ backgroundImage: `url(${sceneHollowroot})` }}
        />
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 parallax-layer-2"
          style={{
            backgroundImage: `url(${sceneHollowroot})`,
            filter: 'blur(2px) hue-rotate(45deg) saturate(1.3) contrast(1.2)',
          }}
        />

        {/* Reality Distortion Effects */}
        <div className="absolute inset-0 bg-gradient-to-br from-destructive/10 via-transparent to-primary/15 animate-glow-pulse" />
        <div className="absolute inset-0 bg-gradient-radial from-transparent via-destructive/5 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-destructive/20 via-background/10 to-background/90" />
      </div>

      {/* Atmospheric Overlays */}
      <div className="mystical-mist opacity-70" />

      {/* Floating Particles and Distortion Orbs */}
      <div className="floating-particles opacity-60" />
      <div className="absolute top-1/4 left-1/3 w-8 h-8 bg-destructive/30 rounded-full blur-md animate-float-orb" />
      <div
        className="absolute top-2/3 right-1/4 w-6 h-6 bg-primary/40 rounded-full blur-sm"
        style={{ animation: 'float 50s ease-in-out infinite', animationDelay: '3s' }}
      />
      <div
        className="absolute top-1/2 left-1/5 w-4 h-4 bg-destructive/50 rounded-full blur-lg animate-ping"
        style={{ animationDelay: '1.5s' }}
      />

      {/* Cinematic framing */}
      <div className="game-vignette" />
      <div className="game-letterbox" />

      {/* Enhanced Scene Description */}
      <div className="game-content pt-24 pb-32">
        <div className="fantasy-border hover-mystical">
          <Card className="card-scene max-w-4xl mx-auto border-destructive/40">
            <div className="p-8 space-y-6">
              <div className="text-center space-y-4">
                <h1 className="heading-scene cinematic-text text-destructive-foreground">
                  The Woundroot Fortress
                </h1>
                <div className="w-56 h-1 bg-gradient-to-r from-destructive via-primary to-destructive mx-auto rounded-full" />
                <p className="text-sm font-fantasy text-destructive/80 italic">
                  "Ancient walls that guard forbidden sorrows"
                </p>
              </div>

              <div className="prose prose-invert max-w-none space-y-4">
                <p className="body-dialogue text-muted-foreground">
                  This <span className="text-destructive font-semibold">fortress of sorrows</span>{' '}
                  was built by ancient masons to contain something that should never be released.
                  The <span className="text-primary-glow font-semibold">magical barriers</span> have
                  stood for centuries, yet they recognize you as worthy of passage. The villagers
                  speak of it only in whispers.
                </p>
                <p className="body-dialogue text-accent/80 italic">
                  Whatever lies within these walls, it has been waiting for someone like you...
                </p>
              </div>

              {/* Companion Status */}
              {state.activeCompanions.includes('kael') && (
                <div className="pt-4 border-t border-border/30">
                  <div className="flex items-center justify-center space-x-3">
                    <div className="w-6 h-6 bg-accent rounded-full flex items-center justify-center">
                      <span className="text-xs font-bold">K</span>
                    </div>
                    <span className="text-sm font-fantasy text-accent">
                      Kael accompanies you (Loyalty: {state.companionKaelLoyalty})
                    </span>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* YAML-driven narrative */}
      <EmbervaleYamlScene sceneId="the-woundroot" />
    </div>
  );
}