import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="game-screen atmospheric-background floating-particles">
      {/* Subtle atmospheric background for lost paths */}
      <div className="game-background">
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/80 to-background" />
      </div>

      <div className="game-vignette" />
      <div className="game-letterbox" />

      <div className="game-content min-h-screen flex items-center justify-center py-10">
        <div className="card-scene max-w-lg w-full px-6 py-8 text-center space-y-4">
          <h1 className="heading-scene text-primary">Path Lost</h1>
          <p className="body-dialogue text-muted-foreground">
            The path <span className="font-semibold break-all">{location.pathname}</span> is not yet
            charted in Embervale.
          </p>
          <p className="body-ui text-muted-foreground">
            Return to a known campfire and continue your journey.
          </p>
          <div className="flex justify-center pt-2">
            <Button asChild variant="mystical" size="lg">
              <a href="/">Return to Main Camp</a>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
