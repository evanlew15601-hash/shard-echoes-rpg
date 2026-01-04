import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

/**
 * Catches unexpected render errors anywhere in the RPG game tree and shows
 * a safe fallback screen instead of leaving the player on a blank/black view.
 *
 * This does not hide errors silently: they are still logged to the console,
 * but the player always sees a way to recover.
 */
interface GameErrorBoundaryProps {
  children: React.ReactNode;
}

interface GameErrorBoundaryState {
  hasError: boolean;
}

export class GameErrorBoundary extends React.Component<
  GameErrorBoundaryProps,
  GameErrorBoundaryState
> {
  constructor(props: GameErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): GameErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo) {
    // Surface details to the developer while keeping the player on a stable screen.
    // eslint-disable-next-line no-console
    console.error('GameErrorBoundary caught an error', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 z-50 bg-background flex items-center justify-center">
          <div className="game-content">
            <Card className="card-scene max-w-lg mx-auto p-6 space-y-4 text-center border-destructive/40">
              <h2 className="heading-scene text-destructive">
                Something went wrong
              </h2>
              <p className="body-dialogue text-muted-foreground">
                The game hit an unexpected error. You can reload the game to
                return to the main menu and continue playing.
              </p>
              <div className="flex justify-center gap-4 pt-2">
                <Button
                  variant="default"
                  onClick={() => {
                    window.location.reload();
                  }}
                >
                  Reload Game
                </Button>
              </div>
            </Card>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}