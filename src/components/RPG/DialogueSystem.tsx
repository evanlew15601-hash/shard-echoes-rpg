import React from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useGame } from './GameProvider';
import { Sword, Eye, Heart, Zap, AlertTriangle } from 'lucide-react';
import kaelPortrait from '@/assets/portraits/kael.jpg';
import lyraPortrait from '@/assets/portraits/lyra.jpg';
import { getChoiceLockReasons } from '@/engine/narrative/choiceLocking';
import type { ChoiceRequirement } from '@/engine/state/gameState';
import { ATTRIBUTE_META } from '@/engine/rules/attributes';
import { DISPOSITION_META, dispositionRankLabel } from '@/engine/rules/dispositions';
import { checkRequirement } from '@/engine/narrative/requirements';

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
          <strong key={`b_${i}`} className="font-semibold">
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
          <em key={`i_${i}`} className="italic">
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

/**
 * A paragraph is treated as a scripted interaction (PoE-style italic
 * narration block) when it is fully wrapped in asterisks or prefixed with
 * "> ". Everything else is spoken dialogue.
 */
function isScriptedBlock(block: string): boolean {
  if (block.startsWith('> ')) return true;
  return (
    block.length > 3 &&
    block.startsWith('*') &&
    block.endsWith('*') &&
    !block.startsWith('**') &&
    block.slice(1, -1).indexOf('*') === -1
  );
}

function stripScriptedMarkers(block: string): string {
  if (block.startsWith('> ')) return block.slice(2).trim();
  return block.slice(1, -1).trim();
}

function renderDialogueText(text: string) {
  const blocks = text
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  const source = blocks.length > 0 ? blocks : [text];

  return source.map((block, blockIdx) => {
    const scripted = isScriptedBlock(block);
    const content = scripted ? stripScriptedMarkers(block) : block;

    return (
      <span
        key={`blk_${blockIdx}`}
        className={`block animate-line-in ${scripted ? 'scripted-interaction' : ''}`}
        style={{ animationDelay: `${blockIdx * 110}ms` }}
      >
        {content.split('\n').map((line, idx, arr) => (
          <span key={`ln_${idx}`}>
            {renderInlineEmphasis(line)}
            {idx < arr.length - 1 ? <br /> : null}
          </span>
        ))}
      </span>
    );
  });
}

/**
 * PoE-style inline gates, e.g. [Resolve 14] or [Benevolent: Notable].
 */
function getGateTags(
  requirements: ChoiceRequirement[] | undefined,
  state: ReturnType<typeof useGame>['state'],
): Array<{ label: string; met: boolean }> {
  if (!requirements) return [];

  const tags: Array<{ label: string; met: boolean }> = [];

  for (const req of requirements) {
    const met = checkRequirement(req, state);

    if (req.type === 'attribute' && req.attribute) {
      tags.push({
        label: `${ATTRIBUTE_META[req.attribute].label} ${req.value}`,
        met,
      });
    } else if (req.type === 'disposition' && req.disposition) {
      tags.push({
        label: `${DISPOSITION_META[req.disposition].label}: ${dispositionRankLabel(
          req.value as number,
        )}`,
        met,
      });
    } else if (req.type === 'skill' && req.skill) {
      tags.push({
        label: `${req.skill.charAt(0).toUpperCase() + req.skill.slice(1)} ${req.value}`,
        met,
      });
    }
  }

  return tags;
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
  default: null,
};

export function DialogueSystem({
  speaker,
  text,
  choices,
  background,
  onChoice,
}: DialogueProps) {
  const { state } = useGame();

  const checkLegacyRequirement = (req?: DialogueChoice['requirement']) => {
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

  const getCharacterPortrait = (name: string) => {
    switch (name.toLowerCase()) {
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
      <div className="dialogue-stack space-y-3 max-w-5xl mx-auto pointer-events-auto">
        <Card
          key={`${speaker}::${text.slice(0, 40)}`}
          className="dialogue-card vellum poe-frame max-h-[40vh] flex flex-col animate-dialogue-in border-0"
        >
          <div className="dialogue-card-inner p-4 sm:p-6 lg:p-7 flex flex-col min-h-0">
            <div className="dialogue-speaker-row flex items-start gap-3 sm:gap-4 mb-3 sm:mb-4">
              <div className="flex-shrink-0">
                {characterPortrait ? (
                  <div className="dialogue-portrait relative w-12 h-12 sm:w-16 sm:h-16 overflow-hidden border border-[hsl(var(--filigree)/0.6)] bg-[hsl(var(--parchment-deep))]">
                    <img
                      src={characterPortrait}
                      alt={`Portrait of ${speaker}`}
                      className="w-full h-full object-cover object-center sepia-[0.25] contrast-[1.05]"
                    />
                  </div>
                ) : (
                  <div className="dialogue-portrait w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center border border-[hsl(var(--filigree)/0.6)] bg-[hsl(var(--parchment-deep)/0.7)]">
                    <span className="font-fantasy text-[hsl(var(--parchment-ink))] text-lg sm:text-2xl">
                      {speaker.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0 animate-speaker-in">
                <h3 className="speaker-plate text-sm sm:text-base pb-1">
                  {speaker}
                </h3>
                {background && (
                  <p className="ink-prose italic text-xs sm:text-sm vellum-muted mt-1">
                    {background}
                  </p>
                )}
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto pr-2">
              <div className="ink-prose break-words space-y-3">
                {renderDialogueText(text)}
              </div>
            </div>
          </div>
        </Card>

        <div className="dialogue-choices space-y-2 max-h-[35vh] sm:max-h-[40vh] overflow-y-auto pr-1 sm:pr-2">
          {choices.map((choice, idx) => {
            const Icon = choice.type ? choiceIcons[choice.type] : null;
            const isAvailable = checkLegacyRequirement(choice.requirement);
            const isLocked = choice.locked || !isAvailable || choice.disabled;

            const lockReasons = choice.requirements
              ? getChoiceLockReasons(choice.requirements, state)
              : [];
            const unmetReasons = lockReasons.filter((r) => !r.met);
            const gateTags = getGateTags(choice.requirements, state);

            return (
              <div
                key={`${speaker}::${choice.id}::${idx}`}
                className="animate-choice-in"
                style={{ animationDelay: `${260 + idx * 50}ms` }}
              >
                <Button
                  variant="ghost"
                  className={`ledger-option w-full h-auto justify-start text-left px-3 py-2.5 sm:px-4 sm:py-3 hover:bg-transparent ${
                    isLocked ? 'ledger-option--locked cursor-not-allowed' : ''
                  }`}
                  onClick={() => !isLocked && onChoice(choice.id)}
                  disabled={isLocked}
                >
                  <div className="flex items-start gap-3 w-full">
                    <span className="ledger-index text-sm sm:text-base leading-relaxed">
                      {idx + 1}.
                    </span>

                    <div className="flex-1 min-w-0">
                      <p className="font-prose text-sm sm:text-base leading-relaxed whitespace-normal">
                        {gateTags.map((tag, i) => (
                          <span
                            key={`gate_${i}`}
                            className={`gate-tag mr-1.5 ${tag.met ? '' : 'gate-tag--unmet'}`}
                          >
                            [{tag.label}]
                          </span>
                        ))}
                        {renderInlineEmphasis(choice.text)}
                      </p>

                      {choice.description && (
                        <p className="mt-1 text-[11px] sm:text-xs vellum-muted italic font-prose">
                          {choice.description}
                        </p>
                      )}

                      {isLocked && unmetReasons.length > 0 && (
                        <div className="mt-1.5 space-y-0.5">
                          {unmetReasons.map((reason, i) => (
                            <div
                              key={i}
                              className="flex items-center gap-1.5 text-[10px] sm:text-xs text-[hsl(var(--wax-seal))]"
                            >
                              <AlertTriangle className="w-3 h-3 flex-shrink-0" />
                              <span>{reason.label}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {Icon && (
                      <Icon className="w-3.5 h-3.5 flex-shrink-0 mt-1 opacity-60" />
                    )}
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
