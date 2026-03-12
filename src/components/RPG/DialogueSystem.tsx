import React from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useGame } from './GameProvider';
import { Sword, Eye, Heart, Zap, Lock, AlertTriangle } from 'lucide-react';
import kaelPortrait from '@/assets/character-kael.jpg';
import lyraPortrait from '@/assets/character-lyra.jpg';
import { getChoiceLockReasons } from '@/engine/narrative/choiceLocking';
import type { ChoiceRequirement } from '@/engine/state/gameState';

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
  disabled?: boolean;
  description?: string;
  /** Engine-level requirements (ChoiceRequirement[]) for lock-reason display */
  requirements?: ChoiceRequirement[];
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
        if (!req.target) return false;
        return state.storyFlags?.[req.target] === req.value;
      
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
    <div className="dialogue-layer">
      <div className="space-y-4 max-w-6xl mx-auto pointer-events-auto">
      
      {/* Enhanced Speaker & Dialogue */}
      <div className="fantasy-border">
        <Card className="bg-card/98 backdrop-blur-lg border-2 border-primary/30 shadow-deep">
          <div className="p-4 sm:p-6 lg:p-8">
            
            {/* Speaker Section with Portrait */}
            <div className="flex items-start gap-3 sm:gap-4 lg:gap-6 mb-4 sm:mb-6">
              {/* Character Portrait */}
              <div className="flex-shrink-0 relative">
                {characterPortrait ? (
                  <div className="relative w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 rounded-full overflow-hidden border-2 sm:border-3 border-primary/40 fantasy-border">
                    <img
                      src={characterPortrait}
                      alt={speaker}
                      className="w-full h-full object-cover object-center"
                      style={{ imageRendering: 'pixelated' }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-primary/20" />
                  </div>
                ) : (
                  <div className="w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 rounded-full bg-gradient-mystical flex items-center justify-center border-2 sm:border-3 border-primary/40 fantasy-border mystical-glow">
                    <span className="text-primary-foreground font-decorative font-bold text-lg sm:text-xl lg:text-2xl">
                      {speaker.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
                {/* Character Aura Effect */}
                <div className="absolute -inset-1 sm:-inset-2 bg-primary/20 rounded-full blur-sm sm:blur-md -z-10 animate-pulse" />
              </div>
              
              {/* Speaker Info */}
              <div className="flex-1 min-w-0">
                <h3 className="heading-ui text-foreground glow-text text-base sm:text-lg">
                  {speaker}
                </h3>
                {background && (
                  <p className="text-xs sm:text-sm font-prose text-accent/80 italic mt-1">
                    {background}
                  </p>
                )}
                {/* Speaking Indicator */}
                <div className="flex items-center gap-1 sm:gap-2 mt-1 sm:mt-2">
                  <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-primary rounded-full animate-pulse" />
                  <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 bg-primary/60 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                  <div className="w-0.5 h-0.5 sm:w-1 sm:h-1 bg-primary/40 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
                </div>
              </div>
            </div>

            {/* Enhanced Dialogue Text */}
            <div className="relative">
              <div className="prose prose-invert max-w-none">
                <p className="body-dialogue text-foreground">
                  {text}
                </p>
              </div>
              <div className="absolute -inset-2 sm:-inset-4 bg-gradient-to-r from-primary/5 via-transparent to-accent/5 rounded-lg -z-10" />
            </div>
          </div>
        </Card>
      </div>

      {/* Enhanced Choices */}
      <div className="space-y-2 sm:space-y-3 max-h-80 sm:max-h-96 overflow-y-auto pr-1 sm:pr-2 scrollbar-thin scrollbar-track-card scrollbar-thumb-primary/30">
        {choices.map((choice, index) => {
          const Icon = choice.type ? choiceIcons[choice.type] : null;
          const isAvailable = checkRequirement(choice.requirement);
          const isLocked = choice.locked || !isAvailable || choice.disabled;

          // Compute human-readable lock reasons from engine-level requirements
          const lockReasons = choice.requirements
            ? getChoiceLockReasons(choice.requirements, state)
            : [];
          const unmetReasons = lockReasons.filter((r) => !r.met);
          
          return (
            <div key={choice.id} className="fantasy-border hover-mystical">
              <Button
                variant={isLocked ? "outline" : "choice"}
                className={`choice-card justify-start text-left p-3 sm:p-4 lg:p-6 relative ${
                  choice.type ? choiceStyles[choice.type] : choiceStyles.default
                } ${isLocked ? 'choice-card--locked' : ''} border-2 backdrop-blur-sm animate-cinematic-slide-up`}
                onClick={() => !isLocked && onChoice(choice.id)}
                disabled={isLocked}
                style={{ animationDelay: `${index * 0.08}s` }}
              >
                <div className="flex items-start gap-2 sm:gap-3 lg:gap-4 w-full">
                  
                  {/* Enhanced Choice Icon */}
                  <div className="flex-shrink-0 mt-0.5 sm:mt-1">
                    {Icon ? (
                      <div className={`w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 flex items-center justify-center rounded-full 
                        ${choice.type === 'shard' ? 'bg-primary/20 text-primary-glow animate-pulse' : 
                          choice.type === 'combat' ? 'bg-destructive/20 text-destructive' :
                          choice.type === 'insight' ? 'bg-primary/20 text-primary' :
                          choice.type === 'charm' ? 'bg-accent/20 text-accent' :
                          'bg-muted/20 text-muted-foreground'}`}>
                        <Icon className="w-2.5 h-2.5 sm:w-3 sm:h-3 lg:w-4 lg:h-4" />
                      </div>
                    ) : (
                      <div className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 rounded-full border-2 border-current opacity-60 flex items-center justify-center">
                        <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-current opacity-60" />
                      </div>
                    )}
                  </div>

                  {/* Enhanced Choice Content */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm sm:text-base leading-relaxed font-prose">
                      {choice.text}
                    </p>
                    
                    {/* Description / Skill info */}
                    {choice.description && (
                      <p className="mt-1 text-[11px] sm:text-xs text-muted-foreground">
                        {choice.description}
                      </p>
                    )}

                    {/* Lock reasons: show exactly why a choice is gated */}
                    {isLocked && unmetReasons.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {unmetReasons.map((reason, i) => (
                          <div key={i} className="flex items-center gap-1.5 text-[10px] sm:text-xs text-destructive/80">
                            <AlertTriangle className="w-3 h-3 flex-shrink-0" />
                            <span>{reason.label}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {/* Enhanced Choice Metadata */}
                    {((choice.type && choice.type !== 'default') || choice.requirement) && (
                      <div className="flex items-center flex-wrap gap-2 mt-3">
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
                        {choice.requirement && !isAvailable && unmetReasons.length === 0 && (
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
    </div>
  );
}