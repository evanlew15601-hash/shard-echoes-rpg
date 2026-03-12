import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useGame, GameHelpers } from './GameProvider';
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

// Individual high-quality portrait options
const portraitOptions = [
  { id: 0, image: portrait01 }, { id: 1, image: portrait02 }, { id: 2, image: portrait03 },
  { id: 3, image: portrait04 }, { id: 4, image: portrait05 }, { id: 5, image: portrait06 },
  { id: 6, image: portrait07 }, { id: 7, image: portrait08 }, { id: 8, image: portrait09 },
  { id: 9, image: portrait10 }, { id: 10, image: portrait11 }, { id: 11, image: portrait12 }
];

const backgrounds = [
  {
    id: 'FallenNoble' as const,
    name: 'Disgraced Charter Scion',
    description: 'Born into chartered privilege and taught Concord clauses as bedtime stories. Now exiled, you still know which seals open doors—and which ones start wars. Starts with contacts among the Emberguard.',
    bonus: 'Faction: Emberguard +10'
  },
  {
    id: 'Outlander' as const,
    name: 'Grey-Road Courier',
    description: 'You carried receipts, sealed packets, and unremarkable bundles through tense checkpoints. You know how to spot a stressed seal and how to keep moving when routes change. Starts with Voidwalker contacts.',
    bonus: 'Faction: Voidwalkers +10'
  },
  {
    id: 'Oracle' as const,
    name: 'Oath-Listener',
    description: 'Ward-sensitive and trained to hear strain in promises. The Scaled Choir taught you to read boundaries, not just words—and to fear what happens when the record fails.',
    bonus: 'Faction: Scaled Choir +10'
  },
  {
    id: 'Blacksmith' as const,
    name: 'Ember-Forge Hand',
    description: 'You learned the honest labor of heat and iron—repairs, tools, and the taboos that cling to firecraft. In a post-crisis world, a steady hand at the forge is its own kind of mercy.',
    bonus: 'Morality: Neutral +5'
  }
];

export function CharacterCreation() {
  const { state, dispatch } = useGame();
  const [selectedBackground, setSelectedBackground] = useState<string | null>(null);
  const [selectedPortrait, setSelectedPortrait] = useState<number>(0);
  const [characterName, setCharacterName] = useState('');

  const selectBackground = (backgroundId: typeof backgrounds[0]['id']) => {
    setSelectedBackground(backgroundId);
    dispatch({ type: 'SET_CHARACTER_BACKGROUND', background: backgroundId });
  };

  const startGame = () => {
    if (!selectedBackground || !characterName.trim()) return;
    
    dispatch({ type: 'SET_CHARACTER_NAME', name: characterName.trim() });
    dispatch({ type: 'SET_CHARACTER_PORTRAIT', portrait: selectedPortrait });
    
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
    <div className="game-screen atmospheric-background floating-particles">
      <div className="game-background">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-background/20 to-background/95" />
      </div>
      <div className="game-vignette" />
      <div className="game-letterbox" />

      <ScrollArea className="h-screen">
        <div className="game-content max-w-6xl space-y-8 p-6 pt-12 pb-12">
          
          {/* Header */}
          <div className="text-center space-y-4">
            <h1 className="heading-scene cinematic-text text-primary">Create Your Character</h1>
            <p className="body-dialogue text-muted-foreground">
              Choose your background and shape your destiny in Thornwall Valley
            </p>
            <div className="w-32 h-0.5 bg-gradient-mystical mx-auto opacity-60" />
          </div>

          <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
            
            {/* Character Portrait Display */}
            <div className="lg:col-span-1 space-y-4">
              {/* Main Portrait Display */}
              <Card className="card-scene bg-card/90 backdrop-blur-sm border-primary/20 overflow-hidden">
                <div className="aspect-[4/5] sm:aspect-[3/4] lg:aspect-[4/5] relative">
                    <div 
                      className="w-full h-full bg-cover bg-center pixel-perfect rounded-lg"
                      style={{ 
                        backgroundImage: `url(${portraitOptions[selectedPortrait].image})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center'
                      }}
                    />
                  <div className="absolute inset-0 bg-gradient-to-t from-card/90 via-transparent to-transparent" />
                  
                  {/* Character Info Overlay */}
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

              {/* Portrait Selection Grid */}
              <Card className="bg-card/90 backdrop-blur-sm border-primary/20 p-3 sm:p-4">
                <h3 className="heading-ui text-foreground mb-3">Choose Portrait</h3>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {portraitOptions.map((portrait) => (
                    <button
                      key={portrait.id}
                      onClick={() => setSelectedPortrait(portrait.id)}
                      className={`aspect-square rounded-lg border-2 transition-all duration-200 overflow-hidden ${
                        selectedPortrait === portrait.id 
                          ? 'border-primary shadow-mystical ring-2 ring-primary/20' 
                          : 'border-border/30 hover:border-primary/40'
                      }`}
                    >
                      <div 
                        className="w-full h-full bg-cover bg-center pixel-perfect"
                        style={{ 
                          backgroundImage: `url(${portrait.image})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center'
                        }}
                      />
                    </button>
                  ))}
                </div>
              </Card>
            </div>

            {/* Background Selection */}
            <div className="lg:col-span-2 space-y-4">
              <h2 className="heading-ui text-foreground">Choose Your Background</h2>
              
              <ScrollArea className="h-[400px] sm:h-[500px] lg:h-[600px] pr-2 sm:pr-4">
                <div className="space-y-4">
                  {backgrounds.map((bg) => (
                    <Card
                      key={bg.id}
                      className={`p-4 sm:p-6 cursor-pointer transition-all duration-300 border-2 hover:scale-[1.01] sm:hover:scale-[1.02] ${
                        selectedBackground === bg.id 
                          ? 'border-primary bg-primary/10 shadow-mystical ring-2 ring-primary/20' 
                          : 'border-border/30 bg-card/60 hover:border-primary/40 hover:bg-card/80'
                      }`}
                      onClick={() => selectBackground(bg.id)}
                    >
                      <div className="flex gap-3 sm:gap-4">
                        {/* Background Icon */}
                        <div className="flex-shrink-0">
                          <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-lg border-2 border-primary/30 bg-gradient-mystical flex items-center justify-center">
                            <span className="text-lg sm:text-2xl font-decorative text-primary">
                              {bg.name.charAt(0)}
                            </span>
                          </div>
                        </div>
                        
                        {/* Background Info */}
                        <div className="flex-1 space-y-2 sm:space-y-3 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-lg sm:text-xl font-decorative font-semibold text-foreground truncate">{bg.name}</h3>
                            <span className="text-xs text-accent font-medium bg-accent/10 px-2 sm:px-3 py-1 rounded-full border border-accent/20 whitespace-nowrap">
                              {bg.bonus}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-prose">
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
          <div className="flex justify-center gap-6 pt-8 pb-4">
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