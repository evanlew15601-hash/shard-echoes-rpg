import React from 'react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

/**
 * SceneLayout — shared structural shell for RPG scenes.
 *
 * Standardizes:
 *   - Parallax background image + atmospheric overlays
 *   - Cinematic vignette + letterbox
 *   - XL+ fixed sidebar slot (hidden on <xl screens)
 *   - Centered scene Card with responsive padding & typography
 *   - Mobile-only status strip slot (auto-hidden on xl)
 *
 * Usage:
 *   <SceneLayout
 *     backgroundImage={sceneBg}
 *     title="The Woundroot Fortress"
 *     subtitle='"Containment clauses carved into stone"'
 *     sidebar={<MyStatusPanel />}      // shown only on xl+
 *     mobileStatus={<StatusStrip />}   // shown only below xl
 *   >
 *     <SceneCardGrid>
 *       {skills.map(s => <SceneCardButton ... />)}
 *     </SceneCardGrid>
 *   </SceneLayout>
 */
export interface SceneLayoutProps {
  backgroundImage: string;
  title: string;
  subtitle?: string;
  /** Tailwind classes appended to the scene heading (e.g. `text-destructive-foreground`). */
  titleClassName?: string;
  /** Divider gradient under the title. Defaults to `bg-gradient-mystical`. */
  dividerClassName?: string;
  /** Tone for the Card border. Defaults to none. */
  cardClassName?: string;
  /** Rendered into the fixed top-left sidebar on xl+ screens only. */
  sidebar?: React.ReactNode;
  /** Rendered inside the scene card, hidden on xl+ (sidebar takes over). */
  mobileStatus?: React.ReactNode;
  /** Optional secondary background filter layer. */
  backgroundFilter?: string;
  /** Optional overlay gradient. Defaults to a subtle vertical fade. */
  overlayGradient?: string;
  /** Extra atmospheric children rendered before the vignette (mist, orbs, etc.). */
  atmosphericExtras?: React.ReactNode;
  children?: React.ReactNode;
}

export function SceneLayout({
  backgroundImage,
  title,
  subtitle,
  titleClassName,
  dividerClassName = 'bg-gradient-mystical',
  cardClassName,
  sidebar,
  mobileStatus,
  backgroundFilter = 'blur(2px) contrast(1.2) saturate(1.1)',
  overlayGradient = 'bg-gradient-to-b from-primary/10 via-background/25 to-background/90',
  atmosphericExtras,
  children,
}: SceneLayoutProps) {
  return (
    <div className="game-screen atmospheric-background floating-particles">
      {/* Parallax background */}
      <div className="game-background">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-55 parallax-layer-1 pixel-perfect"
          style={{ backgroundImage: `url(${backgroundImage})` }}
        />
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 parallax-layer-2"
          style={{ backgroundImage: `url(${backgroundImage})`, filter: backgroundFilter }}
        />
        <div className={cn('absolute inset-0', overlayGradient)} />
      </div>

      {atmosphericExtras}

      {/* Cinematic framing */}
      <div className="game-vignette" />
      <div className="game-letterbox" />

      {/* XL+ sidebar slot */}
      {sidebar && (
        <div className="hidden xl:block fixed top-24 left-4 z-30">
          {sidebar}
        </div>
      )}

      {/* Scene card */}
      <div className="game-content pt-20 pb-32 px-3 sm:px-6">
        <div className="fantasy-border">
          <Card className={cn('card-scene max-w-4xl mx-auto', cardClassName)}>
            <div className="p-4 sm:p-8 space-y-4 sm:space-y-6">
              <div className="text-center space-y-3">
                <h1
                  className={cn(
                    'heading-scene cinematic-text text-primary text-2xl sm:text-4xl',
                    titleClassName,
                  )}
                >
                  {title}
                </h1>
                <div
                  className={cn(
                    'w-32 sm:w-40 h-1 mx-auto rounded-full',
                    dividerClassName,
                  )}
                />
                {subtitle && (
                  <p className="text-xs sm:text-sm font-fantasy text-primary/80 italic">
                    {subtitle}
                  </p>
                )}
              </div>

              {children}

              {mobileStatus && <div className="xl:hidden">{mobileStatus}</div>}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

/**
 * SceneSidebarCard — preset Card styling for the SceneLayout sidebar slot.
 */
export function SceneSidebarCard({
  title,
  children,
  className,
  width = 260,
}: {
  title?: string;
  children: React.ReactNode;
  className?: string;
  width?: number;
}) {
  return (
    <Card
      className={cn(
        'bg-card/90 backdrop-blur-sm border-primary/20 p-4',
        className,
      )}
      style={{ width }}
    >
      {title && <h3 className="heading-ui mb-3">{title}</h3>}
      {children}
    </Card>
  );
}

/**
 * SceneCardGrid — responsive 2/3-column grid for selectable scene options.
 */
export function SceneCardGrid({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('grid grid-cols-2 lg:grid-cols-3 gap-3', className)}>
      {children}
    </div>
  );
}

/**
 * SceneCardButton — single-click selectable card matching the standard pattern.
 */
export const SceneCardButton = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ className, children, ...props }, ref) => (
  <button
    ref={ref}
    type="button"
    className={cn(
      'text-left p-3 rounded-lg bg-card/60 border border-border/30',
      'hover:border-primary/60 hover:bg-card/80 transition-colors',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60',
      'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-border/30 disabled:hover:bg-card/60',
      className,
    )}
    {...props}
  >
    {children}
  </button>
));
SceneCardButton.displayName = 'SceneCardButton';
