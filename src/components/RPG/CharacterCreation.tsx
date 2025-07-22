import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useGame, GameHelpers } from './GameProvider';
import portraitImage from '@/assets/character-portraits.jpg';

const backgrounds = [
  {
    id: 'FallenNoble' as const,
    name: 'Fallen Noble',
    description: 'Once held lands and title, now cast into exile. Starts with connections to the Emberguard faction.',
    bonus: 'Faction: Emberguard +10'
  },
  {
    id: 'Outlander' as const,
    name: 'Outlander',
    description: 'From beyond civilization\'s reach. Knows the wild paths and forgotten ways.',
    bonus: 'Faction: Voidwalkers +10'
  },
  {
    id: 'Oracle' as const,
    name: 'Oracle',
    description: 'Touched by visions of past and future. The shards whisper their secrets to you.',
    bonus: 'Faction: Scaled Choir +10'
  },
  {
    id: 'Blacksmith' as const,
    name: 'Blacksmith',
    description: 'Master of forge and flame. Your creations are renowned across the realm.',
    bonus: 'Morality: Neutral +5'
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

  return (
    <div className="min-h-screen atmospheric-background floating-particles p-4">
      <div className="max-w-4xl mx-auto space-y-8 pt-8">
        
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold text-primary">Create Your Character</h1>
          <p className="text-muted-foreground">
            Choose your background and shape your destiny in Embervale
          </p>
          <div className="w-32 h-0.5 bg-gradient-mystical mx-auto opacity-60" />
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          
          {/* Character Portrait */}
          <Card className="bg-card/80 backdrop-blur-sm border-primary/20 overflow-hidden">
            <div className="aspect-[4/5] relative">
              <img 
                src={portraitImage}
                alt="Character Portraits"
                className="w-full h-full object-cover pixel-perfect"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-card/90 via-transparent to-transparent" />
              
              {/* Character Name Display */}
              <div className="absolute bottom-4 left-4 right-4">
                <div className="space-y-2">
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
                  />
                </div>
              </div>
            </div>
          </Card>

          {/* Background Selection */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-foreground">Choose Your Background</h2>
            
            <div className="space-y-3">
              {backgrounds.map((bg) => (
                <Card
                  key={bg.id}
                  className={`p-4 cursor-pointer transition-all duration-300 border-2 ${
                    selectedBackground === bg.id 
                      ? 'border-primary bg-primary/10 shadow-mystical' 
                      : 'border-border/30 bg-card/60 hover:border-primary/40 hover:bg-card/80'
                  }`}
                  onClick={() => selectBackground(bg.id)}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-foreground">{bg.name}</h3>
                      <span className="text-xs text-accent font-medium bg-accent/10 px-2 py-1 rounded">
                        {bg.bonus}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {bg.description}
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-center gap-4 pt-8">
          <Button 
            variant="outline" 
            onClick={() => dispatch({ type: 'SET_GAME_PHASE', phase: 'menu' })}
          >
            Back to Menu
          </Button>
          
          <Button 
            variant="mystical" 
            size="lg"
            onClick={startGame}
            disabled={!selectedBackground || !characterName.trim()}
            className="px-8"
          >
            Begin Adventure
          </Button>
        </div>
      </div>
    </div>
  );
}