import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useGame } from './GameProvider';
import {
  embervaleCodexEntries,
  type CodexCategory,
  type CodexEntry,
} from '@/game-content/embervale/codex';

interface ArchivesLoreDialogProps {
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

export function ArchivesLoreDialog({ open, onOpenChange }: ArchivesLoreDialogProps) {
  const { state } = useGame();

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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl w-[min(92vw,72rem)] p-0 bg-card/95 border-primary/30 shadow-deep">
        <div className="p-6 md:p-8">
          <DialogHeader className="space-y-2">
            <DialogTitle className="font-decorative text-xl md:text-2xl">
              Archives &amp; Lore
            </DialogTitle>
            <p className="text-sm text-muted-foreground">
              Recovered notes, Concord charters, and the names people whisper when the wards hum.
            </p>
          </DialogHeader>

          <Separator className="my-5 bg-border/50" />

          <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-6">
            <ScrollArea className="h-[60vh] pr-3">
              {visibleEntries.length === 0 ? (
                <div className="text-sm text-muted-foreground">
                  No entries unlocked yet.
                  <div className="mt-2 text-xs">
                    Start a new game to receive the Concord primer, then uncover more lore through exploration.
                  </div>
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
                                  'w-full justify-start h-auto px-3 py-2 text-left font-fantasy',
                                  selectedEntryId === entry.id &&
                                    'bg-primary/15 text-primary border border-primary/30',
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
                    <h2 className="font-decorative text-2xl md:text-3xl text-foreground">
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
                <div className="text-sm text-muted-foreground">
                  Select an entry to read.
                </div>
              )}
            </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
