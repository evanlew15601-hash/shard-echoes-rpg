import React from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useGame } from './GameProvider';
import { Sword, Eye, Heart, Zap, Lock } from 'lucide-react';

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

  return (
    <div className="fixed bottom-4 left-4 right-4 z-40 space-y-4">
      
      {/* Speaker & Dialogue */}
      <Card className="bg-card/95 backdrop-blur-sm border-primary/20 shadow-deep">
        <div className="p-6">
          
          {/* Speaker */}
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-gradient-mystical flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg">
                {speaker.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <h3 className="font-semibold text-foreground">{speaker}</h3>
              {background && (
                <p className="text-xs text-muted-foreground">{background}</p>
              )}
            </div>
          </div>

          {/* Dialogue Text */}
          <div className="prose prose-invert max-w-none">
            <p className="text-foreground leading-relaxed text-base mb-0">
              {text}
            </p>
          </div>
        </div>
      </Card>

      {/* Choices */}
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {choices.map((choice) => {
          const Icon = choice.type ? choiceIcons[choice.type] : null;
          const isAvailable = checkRequirement(choice.requirement);
          const isLocked = choice.locked || !isAvailable;
          
          return (
            <Button
              key={choice.id}
              variant={isLocked ? "outline" : "choice"}
              className={`w-full justify-start text-left h-auto p-4 relative ${
                choice.type ? choiceStyles[choice.type] : choiceStyles.default
              } ${isLocked ? 'opacity-60 cursor-not-allowed' : ''}`}
              onClick={() => !isLocked && onChoice(choice.id)}
              disabled={isLocked}
            >
              <div className="flex items-start gap-3 w-full">
                
                {/* Choice Icon */}
                <div className="flex-shrink-0 mt-1">
                  {Icon ? (
                    <Icon className="w-4 h-4" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border border-current opacity-60" />
                  )}
                </div>

                {/* Choice Text */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm leading-relaxed">
                    {choice.text}
                  </p>
                  
                  {/* Choice Type Badge */}
                  {choice.type && choice.type !== 'default' && (
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="secondary" className="text-xs">
                        {choice.type.charAt(0).toUpperCase() + choice.type.slice(1)}
                      </Badge>
                      {choice.requirement && !isAvailable && (
                        <Badge variant="outline" className="text-xs">
                          <Lock className="w-3 h-3 mr-1" />
                          Locked
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </Button>
          );
        })}
      </div>
    </div>
  );
}