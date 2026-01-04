import React from 'react';
import { Card } from '@/components/ui/card';
import sceneAwakening from '@/assets/scene-awakening.jpg';
import { EmbervaleYamlScene } from '../EmbervaleYamlScene';

export function PrologueAwakening() {
  return (
    <div className="game-screen atmospheric-background floating-particles mystical-orbs">
      {/* Cinematic Scene Background */}
      <div className="game-background">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-60 parallax-layer-1 pixel-perfect"
          style={{ backgroundImage: `url(${sceneAwakening})` }}
        />
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 parallax-layer-2"
          style={{
            backgroundImage: `url(${sceneAwakening})`,
            filter: 'blur(2px) contrast(1.3) saturate(1.2)',
          }}
        />
        {/* Atmospheric Overlays */}
        <div className="absolute inset-0 bg-gradient-to-b from-destructive/15 via-background/25 to-background/95" />
        <div className="mystical-mist" />
        <div className="ember-sparks" />
      </div>

      {/* Cinematic framing */}
      <div className="game-vignette" />
      <div className="game-letterbox" />

      {/* Enhanced Scene Description */}
      <div className="game-content pt-24 pb-32 px-4">
        <div className="fantasy-border hover-mystical">
          <Card className="card-scene max-w-3xl mx-auto">
            <div className="p-6 md:p-8 space-y-6">
              <div className="text-center space-y-4">
                <h1 className="heading-scene cinematic-text animate-cinematic-pulse">
                  The Awakening
                </h1>
                <div className="w-40 h-1 bg-gradient-mystical mx-auto rounded-full animate-glow-pulse" />
              </div>

              <div className="prose prose-invert max-w-none space-y-4">
                <p className="body-dialogue text-muted-foreground">
                  The <span className="text-primary-glow font-semibold">Sundering Echo</span> has
                  passed, leaving Embervale forever changed. Ancient shards of power lie scattered
                  across the realm, their whispers calling to those who would claim their secrets.
                </p>
                <p className="body-dialogue text-accent/80 italic">
                  Your journey begins in the aftermath of transformation, where every choice will
                  echo through eternity...
                </p>
              </div>

              {/* Atmospheric Status Indicators */}
              <div className="flex flex-col sm:flex-row justify-center sm:space-x-8 space-y-2 sm:space-y-0 pt-4 border-t border-border/30">
                <div className="flex items-center space-x-2 text-sm font-fantasy">
                  <div className="w-3 h-3 bg-destructive rounded-full animate-ember-flicker" />
                  <span className="text-destructive/80">Realm: Sundered</span>
                </div>
                <div className="flex items-center space-x-2 text-sm font-fantasy">
                  <div className="w-3 h-3 bg-primary rounded-full animate-glow-pulse" />
                  <span className="text-primary/80">Shards: Active</span>
                </div>
                <div className="flex items-center space-x-2 text-sm font-fantasy">
                  <div className="w-3 h-3 bg-accent rounded-full animate-float-orb" />
                  <span className="text-accent/80">Destiny: Unwritten</span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* YAML-driven narrative */}
      <EmbervaleYamlScene sceneId="prologue-awakening" />
    </div>
  );
}