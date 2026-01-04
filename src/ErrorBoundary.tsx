import React from 'react';

/**
 * Root error boundary for the game.
 *
 * If any React render throws (for example due to an incompatible old save),
 * we show a simple in-universe fallback instead of a blank screen and offer
 * a one-click reset back to a clean main menu.
 */
type Props = {
  children: React.ReactNode;
};

type State = {
  hasError: boolean;
  error?: Error | null;
};

export class RootErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // Log full details for debugging in environments where we can see the console.
    console.error('RootErrorBoundary caught an error', error, info);

    // Clear any pending load marker so we don't immediately crash again on reload.
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem('embervale_pending_load');
      }
    } catch {
      // Ignore storage errors – the important part is that we render a fallback.
    }
  }

  handleReset = () => {
    try {
      if (typeof window !== 'undefined') {
        // Clear saves that may be incompatible with the current game version.
        window.localStorage.removeItem('embervale_pending_load');
        window.localStorage.removeItem('embervale_save');
        window.location.href = '/';
        return;
      }
    } catch {
      // If storage operations fail, still attempt a plain reload.
    }

    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-4">
        <div className="max-w-md w-full space-y-4 text-center bg-card/95 border border-border/50 rounded-lg shadow-deep px-6 py-8">
          <h1 className="text-2xl font-decorative font-bold mb-2">
            The Echo Falters
          </h1>
          <p className="text-sm text-muted-foreground">
            Embervale hit an unexpected state while loading this scene. This usually
            means an older save doesn&apos;t match the current version of the story.
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            className="inline-flex items-center justify-center px-4 py-2 mt-2 text-sm font-medium rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Reset and return to main menu
          </button>
          <p className="text-[11px] text-muted-foreground mt-4">
            Technical details have been logged to the browser console.
          </p>
        </div>
      </div>
    );
  }
}