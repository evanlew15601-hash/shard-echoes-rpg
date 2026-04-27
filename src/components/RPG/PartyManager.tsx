import React from 'react';
import { useGame } from './GameProvider';
import { MAX_ACTIVE_COMPANIONS } from '@/engine/state/gameState';
import type { CompanionId } from '@/engine/state/gameState';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Users, X, Sword, Lock, CheckCircle2 } from 'lucide-react';

interface PartyManagerProps {
  onClose: () => void;
}

export function PartyManager({ onClose }: PartyManagerProps) {
  const { state, dispatch } = useGame();
  const maxActiveCompanions = MAX_ACTIVE_COMPANIONS;

  const companionDefinitions: Array<{
    id: CompanionId;
    name: string;
    role: string;
    description: string;
    loyalty: number;
    approval: number;
    known: boolean;
  }> = [
    {
      id: 'kael',
      name: 'Kael',
      role: 'Emberguard Scout',
      description:
        'A wounded knight of a fallen order who has seen the Sundering Echo up close.',
      loyalty: state.companionKaelLoyalty,
      approval: state.companionKaelApproval,
      known: state.storyFlags.kaelJoined === true
    },
    {
      id: 'lyra',
      name: 'Lyra',
      role: 'Forest Scout',
      description:
        'A watchful archer who knows every path and shadow in the valley.',
      loyalty: state.companionLyraLoyalty,
      approval: state.companionLyraApproval,
      known: state.storyFlags.lyraJoined === true || state.storyFlags.lyraMet === true
    },
    {
      id: 'thorn',
      name: 'Thorn',
      role: 'Grove Guardian',
      description:
        'A quiet guardian of ancient groves, more at home with spirits than people.',
      loyalty: state.companionThornLoyalty,
      approval: state.companionThornApproval,
      known: state.storyFlags.thornJoined === true || state.storyFlags.thornMet === true
    }
  ];

  const knownCompanions = companionDefinitions.filter(c => c.known);
  const activeCompanions = knownCompanions.filter(c =>
    state.activeCompanions.includes(c.id)
  );
  const availableCompanions = knownCompanions.filter(
    c => !state.activeCompanions.includes(c.id)
  );

  const canAddMore = state.activeCompanions.length < maxActiveCompanions;

  const benchedFlag = (id: CompanionId) => `${id}Benched` as const;

  const addToParty = (id: CompanionId) => {
    if (!canAddMore) {
      const toRemove = state.activeCompanions[0];
      if (toRemove) {
        dispatch({ type: 'REMOVE_COMPANION', companion: toRemove });
        // Bench the companion we displaced so the bridge effect doesn't re-add them.
        dispatch({
          type: 'SET_STORY_FLAG',
          flag: benchedFlag(toRemove),
          value: true,
        });
      }
    }

    dispatch({ type: 'ADD_COMPANION', companion: id });
    // Clear any prior bench flag so the player's choice persists across scenes.
    dispatch({ type: 'SET_STORY_FLAG', flag: benchedFlag(id), value: false });
  };

  const removeFromParty = (id: CompanionId) => {
    dispatch({ type: 'REMOVE_COMPANION', companion: id });
    // Persist the benching decision so traveling/reloading doesn't auto-readd.
    dispatch({ type: 'SET_STORY_FLAG', flag: benchedFlag(id), value: true });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="game-screen atmospheric-background floating-particles">
        <div className="game-background">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/15 via-background/25 to-background/95" />
        </div>
        <div className="game-vignette" />
        <div className="game-letterbox" />

        <div className="game-content max-w-4xl w-full px-4 py-8">
          <Card className="card-scene">
            <div className="p-4 md:p-6 lg:p-8 space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Users className="w-4 h-4 text-primary" />
                    <h2 className="heading-scene text-primary">
                      Party Management
                    </h2>
                  </div>
                  <p className="body-ui text-muted-foreground max-w-xl">
                    Your companions travel with you, lending their skills and
                    perspectives. You can have up to{' '}
                    <span className="font-semibold">{maxActiveCompanions}</span>{' '}
                    active companions at a time. Others remain in the valley and
                    can rejoin you later.
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={onClose}
                  className="flex-shrink-0"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              {/* Kael party slot indicator — reflects registration + party state in real time */}
              {(() => {
                const kaelJoined = state.storyFlags.kaelJoined === true;
                const kaelActive = state.activeCompanions.includes('kael');
                const partyFull =
                  state.activeCompanions.length >= maxActiveCompanions;
                const canSelect = kaelJoined && (kaelActive || !partyFull);

                let statusLabel: string;
                let StatusIcon = Lock;
                let statusTone = 'text-muted-foreground';
                if (!kaelJoined) {
                  statusLabel = 'Not yet joined';
                } else if (kaelActive) {
                  statusLabel = 'In active party';
                  StatusIcon = CheckCircle2;
                  statusTone = 'text-primary';
                } else if (partyFull) {
                  statusLabel = 'Party full';
                  StatusIcon = Lock;
                } else {
                  statusLabel = 'Available to deploy';
                  StatusIcon = Sword;
                  statusTone = 'text-accent';
                }

                const onToggle = () => {
                  if (!kaelJoined) return;
                  if (kaelActive) {
                    removeFromParty('kael');
                  } else if (!partyFull) {
                    dispatch({ type: 'ADD_COMPANION', companion: 'kael' });
                  }
                };

                return (
                  <Card
                    className={`p-3 md:p-4 bg-background/60 border ${
                      kaelActive
                        ? 'border-primary/40'
                        : kaelJoined
                          ? 'border-accent/30'
                          : 'border-border/40 opacity-70'
                    }`}
                    aria-label="Kael party slot"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-md bg-card/70 ${statusTone}`}
                        aria-hidden="true"
                      >
                        <StatusIcon className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">Kael</span>
                          <Badge variant="secondary" className="text-[10px]">
                            Emberguard Scout
                          </Badge>
                        </div>
                        <p className={`text-[11px] ${statusTone}`}>
                          {statusLabel}
                        </p>
                      </div>
                      <Button
                        variant={kaelActive ? 'outline' : 'dialogue'}
                        size="sm"
                        className="text-[10px]"
                        onClick={onToggle}
                        disabled={!canSelect}
                        aria-disabled={!canSelect}
                      >
                        {kaelActive ? 'Remove' : 'Deploy'}
                      </Button>
                    </div>
                  </Card>
                );
              })()}
              {knownCompanions.length === 0 ? (
                <p className="body-ui text-muted-foreground">
                  You have not yet recruited any companions. Help those you meet
                  in Thornwall Valley to gain allies for the road ahead.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                  {/* Active companions */}
                  <Card className="bg-card/90 border-primary/30">
                    <div className="p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="heading-ui text-primary">
                          Active Party
                        </h3>
                        <Badge variant="outline" className="text-[10px] md:text-xs">
                          {activeCompanions.length}/{maxActiveCompanions}
                        </Badge>
                      </div>
                      {activeCompanions.length === 0 ? (
                        <p className="text-xs md:text-sm text-muted-foreground">
                          No companions are currently traveling with you.
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {activeCompanions.map(companion => (
                            <Card
                              key={companion.id}
                              className="p-3 bg-background/60 border-border/40"
                            >
                              <div className="flex items-start gap-3">
                                <div className="flex-1 space-y-1">
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm font-medium">
                                      {companion.name}
                                    </span>
                                    <Badge variant="secondary" className="text-[10px]">
                                      {companion.role}
                                    </Badge>
                                  </div>
                                  <p className="text-[11px] text-muted-foreground">
                                    {companion.description}
                                  </p>
                                  <div className="space-y-1">
                                    <div className="flex items-center justify-between text-[10px]">
                                      <span className="text-muted-foreground">
                                        Loyalty
                                      </span>
                                      <span className="text-foreground">
                                        {companion.loyalty}
                                      </span>
                                    </div>
                                    <Progress
                                      value={companion.loyalty}
                                      className="h-1.5"
                                    />
                                  </div>
                                  <div className="text-[10px] text-muted-foreground">
                                    Approval: <span className="text-foreground">{companion.approval}</span>
                                  </div>
                                </div>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="text-[10px]"
                                  onClick={() => removeFromParty(companion.id)}
                                >
                                  Remove
                                </Button>
                              </div>
                            </Card>
                          ))}
                        </div>
                      )}
                    </div>
                  </Card>

                  {/* Available companions */}
                  <Card className="bg-card/90 border-border/40">
                    <div className="p-4 space-y-3">
                      <h3 className="heading-ui text-accent">
                        Available Allies
                      </h3>
                      {availableCompanions.length === 0 ? (
                        <p className="text-xs md:text-sm text-muted-foreground">
                          All known companions are currently in your party.
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {availableCompanions.map(companion => (
                            <Card
                              key={companion.id}
                              className="p-3 bg-background/60 border-border/40"
                            >
                              <div className="flex items-start gap-3">
                                <div className="flex-1 space-y-1">
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm font-medium">
                                      {companion.name}
                                    </span>
                                    <Badge variant="outline" className="text-[10px]">
                                      {companion.role}
                                    </Badge>
                                  </div>
                                  <p className="text-[11px] text-muted-foreground">
                                    {companion.description}
                                  </p>
                                  <div className="space-y-1">
                                    <div className="flex items-center justify-between text-[10px]">
                                      <span className="text-muted-foreground">
                                        Loyalty
                                      </span>
                                      <span className="text-foreground">
                                        {companion.loyalty}
                                      </span>
                                    </div>
                                    <Progress
                                      value={companion.loyalty}
                                      className="h-1.5"
                                    />
                                  </div>
                                  <div className="text-[10px] text-muted-foreground">
                                    Approval: <span className="text-foreground">{companion.approval}</span>
                                  </div>
                                </div>
                                <Button
                                  variant="dialogue"
                                  size="sm"
                                  className="text-[10px]"
                                  onClick={() => addToParty(companion.id)}
                                >
                                  {canAddMore ? 'Add' : 'Replace'}
                                </Button>
                              </div>
                            </Card>
                          ))}
                        </div>
                      )}
                    </div>
                  </Card>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}