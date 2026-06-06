import React from 'react';
import type { SceneConfig } from '@/engine/narrative/scenes';
import { Card } from '@/components/ui/card';

interface SceneFrameProps {
  config: SceneConfig;
  children?: React.ReactNode;
  showIntro?: boolean;
}

export function SceneFrame({ config, children, showIntro = true }: SceneFrameProps) {
  const atmosphereClasses = getAtmosphereClasses(config.atmosphereType);

  return (
    <div className={`game-screen ${atmosphereClasses.background}`}>
      {/* Dynamic Scene Background */}
      <div className="game-background">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-60 parallax-layer-1 pixel-perfect"
          style={{ backgroundImage: `url(${config.backgroundImage})` }}
        />
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 parallax-layer-2"
          style={{
            backgroundImage: `url(${config.backgroundImage})`,
            filter: 'blur(2px) contrast(1.3) saturate(1.2)',
          }}
        />
        {/* Atmospheric Overlays */}
        <div className={`absolute inset-0 ${atmosphereClasses.overlay}`} />
        {atmosphereClasses.effects && <div className={atmosphereClasses.effects} />}
      </div>

      {/* Cinematic framing */}
      <div className="game-vignette" />
      <div className="game-letterbox" />

      {showIntro && (
        <div className="game-content pt-24 pb-32 px-4">
          <div className="fantasy-border hover-mystical">
            <Card className="card-scene max-w-3xl mx-auto">
              <div className="p-6 md:p-8 space-y-6">
                <div className="text-center space-y-4">
                  <h1 className="heading-scene cinematic-text animate-cinematic-pulse">{config.title}</h1>
                  <div className="w-40 h-1 bg-gradient-mystical mx-auto rounded-full animate-glow-pulse" />
                </div>

                <div className="prose prose-invert max-w-none space-y-4">
                  <p className="body-dialogue text-muted-foreground">{config.description}</p>
                  <p className="body-dialogue text-accent/80 italic">{config.lore}</p>
                </div>

                <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-x-8 gap-y-2 pt-4 border-t border-border/30">
                  {config.statusIndicators.map((indicator, index) => (
                    <div
                      key={index}
                      className="flex items-center space-x-2 text-sm font-fantasy"
                    >
                      <div
                        className={`w-3 h-3 rounded-full ${indicator.color} ${indicator.animation}`}
                      />
                      <span className={`${indicator.color.replace('bg-', 'text-')}/80`}>
                        {indicator.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}
                  {config.statusIndicators.map((indicator, index) => (
                    <div
                      key={index}
                      className="flex items-center space-x-2 text-sm font-fantasy"
                    >
                      <div
                        className={`w-3 h-3 rounded-full ${indicator.color} ${indicator.animation}`}
                      />
                      <span className={`${indicator.color.replace('bg-', 'text-')}/80`}>
                        {indicator.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {children}
    </div>
  );
}

// Atmosphere Configuration
function getAtmosphereClasses(type: SceneConfig['atmosphereType']) {
  switch (type) {
    case 'mystical':
      return {
        background: 'atmospheric-background floating-particles mystical-orbs',
        overlay: 'bg-gradient-to-b from-primary/15 via-background/20 to-background/90',
        effects: 'mystical-mist',
      };
    case 'dark':
      return {
        background: 'atmospheric-background floating-particles',
        overlay: 'bg-gradient-to-b from-destructive/20 via-background/30 to-background/90',
        effects: 'ember-sparks',
      };
    case 'ancient':
      return {
        background: 'atmospheric-background floating-particles mystical-orbs',
        overlay: 'bg-gradient-to-b from-accent/15 via-background/25 to-background/90',
        effects: 'mystical-mist',
      };
    case 'corrupted':
      return {
        background: 'atmospheric-background floating-particles',
        overlay: 'bg-gradient-to-b from-destructive/25 via-muted/20 to-background/85',
        effects: 'ember-sparks',
      };
    case 'peaceful':
      return {
        background: 'atmospheric-background floating-particles mystical-orbs',
        overlay: 'bg-gradient-to-b from-primary/10 via-background/15 to-background/85',
        effects: 'mystical-mist',
      };
    default:
      return {
        background: 'atmospheric-background floating-particles',
        overlay: 'bg-gradient-to-b from-background/20 via-background/40 to-background/90',
        effects: '',
      };
  }
}
