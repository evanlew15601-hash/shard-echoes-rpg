import React from 'react';
import { cn } from '@/lib/utils';
import { useGame } from '@/components/RPG/GameProvider';

/**
 * SceneShell — the single source of truth for a scene's outer visual chrome.
 *
 * Every gameplay scene (Ink-rendered via SceneFrame, YAML-rendered via
 * SceneBuilder, or React-rendered like ThornwallVillage) mounts inside a
 * SceneShell so backgrounds, vignette, letterbox, and layout flow are
 * guaranteed identical. Children flow inside `.game-screen`'s flex column —
 * dialogue-layer's `mt-auto` naturally sits at the bottom without overlap.
 *
 * Usage:
 *   <SceneShell backgroundImage={img} atmosphere="mystical">
 *     ...intro card...
 *     ...optional custom panels...
 *     <DialogueSystem ... />
 *   </SceneShell>
 */
export type SceneAtmosphere =
  | 'default'
  | 'mystical'
  | 'dark'
  | 'ancient'
  | 'corrupted'
  | 'peaceful';

export interface SceneShellProps {
  backgroundImage: string;
  atmosphere?: SceneAtmosphere;
  /** Optional atmospheric extras rendered before the vignette (mist, orbs). */
  atmosphericExtras?: React.ReactNode;
  /** Fixed XL+ sidebar (hidden below xl). */
  sidebar?: React.ReactNode;
  /** Override the default vertical gradient overlay. */
  overlayClassName?: string;
  className?: string;
  children?: React.ReactNode;
}

export function SceneShell({
  backgroundImage,
  atmosphere = 'default',
  atmosphericExtras,
  sidebar,
  overlayClassName,
  className,
  children,
}: SceneShellProps) {
  const atmo = getAtmosphere(atmosphere);
  const { state } = useGame();
  // Re-key on the active scene so every scene change replays the cinematic
  // fade-in, even when two scenes share the same background art.
  return (
    <div
      key={`${state.currentScene}::${backgroundImage}`}
      className={cn('game-screen animate-scene-in', atmo.background, className)}
    >


      <div className="game-background">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-60 parallax-layer-1 pixel-perfect"
          style={{ backgroundImage: `url(${backgroundImage})` }}
        />
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 parallax-layer-2"
          style={{
            backgroundImage: `url(${backgroundImage})`,
            filter: 'blur(2px) contrast(1.3) saturate(1.2)',
          }}
        />
        <div className={cn('absolute inset-0', overlayClassName ?? atmo.overlay)} />
        {atmo.effects && <div className={atmo.effects} />}
      </div>

      {atmosphericExtras}

      <div className="game-vignette" />
      <div className="game-letterbox" />

      {sidebar && (
        <div className="hidden xl:block fixed top-24 left-4 z-30 pointer-events-auto">
          {sidebar}
        </div>
      )}

      {children}
    </div>
  );
}

function getAtmosphere(type: SceneAtmosphere) {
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
