import React from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useGame } from './GameProvider';
import { Sword, Eye, Heart, Zap, Lock } from 'lucide-react';
import kaelPortrait from '@/assets/character-kael.jpg';
import lyraPortrait from '@/assets/character-lyra.jpg';

interface DialogueChoice {
  id: string;
  text: string;
  type?: 'default' | 'combat' | 'insight' | 'stealth' | 'charm' | 'shard';
  requirement?: {
    type: 'morality' | 'faction' | 'background' | 'flag';
    target?: string;
    value: any;
    operator?: 'gt' | 'lt' | 'eq';
  };
  effects?: Array<{
    type: 'morality' | 'faction' | 'companion' | 'flag' | 'hp' | 'scene';
    target?: string;
    value: any;
  }>;
  locked?: boolean;
}

interface DialogueProps {
  speaker: string;
  text: string;
  choices: DialogueChoice[];
  background?: string;
  onChoice: (choiceId: string) => void;
}

const choiceIcons = {
  combat: Sword,
  insight: Eye,
  stealth: Eye,
  charm: Heart,
  shard: Zap,
  default: null
};

const choiceStyles = {
  combat: 'border-destructive/30 hover:border-destructive/50 hover:bg-destructive/5',
  insight: 'border-primary/30 hover:border-primary/50 hover:bg-primary/5',
  stealth: 'border-muted-foreground/30 hover:border-muted-foreground/50 hover:bg-muted/20',
  charm: 'border-accent/30 hover:border-accent/50 hover:bg-accent/5',
  shard: 'border-primary-glow/40 hover:border-primary-glow/60 hover:bg-primary/10 mystical-glow',
  default: 'border-border/30 hover:border-border/50'
};

export function DialogueSystem({ 
  speaker, 
  text, 
  choices, 
  background,
  onChoice 
}: DialogueProps) {
  const { state } = useGame();

  const checkRequirement = (req?: DialogueChoice['requirement']) => {
    if (!req) return true;
    
    switch (req.type) {
      case 'morality':
        const op = req.operator || 'gt';
        if (op === 'gt') return state.moralityScore > req.value;
        if (op === 'lt') return state.moralityScore < req.value;
        return state.moralityScore === req.value;
      
      case 'faction':
        const factionKey = `faction${req.target}` as keyof typeof state;
        const factionValue = state[factionKey] as number;
        return factionValue > req.value;
      
      case 'background':
        return state.background === req.value;
      
      case 'flag':
        const flagKey = req.target as keyof typeof state;
        return state[flagKey] === req.value;
      
      default:
        return true;
    }
  };

  const getCharacterPortrait = (speaker: string) => {
    switch (speaker.toLowerCase()) {
      case 'kael':
        return kaelPortrait;
      case 'lyra the grove keeper':
      case 'lyra':
        return lyraPortrait;
      default:
        return null;
    }
  };

  const characterPortrait = getCharacterPortrait(speaker);

  return (
    <div className="fixed bottom-4 left-4 right-4 z-40 space-y-4 max-w-6xl mx-auto">
      
      {/* Enhanced Speaker & Dialogue */}
      <div className="fantasy-border hover-mystical">
        <Card className="bg-card/98 backdrop-blur-lg border-2 border-primary/30 shadow-deep mystical-glow">
          <div className="p-8">
            
            {/* Speaker Section with Portrait */}
            <div className="flex items-start gap-6 mb-6">
              {/* Character Portrait */}
              <div className="flex-shrink-0">
                {characterPortrait ? (
                  <div className="relative w-20 h-20 rounded-full overflow-hidden border-3 border-primary/40 fantasy-border">
                    <img 
                      src={characterPortrait}
                      alt={speaker}
                      className="w-full h-full object-cover pixel-perfect"
                    />
                    <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-primary/20" />
                  </div>
                ) : (
                  <div className="w-20 h-20 rounded-full bg-gradient-mystical flex items-center justify-center border-3 border-primary/40 fantasy-border mystical-glow">
                    <span className="text-primary-foreground font-decorative font-bold text-2xl">
                      {speaker.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
                {/* Character Aura Effect */}
                <div className="absolute -inset-2 bg-primary/20 rounded-full blur-md -z-10 animate-glow-pulse" />
              </div>
              
              {/* Speaker Info */}
              <div className="flex-1 min-w-0">
                <h3 className="font-decorative font-bold text-xl text-foreground glow-text">
                  {speaker}
                </h3>
                {background && (
                  <p className="text-sm font-prose text-accent/80 italic mt-1">
                    {background}
                  </p>
                )}
                {/* Speaking Indicator */}
                <div className="flex items-center gap-2 mt-2">
                  <div className="w-2 h-2 bg-primary rounded-full animate-glow-pulse" />
                  <div className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-glow-pulse" style={{ animationDelay: '0.2s' }} />
                  <div className="w-1 h-1 bg-primary/40 rounded-full animate-glow-pulse" style={{ animationDelay: '0.4s' }} />
                </div>
              </div>
            </div>

            {/* Enhanced Dialogue Text */}
            <div className="relative">
              <div className="prose prose-invert max-w-none">
                <p className="text-foreground leading-relaxed text-lg font-prose">
                  {text}
                </p>
              </div>
              <div className="absolute -inset-4 bg-gradient-to-r from-primary/5 via-transparent to-accent/5 rounded-lg -z-10" />
            </div>
          </div>
        </Card>
      </div>

      {/* Enhanced Choices */}
      <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
        {choices.map((choice, index) => {
          const Icon = choice.type ? choiceIcons[choice.type] : null;
          const isAvailable = checkRequirement(choice.requirement);
          const isLocked = choice.locked || !isAvailable;
          
          return (
            <div key={choice.id} className="fantasy-border hover-mystical">
              <Button
                variant={isLocked ? "outline" : "choice"}
                className={`w-full justify-start text-left h-auto p-6 relative ${
                  choice.type ? choiceStyles[choice.type] : choiceStyles.default
                } ${isLocked ? 'opacity-60 cursor-not-allowed' : 'hover-mystical'} 
                border-2 backdrop-blur-sm transition-all duration-500`}
                onClick={() => !isLocked && onChoice(choice.id)}
                disabled={isLocked}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex items-start gap-4 w-full">
                  
                  {/* Enhanced Choice Icon */}
                  <div className="flex-shrink-0 mt-1">
                    {Icon ? (
                      <div className={`w-6 h-6 flex items-center justify-center rounded-full 
                        ${choice.type === 'shard' ? 'bg-primary/20 text-primary-glow animate-glow-pulse' : 
                          choice.type === 'combat' ? 'bg-destructive/20 text-destructive' :
                          choice.type === 'insight' ? 'bg-primary/20 text-primary' :
                          choice.type === 'charm' ? 'bg-accent/20 text-accent' :
                          'bg-muted/20 text-muted-foreground'}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                    ) : (
                      <div className="w-6 h-6 rounded-full border-2 border-current opacity-60 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-current opacity-60" />
                      </div>
                    )}
                  </div>

                  {/* Enhanced Choice Content */}
                  <div className="flex-1 min-w-0">
                    <p className="text-base leading-relaxed font-prose">
                      {choice.text}
                    </p>
                    
                    {/* Enhanced Choice Metadata */}
                    {(choice.type && choice.type !== 'default') || choice.requirement && (
                      <div className="flex items-center gap-3 mt-3">
                        {choice.type && choice.type !== 'default' && (
                          <Badge 
                            variant="secondary" 
                            className={`text-xs font-fantasy
                              ${choice.type === 'shard' ? 'bg-primary/20 text-primary-glow border-primary/30' :
                                choice.type === 'combat' ? 'bg-destructive/20 text-destructive border-destructive/30' :
                                choice.type === 'insight' ? 'bg-primary/20 text-primary border-primary/30' :
                                choice.type === 'charm' ? 'bg-accent/20 text-accent border-accent/30' :
                                ''}`}
                          >
                            {choice.type.charAt(0).toUpperCase() + choice.type.slice(1)}
                          </Badge>
                        )}
                        {choice.requirement && !isAvailable && (
                          <Badge variant="outline" className="text-xs font-fantasy border-destructive/30">
                            <Lock className="w-3 h-3 mr-1" />
                            Requires: {choice.requirement.type}
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Choice Hover Effect */}
                {!isLocked && (
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-accent/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10" />
                )}
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
}