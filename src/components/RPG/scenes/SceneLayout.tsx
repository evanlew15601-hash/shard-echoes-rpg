import React from 'react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { SceneShell, type SceneAtmosphere } from './SceneShell';

/**
 * SceneLayout — shared structural shell for RPG scenes that don't render a
 * DialogueSystem (e.g. skill-training, status/hub screens).
 *
 * Wraps SceneShell (which owns the atmospheric chrome) and adds a centered
 * scene Card with a standard title / divider / subtitle header plus an
 * optional mobile status row. For dialogue-driven scenes use SceneFrame or
 * mount a DialogueSystem as a child of SceneShell directly.
 */
export interface SceneLayoutProps {
  backgroundImage: string;
  title: string;
  subtitle?: string;
  titleClassName?: string;
  dividerClassName?: string;
  cardClassName?: string;
  sidebar?: React.ReactNode;
  mobileStatus?: React.ReactNode;
  atmosphere?: SceneAtmosphere;
  overlayGradient?: string;
  atmosphericExtras?: React.ReactNode;
  footer?: React.ReactNode;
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
  atmosphere = 'peaceful',
  overlayGradient,
  atmosphericExtras,
  footer,
  children,
}: SceneLayoutProps) {
  return (
    <SceneShell
      backgroundImage={backgroundImage}
      atmosphere={atmosphere}
      overlayClassName={overlayGradient}
      atmosphericExtras={atmosphericExtras}
      sidebar={sidebar}
    >
      <div className="game-content pt-2 sm:pt-4 pb-2 px-3 sm:px-6">
        <div className="fantasy-border">
          <Card className={cn('card-scene max-w-4xl mx-auto', cardClassName)}>
            <div className="p-2.5 sm:p-6 space-y-2.5 sm:space-y-4">
              <div className="text-center space-y-1.5">
                <h1
                  className={cn(
                    'heading-scene cinematic-text text-primary text-lg sm:text-3xl',
                    titleClassName,
                  )}
                >
                  {title}
                </h1>
                <div
                  className={cn(
                    'w-20 sm:w-32 h-0.5 mx-auto rounded-full',
                    dividerClassName,
                  )}
                />
                {subtitle && (
                  <p className="text-[11px] sm:text-xs font-fantasy text-primary/80 italic">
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

      {footer}

    </SceneShell>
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
    <div className={cn('grid grid-cols-3 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3', className)}>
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
      'text-left p-2 sm:p-3 rounded-md sm:rounded-lg bg-card/60 border border-border/30',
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
