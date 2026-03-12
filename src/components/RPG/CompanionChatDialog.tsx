import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useGame } from './GameProvider';
import type { Consequence, CompanionId } from '@/engine/state/gameState';

type ChatOption = {
  id: string;
  label: string;
  response: string;
  consequences?: Consequence[];
};

type CompanionChatDefinition = {
  name: string;
  summary: string;
  opener: string;
  options: ChatOption[];
};

const CHAT_DEFINITIONS: Record<CompanionId, CompanionChatDefinition> = {
  kael: {
    name: 'Kael',
    summary: 'Emberguard scout, working under Thornwall charter.',
    opener:
      'Kael sits with his back to the wall—habit, not paranoia. He looks up when you approach, then down at your hands as if checking what you carry besides questions.',
    options: [
      {
        id: 'ask-charter',
        label: '“What does Thornwall’s charter really require of people like us?”',
        response:
          '“Paper that stands up in a fire,” Kael says. “Name. Route. Receipts. And enough honesty that the ledger doesn’t become a weapon.”',
        consequences: [
          { type: 'companion', target: 'kael', operator: '+', value: 2 },
          { type: 'skill', target: 'insight', operator: '+', value: 1 },
        ],
      },
      {
        id: 'ask-echo',
        label: '“What have you seen since the Echo—outside the rumors?”',
        response:
          'Kael’s jaw tightens. “People arguing like the world is still stable enough for ideology. And the things that slip between wards when nobody is looking.”',
        consequences: [
          { type: 'companion', target: 'kael', operator: '+', value: 1 },
        ],
      },
      {
        id: 'promise',
        label: '“I’ll keep my side of this. No surprises.”',
        response:
          'He nods once—small, but real. “Then we’ll both stay alive a little longer.”',
        consequences: [
          { type: 'companion', target: 'kael', operator: '+', value: 3 },
          { type: 'flag', target: 'promisedKaelInHub', operator: '=', value: true },
        ],
      },
    ],
  },
  lyra: {
    name: 'Lyra',
    summary: 'Watcher of the grove paths; hears wardlines like weather.',
    opener:
      'Lyra’s attention is split between you and the window—like she’s listening for a sound nobody else notices. When she finally meets your eyes, it’s with patient caution.',
    options: [
      {
        id: 'ask-grove',
        label: '“What are the wardlines doing since the Echo?”',
        response:
          '“They’re… mis-tuning,” Lyra says. “Not broken. Just convinced they’re singing a different song. That’s when things slip through.”',
        consequences: [
          { type: 'companion', target: 'lyra', operator: '+', value: 2 },
          { type: 'skill', target: 'arcana', operator: '+', value: 1 },
        ],
      },
      {
        id: 'ask-trail',
        label: '“If we needed to move unseen, which paths still hold?”',
        response:
          'Lyra’s mouth quirks. “The ones people stopped believing in. Faith draws attention. Neglect is a cloak.”',
        consequences: [
          { type: 'companion', target: 'lyra', operator: '+', value: 1 },
          { type: 'skill', target: 'stealth', operator: '+', value: 1 },
        ],
      },
      {
        id: 'offer-help',
        label: '“If you need help with the grove, ask. I’m not here to take.”',
        response:
          'She studies you for a beat. “Most people say that right before they do. But… asking is still something.”',
        consequences: [
          { type: 'companion', target: 'lyra', operator: '+', value: 3 },
          { type: 'flag', target: 'offeredLyraHelpInHub', operator: '=', value: true },
        ],
      },
    ],
  },
  thorn: {
    name: 'Thorn',
    summary: 'A quiet guardian, more root than rumor.',
    opener:
      'Thorn doesn’t sit so much as settle—like a tree choosing where to grow. The air smells faintly of rain on stone when he turns toward you.',
    options: [
      {
        id: 'ask-duty',
        label: '“What are you protecting—really?”',
        response:
          '“Continuity,” Thorn says. “Not peace. Not comfort. The thread that keeps a place from unraveling when fear takes the loom.”',
        consequences: [
          { type: 'companion', target: 'thorn', operator: '+', value: 2 },
          { type: 'morality', target: 'morality', operator: '+', value: 1 },
        ],
      },
      {
        id: 'ask-roots',
        label: '“Can the valley heal from this?”',
        response:
          '“If people stop mistaking control for care,” he replies. “And if the wards are mended before they become a habit of failure.”',
        consequences: [
          { type: 'companion', target: 'thorn', operator: '+', value: 1 },
        ],
      },
      {
        id: 'quiet',
        label: 'Sit in silence for a moment.',
        response:
          'Silence, for once, feels shared—not empty. When you stand to leave, Thorn inclines his head as if a pact was made without words.',
        consequences: [
          { type: 'companion', target: 'thorn', operator: '+', value: 1 },
        ],
      },
    ],
  },
};

interface CompanionChatDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CompanionChatDialog({ open, onOpenChange }: CompanionChatDialogProps) {
  const { state, dispatch } = useGame();

  const knownCompanions = React.useMemo(() => {
    const known: CompanionId[] = [];
    if (state.storyFlags.kaelJoined === true) known.push('kael');
    if (state.storyFlags.lyraJoined === true || state.storyFlags.lyraMet === true) known.push('lyra');
    if (state.storyFlags.thornJoined === true || state.storyFlags.thornMet === true) known.push('thorn');
    return known;
  }, [state.storyFlags]);

  const [selectedId, setSelectedId] = React.useState<CompanionId | null>(null);
  const [log, setLog] = React.useState<Array<{ speaker: string; text: string }>>([]);

  React.useEffect(() => {
    if (!open) return;

    if (knownCompanions.length === 0) {
      setSelectedId(null);
      setLog([]);
      return;
    }

    if (!selectedId || !knownCompanions.includes(selectedId)) {
      setSelectedId(knownCompanions[0]);
      setLog([]);
    }
  }, [open, knownCompanions, selectedId]);

  const selected = selectedId ? CHAT_DEFINITIONS[selectedId] : null;

  const applyOption = (companionId: CompanionId, option: ChatOption) => {
    const choiceKey = `chat:${companionId}:${option.id}`;
    const chosenBefore = state.selectedChoiceIds.includes(choiceKey);

    setLog((prev) => [
      ...prev,
      { speaker: 'You', text: option.label.replace(/^“|”$/g, '') },
      { speaker: selected?.name ?? companionId, text: option.response },
    ]);

    if (!chosenBefore && option.consequences && option.consequences.length > 0) {
      dispatch({ type: 'APPLY_CONSEQUENCES', consequences: option.consequences });
    }

    if (!chosenBefore) {
      dispatch({ type: 'RECORD_CHOICE', choiceId: choiceKey });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl w-[min(92vw,64rem)] p-0 bg-card/95 border-primary/25 shadow-deep">
        <div className="p-6 md:p-8">
          <DialogHeader className="space-y-2">
            <DialogTitle className="font-decorative text-xl md:text-2xl">Companions</DialogTitle>
            <p className="text-sm text-muted-foreground">
              Short conversations you can have in town—outside of scene transitions.
            </p>
          </DialogHeader>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-[240px_1fr] gap-5">
            <div className="space-y-2">
              {knownCompanions.length === 0 ? (
                <div className="text-sm text-muted-foreground">
                  No companions available yet.
                </div>
              ) : (
                knownCompanions.map((id) => {
                  const def = CHAT_DEFINITIONS[id];
                  const active = selectedId === id;

                  return (
                    <Button
                      key={id}
                      type="button"
                      variant={active ? 'secondary' : 'ghost'}
                      className={
                        active
                          ? 'w-full justify-start border border-primary/25 bg-primary/10'
                          : 'w-full justify-start'
                      }
                      onClick={() => {
                        setSelectedId(id);
                        setLog([]);
                      }}
                    >
                      <div className="flex flex-col items-start gap-1">
                        <div className="text-sm font-medium">{def.name}</div>
                        <div className="text-[11px] text-muted-foreground leading-snug">
                          {def.summary}
                        </div>
                      </div>
                    </Button>
                  );
                })
              )}
            </div>

            <div className="bg-background/40 border border-border/50 rounded-lg p-4 md:p-5">
              {selected ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-foreground">{selected.name}</h3>
                      {state.activeCompanions.includes(selectedId as CompanionId) && (
                        <Badge variant="secondary" className="text-[10px]">Active Party</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{selected.opener}</p>
                  </div>

                  <ScrollArea className="h-[220px] pr-3">
                    {log.length === 0 ? (
                      <div className="text-xs text-muted-foreground">
                        Choose a prompt to start the conversation.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {log.map((line, idx) => (
                          <div key={idx} className="space-y-1">
                            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                              {line.speaker}
                            </div>
                            <div className="text-sm text-foreground/90 leading-relaxed">{line.text}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>

                  <div className="space-y-2">
                    {(selectedId ? CHAT_DEFINITIONS[selectedId].options : []).map((option) => {
                      const choiceKey = `chat:${selectedId}:${option.id}`;
                      const used = state.selectedChoiceIds.includes(choiceKey);

                      return (
                        <Button
                          key={option.id}
                          type="button"
                          variant="outline"
                          className="w-full justify-start h-auto text-left"
                          onClick={() => applyOption(selectedId as CompanionId, option)}
                          disabled={!selectedId}
                        >
                          <div className="flex items-center justify-between gap-3 w-full">
                            <span className="text-sm">{option.label}</span>
                            {used && (
                              <Badge variant="outline" className="text-[10px]">Asked</Badge>
                            )}
                          </div>
                        </Button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="text-sm text-muted-foreground">
                  Recruit companions in Thornwall to unlock conversations.
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
