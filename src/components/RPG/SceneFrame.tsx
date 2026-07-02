import React from 'react';
import type { SceneConfig } from '@/engine/narrative/scenes';
import { Card } from '@/components/ui/card';
import { SceneShell, type SceneAtmosphere } from './scenes/SceneShell';

interface SceneFrameProps {
  config: SceneConfig;
  children?: React.ReactNode;
  showIntro?: boolean;
}

export function SceneFrame({ config, children, showIntro = true }: SceneFrameProps) {
  const atmosphere: SceneAtmosphere =
    (config.atmosphereType as SceneAtmosphere | undefined) ?? 'default';

  return (
    <SceneShell backgroundImage={config.backgroundImage} atmosphere={atmosphere}>
      {showIntro && (
        <div className="game-content pt-20 sm:pt-24 pb-4 px-3 sm:px-6">
          <Card className="card-scene max-w-3xl mx-auto">
            <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
              <div className="text-center space-y-2 sm:space-y-3">
                <h1 className="heading-scene cinematic-text text-2xl sm:text-4xl">{config.title}</h1>
                <div className="w-28 sm:w-40 h-1 bg-gradient-mystical mx-auto rounded-full" />
              </div>

              <div className="prose prose-invert max-w-none space-y-3 sm:space-y-4">
                <p className="body-dialogue text-muted-foreground">{config.description}</p>
                <p className="body-dialogue text-accent/80 italic">{config.lore}</p>
              </div>

              <div className="flex flex-row flex-wrap justify-center gap-x-4 gap-y-2 sm:gap-x-8 pt-3 border-t border-border/30">
                {config.statusIndicators.map((indicator, index) => (
                  <div
                    key={index}
                    className="flex items-center space-x-2 text-[11px] sm:text-sm font-fantasy"
                  >
                    <div
                      className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full ${indicator.color} ${indicator.animation}`}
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
      )}

      {children}
    </SceneShell>
  );
}
