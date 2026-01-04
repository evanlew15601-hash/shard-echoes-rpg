import React from 'react';
import { EmbervaleYamlScene } from '../EmbervaleYamlScene';
import sceneTutorial from '@/assets/embervale-hero.jpg';

export function TutorialEnding() {
  return (
    <div className="game-screen atmospheric-background floating-particles">
      {/* Cinematic farewell background */}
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

      <EmbervaleYamlScene sceneId="tutorial-ending" />
    </div>
  );
}