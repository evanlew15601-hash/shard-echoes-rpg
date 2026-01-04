import React from 'react';
import { Card } from '@/components/ui/card';
import sceneTutorial from '@/assets/embervale-hero.jpg';
import { EmbervaleYamlScene } from '../EmbervaleYamlScene';

export function NorthGate() {
  return (
    <div className="game-screen atmospheric-background floating-particles">
      {/* North Gate Background */}
      <div className="game-background">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-60 parallax-layer-1 pixel-perfect"
          style={{ backgroundImage: `url(${sceneTutorial})` }}
        />
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 parallax-layer-2"
          style={{
            backgroundImage: `url(${sceneTutorial})`,
            filter: 'blur(2px) contrast(1.25) saturate(1.1)',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-primary/15 via-background/25 to-background/90" />
      </div>

      {/* Cinematic framing */}
      <div className="game-vignette" />
      <div className="game-letterbox" />

      {/* Header Card */}
      <div className="game-content pt-24 pb-32">
        <div className="fantasy-border hover-mystical">
          <Card className="card-scene max-w-3xl mx-auto">
            <div className="p-8 space-y-4 text-center">
              <h1 className="heading-scene cinematic-text">
                Royal Road North
              </h1>
              <div className="w-48 h-1 bg-gradient-mystical mx-auto rounded-full" />
              <p className="text-sm font-fantasy text-accent/80 italic">
                “The path to the wider world begins at these gates.”
              </p>
            </div>
          </Card>
        </div>
      </div>

      {/* YAML-driven dialogue and choices */}
      <EmbervaleYamlScene sceneId="north-gate" />
    </div>
  );
}