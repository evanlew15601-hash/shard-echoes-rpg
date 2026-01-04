import React from 'react';
import { useGame } from './GameProvider';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Users, X } from 'lucide-react';

interface PartyManagerProps {
  onClose: () => void;
}

export function PartyManager({ onClose }: PartyManagerProps) {
  const { state, dispatch } = useGame();
  const maxActiveCompanions = 2;

  const companionDefinitions = [
    {
      id: 'kael',
      name: 'Kael',
      role: 'Emberguard Scout',
      description:
        'A wounded knight of a fallen order who has seen the Sundering Echo up close.',
      loyalty: state.companionKaelLoyalty,
      known: state.storyFlags.kaelJoined === true
    },
    {
      id: 'lyra',
      name: 'Lyra',
      role: 'Forest Scout',
      description:
        'A watchful archer who knows every path and shadow in the valley.',
      loyalty: state.companionLyraLoyalty,
      known: state.storyFlags.lyraMet === true
    },
    {
      id: 'thorn',
      name: 'Thorn',
      role: 'Grove Guardian',
      description:
        'A quiet guardian of ancient groves, more at home with spirits than people.',
      loyalty: state.companionThornLoyalty,
      known: state.storyFlags.thornMet === true
    }
  ];

  const knownCompanions = companionDefinitions.filter(c => c.known);
  const activeCompanions = knownCompanions.filter(c =>
    state.activeCompanions.includes(c.id)
  );
  const availableCompanions = knownCompanions.filter(
    c => !state.activeCompanions.includes(c.id)
  );

  const canAddMore = activeCompanions.length < maxActiveCompanions;

  const addToParty = (id: string) => {
    if (!canAddMore) return;
    dispatch({ type: 'ADD_COMPANION', companion: id });
  };

  const removeFromParty = (id: string) => {
    dispatch({ type: 'REMOVE_COMPANION', companion: id });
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

              {knownCompanions.length === 0 ? (
                <p className="body-ui text-muted-foreground">
                  You have not yet recruited any companions. Help those you meet
                  in Thornwall Valley to gain allies for the road ahead.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                  {/* Active companions */}
                  <Card className="bg-card/95 border border-border/70">
                    <div className="p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="heading-ui text-primary">
                          Active Party
                        </h3>
                        <Badge variant="outline" className="text-[0.7rem] md:text-xs">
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
                              className="p-3 bg-card/80 border border-border/60"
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
                  <Card className="bg-card/95 border border-border/70">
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
                              className="p-3 bg-card/80 border border-border/60"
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
                                </div>
                                <Button
                                  variant="dialogue"
                                  size="sm"
                                  className="text-[10px]"
                                  onClick={() => addToParty(companion.id)}
                                  disabled={!canAddMore}
                                >
                                  {canAddMore ? 'Add' : 'Party Full'}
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