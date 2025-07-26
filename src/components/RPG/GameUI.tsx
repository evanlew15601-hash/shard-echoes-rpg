import React from 'react';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useGame, GameHelpers } from './GameProvider';
import { Heart, Sword, Eye, Users, Map } from 'lucide-react';
import { Button } from '@/components/ui/button';
import portraitGrid from '@/assets/character-portraits-grid.jpg';

export function GameUI() {
  const { state, dispatch } = useGame();

  const openWorldMap = () => {
    dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' });
  };

  return (
    <div className="fixed top-4 left-4 right-4 z-50 pointer-events-none">
      <div className="flex justify-between items-start gap-4">
        
        {/* Character Info Panel */}
        <Card className="bg-card/90 backdrop-blur-sm border-primary/20 shadow-deep pointer-events-auto min-w-[280px]">
          <div className="p-4 space-y-3">
            
            {/* Character Name & Portrait */}
            <div className="flex items-center gap-3">
              {/* Character Portrait */}
              {state.characterPortrait !== undefined && (
                <div 
                  className="w-12 h-12 rounded-lg border-2 border-primary/30 bg-cover bg-center pixel-perfect flex-shrink-0"
                  style={{ 
                    backgroundImage: `url(${portraitGrid})`,
                    backgroundPosition: `${(state.characterPortrait % 4) * -25}% ${Math.floor(state.characterPortrait / 4) * -33.33}%`,
                    backgroundSize: '400% 300%'
                  }}
                />
              )}
              
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-foreground text-sm truncate">
                  {state.characterName || 'Wanderer'}
                </h3>
                <p className="text-xs text-muted-foreground truncate">
                  {state.background?.replace(/([A-Z])/g, ' $1').trim() || 'Unknown'}
                </p>
              </div>
              
              <Badge variant="secondary" className="text-xs flex-shrink-0">
                {GameHelpers.getMoralityLabel(state.moralityScore)}
              </Badge>
            </div>

            {/* Health */}
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs">
                <Heart className="w-3 h-3 text-destructive" />
                <span className="text-muted-foreground">Health</span>
                <span className="text-foreground ml-auto">
                  {state.hp}/{state.maxHp}
                </span>
              </div>
              <Progress 
                value={(state.hp / state.maxHp) * 100} 
                className="h-2 bg-muted"
              />
            </div>

            {/* Morality */}
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs">
                <Eye className="w-3 h-3 text-primary" />
                <span className="text-muted-foreground">Morality</span>
                <span className="text-foreground ml-auto">
                  {state.moralityScore > 0 ? '+' : ''}{state.moralityScore}
                </span>
              </div>
              <Progress 
                value={((state.moralityScore + 100) / 200) * 100}
                className="h-2 bg-muted"
              />
            </div>
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-2 pointer-events-auto">
          <Button 
            variant="dialogue" 
            size="icon"
            onClick={openWorldMap}
            className="shadow-deep"
          >
            <Map className="w-4 h-4" />
          </Button>
        </div>

        {/* Faction Standing (Compact) */}
        <Card className="bg-card/90 backdrop-blur-sm border-primary/20 shadow-deep pointer-events-auto min-w-[200px]">
          <div className="p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs mb-2">
              <Users className="w-3 h-3 text-accent" />
              <span className="text-muted-foreground font-medium">Faction Standing</span>
            </div>
            
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Emberguard</span>
                <div className="flex items-center gap-1">
                  <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-secondary transition-all duration-300"
                      style={{ width: `${state.factionEmberguard}%` }}
                    />
                  </div>
                  <span className="text-foreground w-8 text-right">
                    {state.factionEmberguard}
                  </span>
                </div>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Scaled Choir</span>
                <div className="flex items-center gap-1">
                  <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary transition-all duration-300"
                      style={{ width: `${state.factionScaledChoir}%` }}
                    />
                  </div>
                  <span className="text-foreground w-8 text-right">
                    {state.factionScaledChoir}
                  </span>
                </div>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Voidwalkers</span>
                <div className="flex items-center gap-1">
                  <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-destructive transition-all duration-300"
                      style={{ width: `${state.factionVoidwalkers}%` }}
                    />
                  </div>
                  <span className="text-foreground w-8 text-right">
                    {state.factionVoidwalkers}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}