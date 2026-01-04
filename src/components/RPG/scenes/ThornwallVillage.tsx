import React from 'react';
import { useGame } from '../GameProvider';
import { EmbervaleYamlScene } from '../EmbervaleYamlScene';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import sceneVillage from '@/assets/scene-emberforge.jpg';

export function ThornwallVillage() {
  const { state, dispatch } = useGame();

  const villageQuestComplete =
    state.storyFlags.villageQuestComplete === true ||
    state.storyFlags['village-quest-completed'] === true ||
    state.completedScenes.includes('village-quest');
  const exposedCorruption = state.storyFlags.exposedCorruption === true;
  const offeredRedemption = state.storyFlags.offeredRedemption === true;
  const demandedCompensation =
    state.storyFlags.villageQuestCompensationSuccess !== undefined;
  const woundrootSealed = state.storyFlags.woundrootSealed === true;
  const woundrootHarnessed = state.storyFlags.woundrootHarnessed === true;
  const woundrootUntouched = state.storyFlags.woundrootUntouched === true;
  const learnedHermitWisdom =
    state.storyFlags['learned-hermit-wisdom'] === true;
  const declinedHermitWisdom =
    state.storyFlags['declined-hermit-wisdom'] === true;
  const worldMapUnlocked =
    state.storyFlags.worldMapUnlocked === true ||
    state.storyFlags['tutorial-completed'] === true;

  return (
    <div className="game-screen atmospheric-background">
      {/* Village Background */}
      <div className="game-background">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-70"
          style={{ backgroundImage: `url(${sceneVillage})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-background/20 to-background/95" />
      </div>

      {/* Floating Motes */}
      <div className="floating-particles opacity-40" />

      {/* Cinematic framing */}
      <div className="game-vignette" />
      <div className="game-letterbox" />

      {/* Scene Description & Status Overview */}
      <div className="game-content pt-24 pb-32">
        <div className="fantasy-border">
          <Card className="card-scene max-w-4xl mx-auto">
            <div className="p-8 space-y-6">
              <div className="text-center space-y-4">
                <h1 className="heading-scene cinematic-text text-primary">
                  Thornwall Village
                </h1>
                <div className="w-48 h-1 bg-gradient-mystical mx-auto rounded-full" />
                <p className="text-sm font-fantasy text-accent/80 italic">
                  "A frontier settlement holding ancient secrets"
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                <Card className="p-4 bg-card/60 border-border/30">
                  <h3 className="heading-ui text-primary">Available Locations</h3>
                  <div className="space-y-2 mt-2">
                    <Badge variant="outline" className="text-xs">
                      Blacksmith Forge
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      Guard Post
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      The Weathered Stag Inn
                    </Badge>
                  </div>
                </Card>

                <Card className="p-4 bg-card/60 border-border/30">
                  <h3 className="heading-ui text-accent">Village Status</h3>
                  <div className="space-y-1 mt-2 text-xs text-muted-foreground">
                    <p>Population: ~200</p>
                    <p>
                      Threat Level:{' '}
                      {woundrootSealed && villageQuestComplete
                        ? 'Lowered (fortress wound sealed, roads safer)'
                        : woundrootHarnessed
                        ? 'Unstable (power drawn from the wound)'
                        : 'Moderate'}
                    </p>
                    <p>
                      Trade Status:{' '}
                      {exposedCorruption
                        ? 'Stabilizing (corruption exposed)'
                        : offeredRedemption
                        ? 'Rebuilding trust'
                        : demandedCompensation
                        ? 'Uneasy (whispers in the marketplace)'
                        : 'Cautious'}
                    </p>
                    {(learnedHermitWisdom || declinedHermitWisdom) && (
                      <p>
                        Guidance:{' '}
                        {learnedHermitWisdom
                          ? 'Hermit’s wisdom shaping local decisions'
                          : 'A mountain sage watches and waits'}
                      </p>
                    )}
                  </div>
                </Card>

                <Card className="p-4 bg-card/60 border-border/30">
                  <h3 className="heading-ui text-secondary">Your Standing</h3>
                  <div className="space-y-1 mt-2 text-xs text-muted-foreground">
                    <p>
                      Reputation:{' '}
                      {state.factionEmberguard > 10
                        ? 'Trusted'
                        : villageQuestComplete
                        ? 'Known'
                        : 'Unknown'}
                    </p>
                    <p>
                      Influence:{' '}
                      {state.moralityScore > 50 ? 'Positive' : 'Neutral'}
                    </p>
                    {villageQuestComplete && (
                      <p>
                        Role:{' '}
                        {exposedCorruption
                          ? 'Investigator who brought justice'
                          : offeredRedemption
                          ? 'Mediator who sought redemption'
                          : demandedCompensation
                          ? 'Pragmatic fixer'
                          : 'Defender of Thornwall'}
                      </p>
                    )}
                    {learnedHermitWisdom && (
                      <p>Philosophy: Guided by the hermit’s insight</p>
                    )}
                    {declinedHermitWisdom && !learnedHermitWisdom && (
                      <p>Philosophy: Chooses burdens carefully</p>
                    )}
                  </div>
                </Card>
              </div>

              {worldMapUnlocked && (
                <div className="text-center">
                  <Button
                    variant="outline"
                    onClick={() =>
                      dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' })
                    }
                    className="mt-4"
                  >
                    Open World Map
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* YAML-driven dialogue and choices */}
      <EmbervaleYamlScene sceneId="thornwall-village" />
    </div>
  );
}