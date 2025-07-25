import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useGame, GameHelpers } from './GameProvider';
import portraitOptions from '@/assets/character-creation-portraits.jpg';

const backgrounds = [
  {
    id: 'FallenNoble' as const,
    name: 'Fallen Noble',
    description: 'Once held lands and title, now cast into exile. Starts with connections to the Emberguard faction.',
    bonus: 'Faction: Emberguard +10',
    portraitIndex: 0
  },
  {
    id: 'Outlander' as const,
    name: 'Outlander',
    description: 'From beyond civilization\'s reach. Knows the wild paths and forgotten ways.',
    bonus: 'Faction: Voidwalkers +10',
    portraitIndex: 1
  },
  {
    id: 'Oracle' as const,
    name: 'Oracle',
    description: 'Touched by visions of past and future. The shards whisper their secrets to you.',
    bonus: 'Faction: Scaled Choir +10',
    portraitIndex: 2
  },
  {
    id: 'Blacksmith' as const,
    name: 'Blacksmith',
    description: 'Master of forge and flame. Your creations are renowned across the realm.',
    bonus: 'Morality: Neutral +5',
    portraitIndex: 3
  }
];

export function CharacterCreation() {
  const { state, dispatch } = useGame();
  const [selectedBackground, setSelectedBackground] = useState<string | null>(null);
  const [characterName, setCharacterName] = useState('');

  const selectBackground = (backgroundId: typeof backgrounds[0]['id']) => {
    setSelectedBackground(backgroundId);
    dispatch({ type: 'SET_CHARACTER_BACKGROUND', background: backgroundId });
  };

  const startGame = () => {
    if (!selectedBackground || !characterName.trim()) return;
    
    dispatch({ type: 'SET_CHARACTER_NAME', name: characterName.trim() });
    
    // Apply background bonus
    const bonus = GameHelpers.getBackgroundBonus(state.background);
    if (bonus.faction) {
      dispatch({ 
        type: 'ADJUST_FACTION', 
        faction: bonus.faction as any, 
        value: bonus.bonus || 0 
      });
    }
    if (bonus.morality) {
      dispatch({ type: 'ADJUST_MORALITY', value: bonus.morality });
    }
    
    dispatch({ type: 'SET_GAME_PHASE', phase: 'gameplay' });
    dispatch({ type: 'SET_SCENE', scene: 'prologue-awakening' });
  };

  const selectedBg = backgrounds.find(bg => bg.id === selectedBackground);

  return (
    <div className="min-h-screen atmospheric-background floating-particles">
      <ScrollArea className="h-screen">
        <div className="max-w-6xl mx-auto space-y-8 p-6 pt-12">
          
          {/* Header */}
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-decorative font-bold text-primary">Create Your Character</h1>
            <p className="text-muted-foreground text-lg">
              Choose your background and shape your destiny in Thornwall Valley
            </p>
            <div className="w-32 h-0.5 bg-gradient-mystical mx-auto opacity-60" />
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            
            {/* Character Portrait Display */}
            <div className="lg:col-span-1">
              <Card className="bg-card/90 backdrop-blur-sm border-primary/20 overflow-hidden sticky top-6">
                  <div className="aspect-[4/5] relative">
                  {selectedBg ? (
                    <div 
                      className="w-full h-full bg-cover bg-center"
                      style={{ 
                        backgroundImage: `url(${portraitOptions})`,
                        backgroundPosition: `${selectedBg.portraitIndex * -25}% center`,
                        backgroundSize: '400% auto',
                        imageRendering: 'crisp-edges'
                      }}
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-mystical flex items-center justify-center">
                      <div className="text-center space-y-3">
                        <div className="w-16 h-16 mx-auto rounded-full border-2 border-primary/40 flex items-center justify-center">
                          <span className="text-2xl font-decorative text-primary">?</span>
                        </div>
                        <p className="text-sm text-muted-foreground font-fantasy">
                          Select a background to see your character
                        </p>
                      </div>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-card/90 via-transparent to-transparent" />
                  
                  {/* Character Name Display */}
                  <div className="absolute bottom-4 left-4 right-4">
                    <div className="space-y-3">
                      <Label htmlFor="character-name" className="text-sm font-medium text-foreground">
                        Character Name
                      </Label>
                      <Input
                        id="character-name"
                        type="text"
                        placeholder="Enter your name..."
                        value={characterName}
                        onChange={(e) => setCharacterName(e.target.value)}
                        className="bg-background/80 backdrop-blur-sm border-border/50"
                        maxLength={20}
                      />
                      {selectedBg && (
                        <div className="text-center">
                          <h3 className="text-lg font-decorative text-primary">{selectedBg.name}</h3>
                          <p className="text-xs text-accent/80">{selectedBg.bonus}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            {/* Background Selection */}
            <div className="lg:col-span-2 space-y-4">
              <h2 className="text-2xl font-decorative font-semibold text-foreground">Choose Your Background</h2>
              
              <ScrollArea className="h-[600px] pr-4">
                <div className="space-y-4">
                  {backgrounds.map((bg) => (
                    <Card
                      key={bg.id}
                      className={`p-6 cursor-pointer transition-all duration-300 border-2 hover:scale-[1.02] ${
                        selectedBackground === bg.id 
                          ? 'border-primary bg-primary/10 shadow-mystical ring-2 ring-primary/20' 
                          : 'border-border/30 bg-card/60 hover:border-primary/40 hover:bg-card/80'
                      }`}
                      onClick={() => selectBackground(bg.id)}
                    >
                      <div className="flex gap-4">
                        {/* Mini Portrait Preview */}
                        <div className="flex-shrink-0">
                          <div 
                            className="w-16 h-16 rounded-lg border-2 border-primary/30 bg-cover bg-center"
                            style={{ 
                              backgroundImage: `url(${portraitOptions})`,
                              backgroundPosition: `${bg.portraitIndex * -25}% center`,
                              backgroundSize: '400% auto',
                              imageRendering: 'crisp-edges'
                            }}
                          />
                        </div>
                        
                        {/* Background Info */}
                        <div className="flex-1 space-y-3">
                          <div className="flex items-center justify-between">
                            <h3 className="text-xl font-decorative font-semibold text-foreground">{bg.name}</h3>
                            <span className="text-xs text-accent font-medium bg-accent/10 px-3 py-1 rounded-full border border-accent/20">
                              {bg.bonus}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground leading-relaxed font-prose">
                            {bg.description}
                          </p>
                          
                          {/* Selection Indicator */}
                          {selectedBackground === bg.id && (
                            <div className="flex items-center gap-2 text-primary text-sm font-fantasy">
                              <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                              <span>Selected</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center gap-6 pt-8 pb-8">
            <Button 
              variant="outline" 
              size="lg"
              onClick={() => dispatch({ type: 'SET_GAME_PHASE', phase: 'menu' })}
            >
              Back to Menu
            </Button>
            
            <Button 
              variant="mystical" 
              size="lg"
              onClick={startGame}
              disabled={!selectedBackground || !characterName.trim()}
              className="px-12 font-decorative"
            >
              Begin Your Journey
            </Button>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}