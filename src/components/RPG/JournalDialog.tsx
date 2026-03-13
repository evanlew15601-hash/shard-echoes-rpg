import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGame } from './GameProvider';
import {
  embervaleCodexEntries,
  type CodexCategory,
  type CodexEntry,
} from '@/game-content/embervale/codex';
import { getQuestDefinition } from '@/game-content/embervale/quests/quests';
import type { CompanionId, DialogueLogEntry } from '@/engine/state/gameState';

interface JournalDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const CATEGORY_ORDER: CodexCategory[] = [
  'Foundations',
  'History',
  'Arcana',
  'Places',
  'Powers',
];

function isEntryFlagAllowed(
  entry: CodexEntry,
  storyFlags: Record<string, boolean | number | string>,
) {
  if (!entry.requiresFlags || entry.requiresFlags.length === 0) return true;
  return entry.requiresFlags.every((flag) => Boolean(storyFlags[flag]));
}

function formatApproval(value: number) {
  if (value >= 50) return 'Warm';
  if (value >= 20) return 'Friendly';
  if (value >= -10) return 'Neutral';
  if (value >= -40) return 'Tense';
  return 'Hostile';
}

function getCompanionName(id: CompanionId): string {
  switch (id) {
    case 'kael':
      return 'Kael';
    case 'lyra':
      return 'Lyra';
    case 'thorn':
      return 'Thorn';
  }
}

export function JournalDialog({ open, onOpenChange }: JournalDialogProps) {
  const { state, dispatch } = useGame();

  const visibleEntries = React.useMemo(() => {
    const unlocked = new Set(state.unlockedCodexEntryIds);
    return embervaleCodexEntries
      .filter((entry) => unlocked.has(entry.id))
      .filter((entry) => isEntryFlagAllowed(entry, state.storyFlags));
  }, [state.storyFlags, state.unlockedCodexEntryIds]);

  const entriesByCategory = React.useMemo(() => {
    const grouped = new Map<CodexCategory, CodexEntry[]>();

    for (const entry of visibleEntries) {
      const existing = grouped.get(entry.category) ?? [];
      existing.push(entry);
      grouped.set(entry.category, existing);
    }

    for (const [, entries] of grouped) {
      entries.sort((a, b) => a.title.localeCompare(b.title));
    }

    return grouped;
  }, [visibleEntries]);

  const [selectedEntryId, setSelectedEntryId] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    if (visibleEntries.length === 0) {
      setSelectedEntryId(null);
      return;
    }

    if (!selectedEntryId || !visibleEntries.some((e) => e.id === selectedEntryId)) {
      setSelectedEntryId(visibleEntries[0].id);
    }
  }, [open, selectedEntryId, visibleEntries]);

  const selectedEntry = selectedEntryId
    ? visibleEntries.find((entry) => entry.id === selectedEntryId)
    : undefined;

  const activeQuests = state.quests.active
    .map((q) => {
      const def = getQuestDefinition(q.questId as any);
      const stage = def?.stages.find((s) => s.id === q.currentStageId);
      return {
        questId: q.questId,
        name: def?.name ?? q.questId,
        summary: def?.summary,
        stageLabel: stage?.label,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const completedQuests = state.quests.completed
    .map((questId) => {
      const def = getQuestDefinition(questId as any);
      return {
        questId,
        name: def?.name ?? questId,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const knownCompanions = ([
    {
      id: 'kael' as CompanionId,
      known: state.storyFlags.kaelJoined === true,
      loyalty: state.companionKaelLoyalty,
      approval: state.companionKaelApproval,
    },
    {
      id: 'lyra' as CompanionId,
      known: state.storyFlags.lyraJoined === true || state.storyFlags.lyraMet === true,
      loyalty: state.companionLyraLoyalty,
      approval: state.companionLyraApproval,
    },
    {
      id: 'thorn' as CompanionId,
      known: state.storyFlags.thornJoined === true || state.storyFlags.thornMet === true,
      loyalty: state.companionThornLoyalty,
      approval: state.companionThornApproval,
    },
  ] as Array<{ id: CompanionId; known: boolean; loyalty: number; approval: number }>).filter((c) => c.known);

  const log = (state.dialogueLog ?? []) as DialogueLogEntry[];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl w-[min(94vw,80rem)] p-0 bg-card/92 border-border/60 shadow-deep">
        <div className="p-6 md:p-8">
          <DialogHeader className="space-y-2">
            <DialogTitle className="text-xl md:text-2xl font-semibold tracking-wide">
              Journal
            </DialogTitle>
            <p className="text-sm text-muted-foreground">
              Quests, codex entries, party status, and your conversation history.
            </p>
          </DialogHeader>

          <Separator className="my-5 bg-border/50" />

          <Tabs defaultValue="quests" className="w-full">
            <TabsList className="grid grid-cols-2 md:grid-cols-4 w-full">
              <TabsTrigger value="quests">Quests</TabsTrigger>
              <TabsTrigger value="codex">Codex</TabsTrigger>
              <TabsTrigger value="party">Party</TabsTrigger>
              <TabsTrigger value="log">Dialogue Log</TabsTrigger>
            </TabsList>

            <TabsContent value="quests" className="mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="bg-card/70 border border-border/60">
                  <div className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold tracking-wide">Active</h3>
                      <Badge variant="outline" className="text-[11px]">
                        {activeQuests.length}
                      </Badge>
                    </div>
                    <Separator className="bg-border/40" />
                    <ScrollArea className="h-[52vh] pr-3">
                      {activeQuests.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                          No active quests.
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {activeQuests.map((q) => (
                            <div key={q.questId} className="space-y-1">
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <div className="text-sm font-medium text-foreground truncate">
                                    {q.name}
                                  </div>
                                  {q.stageLabel && (
                                    <div className="text-[11px] text-muted-foreground">
                                      Current: {q.stageLabel}
                                    </div>
                                  )}
                                </div>
                                <Badge variant="secondary" className="text-[11px] flex-shrink-0">
                                  Active
                                </Badge>
                              </div>
                              {q.summary && (
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                  {q.summary}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </ScrollArea>
                  </div>
                </Card>

                <Card className="bg-card/70 border border-border/60">
                  <div className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold tracking-wide">Completed</h3>
                      <Badge variant="outline" className="text-[11px]">
                        {completedQuests.length}
                      </Badge>
                    </div>
                    <Separator className="bg-border/40" />
                    <ScrollArea className="h-[52vh] pr-3">
                      {completedQuests.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                          No completed quests yet.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {completedQuests.map((q) => (
                            <div key={q.questId} className="flex items-center justify-between gap-3">
                              <div className="text-sm text-foreground/90 truncate">
                                {q.name}
                              </div>
                              <Badge variant="outline" className="text-[11px] flex-shrink-0">
                                Done
                              </Badge>
                            </div>
                          ))}
                        </div>
                      )}
                    </ScrollArea>
                  </div>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="codex" className="mt-4">
              <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-6">
                <ScrollArea className="h-[60vh] pr-3">
                  {visibleEntries.length === 0 ? (
                    <div className="text-sm text-muted-foreground">
                      No codex entries unlocked yet.
                    </div>
                  ) : (
                    <div className="space-y-5">
                      {CATEGORY_ORDER.filter((category) => entriesByCategory.has(category)).map(
                        (category) => {
                          const entries = entriesByCategory.get(category) ?? [];

                          return (
                            <div key={category} className="space-y-2">
                              <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                {category}
                              </div>
                              <div className="space-y-1">
                                {entries.map((entry) => (
                                  <Button
                                    key={entry.id}
                                    type="button"
                                    variant="ghost"
                                    className={cn(
                                      'w-full justify-start h-auto px-3 py-2 text-left',
                                      selectedEntryId === entry.id &&
                                        'bg-muted/20 text-foreground border border-border/60',
                                    )}
                                    onClick={() => setSelectedEntryId(entry.id)}
                                  >
                                    <div className="space-y-1">
                                      <div className="text-sm leading-tight">{entry.title}</div>
                                      <div className="text-[11px] text-muted-foreground leading-snug">
                                        {entry.summary}
                                      </div>
                                    </div>
                                  </Button>
                                ))}
                              </div>
                            </div>
                          );
                        },
                      )}
                    </div>
                  )}
                </ScrollArea>

                <ScrollArea className="h-[60vh] pr-4">
                  {selectedEntry ? (
                    <article className="space-y-4">
                      <header className="space-y-2">
                        <h2 className="text-2xl md:text-3xl font-semibold text-foreground">
                          {selectedEntry.title}
                        </h2>
                        <p className="text-sm text-muted-foreground">{selectedEntry.summary}</p>
                      </header>

                      <div className="space-y-4 text-sm md:text-base font-prose leading-relaxed">
                        {selectedEntry.body.map((paragraph, index) => (
                          <p key={index} className="text-foreground/90">
                            {paragraph}
                          </p>
                        ))}
                      </div>
                    </article>
                  ) : (
                    <div className="text-sm text-muted-foreground">Select an entry to read.</div>
                  )}
                </ScrollArea>
              </div>
            </TabsContent>

            <TabsContent value="party" className="mt-4">
              <Card className="bg-card/70 border border-border/60">
                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold tracking-wide">Companions</h3>
                    <Badge variant="outline" className="text-[11px]">
                      {knownCompanions.length}
                    </Badge>
                  </div>
                  <Separator className="bg-border/40" />

                  {knownCompanions.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      You haven’t met any companions yet.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {knownCompanions.map((c) => {
                        const name = getCompanionName(c.id);
                        const isActive = state.activeCompanions.includes(c.id);
                        return (
                          <Card key={c.id} className="bg-background/50 border border-border/50">
                            <div className="p-3 space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <div className="text-sm font-medium">{name}</div>
                                {isActive ? (
                                  <Badge variant="secondary" className="text-[11px]">
                                    In Party
                                  </Badge>
                                ) : (
                                  <Badge variant="outline" className="text-[11px]">
                                    Away
                                  </Badge>
                                )}
                              </div>

                              <div className="text-xs text-muted-foreground">
                                Approval: <span className="text-foreground/80">{formatApproval(c.approval)}</span>
                                <span className="text-muted-foreground"> ({c.approval})</span>
                              </div>

                              <div className="text-xs text-muted-foreground">
                                Loyalty: <span className="text-foreground/80">{c.loyalty}</span>
                              </div>
                            </div>
                          </Card>
                        );
                      })}
                    </div>
                  )}
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="log" className="mt-4">
              <div className="flex items-center justify-between gap-3 mb-3">
                <div>
                  <div className="text-sm font-semibold tracking-wide">Conversation History</div>
                  <div className="text-xs text-muted-foreground">
                    Your latest dialogue and choices (saved).
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => dispatch({ type: 'CLEAR_DIALOGUE_LOG' })}
                >
                  Clear
                </Button>
              </div>

              <Card className="bg-card/70 border border-border/60">
                <ScrollArea className="h-[60vh] pr-4">
                  <div className="p-4 space-y-3">
                    {log.length === 0 ? (
                      <p className="text-sm text-muted-foreground">No dialogue logged yet.</p>
                    ) : (
                      log.map((entry) => {
                        if (entry.kind === 'choice') {
                          return (
                            <div key={entry.id} className="text-sm">
                              <span className="text-muted-foreground">You: </span>
                              <span className="text-foreground/90">{entry.text}</span>
                            </div>
                          );
                        }

                        if (entry.kind === 'system') {
                          return (
                            <div key={entry.id} className="text-xs text-muted-foreground italic">
                              {entry.text}
                            </div>
                          );
                        }

                        return (
                          <div key={entry.id} className="text-sm">
                            <span className="text-foreground font-medium">{entry.speaker}:</span>{' '}
                            <span className="text-foreground/90 whitespace-pre-line">{entry.text}</span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </ScrollArea>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}
