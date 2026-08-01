import React from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useGame } from './GameProvider';
import { Sword, Eye, Heart, Zap, Lock, AlertTriangle } from 'lucide-react';
import kaelPortrait from '@/assets/portraits/kael.jpg';
import lyraPortrait from '@/assets/portraits/lyra.jpg';
import { getChoiceLockReasons } from '@/engine/narrative/choiceLocking';
import type { ChoiceRequirement } from '@/engine/state/gameState';

function renderInlineEmphasis(text: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];

  let i = 0;
  while (i < text.length) {
    const ch = text[i];

    if (ch === '*' && text[i + 1] === '*') {
      const end = text.indexOf('**', i + 2);
      if (end !== -1) {
        const content = text.slice(i + 2, end);
        out.push(
          <strong key={`b_${i}`} className="font-semibold text-foreground/95">
            {content}
          </strong>,
        );
        i = end + 2;
        continue;
      }
    }

    if (ch === '*') {
      const end = text.indexOf('*', i + 1);
      if (end !== -1) {
        const content = text.slice(i + 1, end);
        out.push(
          <em key={`i_${i}`} className="italic font-semibold text-foreground/95">
            {content}
          </em>,
        );
        i = end + 1;
        continue;
      }
    }

    out.push(ch);
    i += 1;
  }

  return out;
}

function renderDialogueText(text: string) {
  // Split into paragraph blocks so each beat can reveal on its own cadence.
  const blocks = text
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  const source = blocks.length > 0 ? blocks : [text];

  return source.map((block, blockIdx) => (
    <span
      key={`blk_${blockIdx}`}
      className="block animate-line-in"
      style={{ animationDelay: `${blockIdx * 110}ms` }}
    >
      {block.split('\n').map((line, idx, arr) => (
        <span key={`ln_${idx}`}>
          {renderInlineEmphasis(line)}
          {idx < arr.length - 1 ? <br /> : null}
        </span>
      ))}
    </span>
  ));
}

interface DialogueChoice {
  id: string;
  text: string;
  type?: 'default' | 'combat' | 'insight' | 'stealth' | 'charm' | 'shard';
  requirement?: {
    type: 'morality' | 'faction' | 'background' | 'flag';
    target?: string;
    value: number | string | boolean;
    operator?: 'gt' | 'lt' | 'eq';
  };
  effects?: Array<{
    type: 'morality' | 'faction' | 'companion' | 'flag' | 'hp' | 'scene';
    target?: string;
    value: number | string | boolean;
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
  // Modern CRPG: use a subtle left accent rather than glow borders
  combat: 'border-l-destructive/60',
  insight: 'border-l-primary/60',
  stealth: 'border-l-muted-foreground/60',
  charm: 'border-l-accent/60',
  shard: 'border-l-primary/60',
  default: 'border-l-border'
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
      case 'morality': {
        if (typeof req.value !== 'number') return false;
        const op = req.operator || 'gt';
        if (op === 'gt') return state.moralityScore > req.value;
        if (op === 'lt') return state.moralityScore < req.value;
        return state.moralityScore === req.value;
      }

      case 'faction': {
        if (!req.target) return false;
        if (typeof req.value !== 'number') return false;
        const factionKey = `faction${req.target}` as keyof typeof state;
        const factionValue = state[factionKey] as number;
        return factionValue > req.value;
      }

      case 'background': {
        if (typeof req.value !== 'string') return false;
        return state.background === req.value;
      }

      case 'flag': {
        if (!req.target) return false;
        return state.storyFlags?.[req.target] === req.value;
      }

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
      <div className="dialogue-stack space-y-4 max-w-6xl mx-auto pointer-events-auto">
      
      <Card
        key={`${speaker}::${text.slice(0, 40)}`}
        className="dialogue-card bg-card border border-border/60 shadow-deep max-h-[40vh] flex flex-col backdrop-blur-md animate-dialogue-in"
      >
        <div className="dialogue-card-inner p-4 sm:p-6 lg:p-8 flex flex-col min-h-0">

          <div className="dialogue-speaker-row flex items-start gap-3 sm:gap-4 lg:gap-6 mb-4 sm:mb-6">
            <div className="flex-shrink-0">
              {characterPortrait ? (
                <div className="dialogue-portrait relative w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 rounded-md overflow-hidden border border-border/60 bg-muted/10">
                  <img
                    src={characterPortrait}
                    alt={speaker}
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              ) : (
                <div className="dialogue-portrait w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 rounded-md bg-muted/10 flex items-center justify-center border border-border/60">
                  <span className="text-foreground font-semibold text-lg sm:text-xl lg:text-2xl">
                    {speaker.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0 animate-speaker-in">
              <div className="flex items-baseline gap-2">
                <span className="h-px w-4 bg-primary/60 translate-y-[-2px]" />
                <h3 className="text-sm sm:text-base font-semibold tracking-[0.14em] uppercase text-foreground/90">
                  {speaker}
                </h3>
              </div>
              {background && (
                <p className="text-xs sm:text-sm text-muted-foreground mt-1 italic">
                  {background}
                </p>
              )}
              <div className="mt-3 h-px w-full bg-gradient-to-r from-border/70 via-border/25 to-transparent" />
            </div>
          </div>

          <div className="prose prose-invert max-w-none flex-1 min-h-0 overflow-y-auto pr-2">
            <p className="body-dialogue text-foreground/90 break-words space-y-3">
              {renderDialogueText(text)}
            </p>
          </div>
        </div>
      </Card>

      <div className="dialogue-choices space-y-2 sm:space-y-3 max-h-[35vh] sm:max-h-[40vh] overflow-y-auto pr-1 sm:pr-2">
        {choices.map((choice, idx) => {
          const Icon = choice.type ? choiceIcons[choice.type] : null;
          const isAvailable = checkRequirement(choice.requirement);
          const isLocked = choice.locked || !isAvailable || choice.disabled;

          // Compute human-readable lock reasons from engine-level requirements
          const lockReasons = choice.requirements
            ? getChoiceLockReasons(choice.requirements, state)
            : [];
          const unmetReasons = lockReasons.filter((r) => !r.met);
          
          return (
            <div
              key={`${speaker}::${choice.id}::${idx}`}
              className="animate-choice-in"
              style={{ animationDelay: `${300 + idx * 55}ms` }}
            >
              <Button
                variant={isLocked ? "outline" : "choice"}
                className={`choice-card justify-start text-left p-3 sm:p-4 lg:p-5 relative border-l-4 ${
                  choice.type ? choiceStyles[choice.type] : choiceStyles.default
                } ${isLocked ? 'choice-card--locked' : ''}`}
                onClick={() => !isLocked && onChoice(choice.id)}
                disabled={isLocked}
              >

                <div className="flex items-start gap-2 sm:gap-3 lg:gap-4 w-full">
                  
                  {/* Choice icon (subtle, non-animated) */}
                  <div className="flex-shrink-0 mt-0.5 sm:mt-1">
                    {Icon ? (
                      <div className="w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center rounded-md bg-muted/15 text-foreground/70">
                        <Icon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      </div>
                    ) : (
                      <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-md border border-border/60 opacity-70 flex items-center justify-center">
                        <div className="w-1.5 h-1.5 rounded-full bg-foreground/60" />
                      </div>
                    )}
                  </div>

                  {/* Enhanced Choice Content */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm sm:text-base leading-relaxed font-prose">
                      {renderInlineEmphasis(choice.text)}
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
                            className="text-[11px] uppercase tracking-wide bg-muted/20 text-foreground/80 border border-border/60"
                          >
                            {choice.type}
                          </Badge>
                        )}
                        {choice.requirement && !isAvailable && unmetReasons.length === 0 && (
                          <Badge
                            variant="outline"
                            className="text-[11px] uppercase tracking-wide border-destructive/40 text-destructive/90"
                          >
                            <Lock className="w-3 h-3 mr-1" />
                            Requires: {choice.requirement.type}
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                
                </Button>
            </div>
          );
        })}
      </div>
      </div>
    </div>
  );
}