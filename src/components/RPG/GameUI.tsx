import React from 'react';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useGame, GameHelpers } from './GameProvider';
import { Heart, Sword, Eye, Users, Map } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PartyManager } from './PartyManager';
import portrait01 from '@/assets/portrait-01.jpg';
import portrait02 from '@/assets/portrait-02.jpg';
import portrait03 from '@/assets/portrait-03.jpg';
import portrait04 from '@/assets/portrait-04.jpg';
import portrait05 from '@/assets/portrait-05.jpg';
import portrait06 from '@/assets/portrait-06.jpg';
import portrait07 from '@/assets/portrait-07.jpg';
import portrait08 from '@/assets/portrait-08.jpg';
import portrait09 from '@/assets/portrait-09.jpg';
import portrait10 from '@/assets/portrait-10.jpg';
import portrait11 from '@/assets/portrait-11.jpg';
import portrait12 from '@/assets/portrait-12.jpg';

const portraitOptions = [
  portrait01, portrait02, portrait03, portrait04, portrait05, portrait06,
  portrait07, portrait08, portrait09, portrait10, portrait11, portrait12
];

export function GameUI() {
  const { state, dispatch } = useGame();
  const [showPartyManager, setShowPartyManager] = React.useState(false);

  const worldMapUnlocked =
    state.storyFlags.worldMapUnlocked === true ||
    state.storyFlags['tutorial-completed'] === true;

  const getCompanionName = (id: string) => {
    switch (id) {
      case 'kael':
        return 'Kael';
      case 'lyra':
        return 'Lyra';
      case 'thorn':
        return 'Thorn';
      default:
        return id;
    }
  };

  const getCompanionLoyalty = (id: string) => {
    switch (id) {
      case 'kael':
        return state.companionKaelLoyalty;
      case 'lyra':
        return state.companionLyraLoyalty;
      case 'thorn':
        return state.companionThornLoyalty;
      default:
        return 0;
    }
  };

  const openWorldMap = () => {
    if (!worldMapUnlocked) return;
    dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' });
  };

  return (
    <>
      {showPartyManager && (
        <PartyManager onClose={() => setShowPartyManager(false)} />
      )}
      <div className="fixed top-2 left-2 right-2 z-50 pointer-events-none">
        <div className="flex justify-between items-start gap-2 md:gap-4">
        
          {/* Character Info Panel */}
          <Card className="bg-card/90 backdrop-blur-sm border-primary/20 shadow-deep pointer-events-auto min-w-[240px] md:min-w-[280px]">
            <div className="p-2 md:p-4 space-y-2 md:space-y-3">
            
            {/* Character Name & Portrait */}
            <div className="flex items-center gap-2 md:gap-3">
              {/* Character Portrait */}
              {state.characterPortrait !== undefined && (
                <div 
                  className="w-12 h-12 rounded-lg border-2 border-primary/30 bg-cover bg-center pixel-perfect flex-shrink-0"
                  style={{ 
                    backgroundImage: `url(${portraitOptions[state.characterPortrait] || portraitOptions[0]})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center'
                  }}
                />
              )}
              
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-foreground text-xs md:text-sm truncate">
                  {state.characterName || 'Wanderer'}
                </h3>
                <p className="text-[10px] md:text-xs text-muted-foreground truncate">
                  {state.background?.replace(/([A-Z])/g, ' $1').trim() || 'Unknown'}
                </p>
              </div>
              
              <Badge variant="secondary" className="text-[10px] md:text-xs flex-shrink-0">
                {GameHelpers.getMoralityLabel(state.moralityScore)}
              </Badge>
            </div>

            {/* Health */}
            <div className="space-y-1">
              <div className="flex items-center gap-1 md:gap-2 text-[10px] md:text-xs">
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
              <div className="flex items-center gap-1 md:gap-2 text-[10px] md:text-xs">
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
          {worldMapUnlocked && (
            <Button 
              variant="dialogue" 
              size="icon"
              onClick={openWorldMap}
              className="shadow-deep"
            >
              <Map className="w-4 h-4" />
            </Button>
          )}
          <Button
            variant="dialogue"
            size="icon"
            onClick={() => setShowPartyManager(true)}
            className="shadow-deep"
          >
            <Users className="w-4 h-4" />
          </Button>
        </div>

        {/* Faction Standing & Party (Compact) */}
        <Card className="bg-card/90 backdrop-blur-sm border-primary/20 shadow-deep pointer-events-auto min-w-[160px] md:min-w-[200px]">
          <div className="p-2 md:p-4 space-y-2">
            <div className="flex items-center gap-1 md:gap-2 text-[10px] md:text-xs mb-2">
              <Users className="w-3 h-3 text-accent" />
              <span className="text-muted-foreground font-medium">Faction Standing</span>
            </div>
            
            <div className="space-y-2 text-[10px] md:text-xs">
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

            {state.activeCompanions.length > 0 && (
              <div className="mt-2 pt-2 border-t border-border/40 space-y-1 text-[10px] md:text-xs">
                <div className="flex items-center gap-1">
                  <Users className="w-3 h-3 text-primary" />
                  <span className="text-muted-foreground font-medium">Active Companions</span>
                </div>
                <div className="space-y-1">
                  {state.activeCompanions.map((companionId) => (
                    <div key={companionId} className="flex items-center justify-between">
                      <span className="text-foreground">
                        {getCompanionName(companionId)}
                      </span>
                      <Badge variant="outline" className="text-[10px] md:text-[11px]">
                        Loyalty: {getCompanionLoyalty(companionId)}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
    </>
  );
}