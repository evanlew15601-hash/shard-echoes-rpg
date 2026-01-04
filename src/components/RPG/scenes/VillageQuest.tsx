import React from 'react';
import { useGame } from '../GameProvider';
import { EmbervaleYamlScene } from '../EmbervaleYamlScene';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import sceneVillageQuest from '@/assets/scene-awakening.jpg';
import { questIds } from '@/game-content/embervale/quests/questIds';
import { getQuestProgress } from '@/engine/narrative/quests';

export function VillageQuest() {
  const { state } = useGame();

  const evidenceFlags = [
    state.storyFlags.villageEvidenceWitness === true,
    state.storyFlags.villageEvidenceTracks === true,
    state.storyFlags.villageEvidenceCorruption === true,
  ];
  const evidenceCount = evidenceFlags.filter(Boolean).length;
  const progressPercent = (evidenceCount / 3) * 100;

  const questProgress = getQuestProgress(state, questIds.VILLAGE_INVESTIGATION);
  const isInvestigationStage = questProgress?.currentStageId === 'investigation';
  const showInvestigationTutorial =
    isInvestigationStage && state.storyFlags['seenInvestigationTutorial'] !== true;

  const villageQuestComplete =
    state.storyFlags.villageQuestComplete === true ||
    state.storyFlags['village-quest-completed'] === true ||
    state.completedScenes.includes('village-quest');
  const exposedCorruption = state.storyFlags.exposedCorruption === true;
  const offeredRedemption = state.storyFlags.offeredRedemption === true;
  const demandedCompensation =
    state.storyFlags.villageQuestCompensationSuccess !== undefined;

  return (
    <div className="game-screen atmospheric-background floating-particles">
      {/* Quest Background */}
      <div className="game-background">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-55 parallax-layer-1 pixel-perfect"
          style={{ backgroundImage: `url(${sceneVillageQuest})` }}
        />
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 parallax-layer-2"
          style={{
            backgroundImage: `url(${sceneVillageQuest})`,
            filter: 'blur(2px) contrast(1.2) saturate(1.1)',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-secondary/20 via-background/25 to-background/90" />
      </div>

      {/* Cinematic framing */}
      <div className="game-vignette" />
      <div className="game-letterbox" />

      {/* Quest Progress Indicator */}
      <div className="fixed top-20 left-4 z-30">
        <Card className="bg-card/90 backdrop-blur-sm border-primary/20 p-4 min-w-[220px] space-y-3">
          <h3 className="heading-ui mb-1">Village Investigation</h3>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span>Evidence Progress</span>
              <span>{Math.round(progressPercent)}%</span>
            </div>
            <Progress value={progressPercent} className="h-2" />
          </div>

          <div className="space-y-1">
            <h4 className="text-xs font-medium text-muted-foreground">
              Evidence Collected:
            </h4>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div
                  className={`w-2 h-2 rounded-full ${
                    state.storyFlags.villageEvidenceWitness ? 'bg-primary' : 'bg-muted'
                  }`}
                />
                <span className="text-xs">Witness Testimony</span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className={`w-2 h-2 rounded-full ${
                    state.storyFlags.villageEvidenceTracks ? 'bg-primary' : 'bg-muted'
                  }`}
                />
                <span className="text-xs">Physical Evidence</span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className={`w-2 h-2 rounded-full ${
                    state.storyFlags.villageEvidenceCorruption ? 'bg-primary' : 'bg-muted'
                  }`}
                />
                <span className="text-xs">Magical Analysis</span>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-border/20 space-y-1 text-xs text-muted-foreground">
            <h4 className="font-medium">Outcome Trend:</h4>
            {villageQuestComplete ? (
              <div className="flex flex-wrap gap-1">
                <Badge variant="outline" className="text-[10px]">
                  {exposedCorruption
                    ? 'Justice Delivered'
                    : offeredRedemption
                    ? 'Redemption Offered'
                    : demandedCompensation
                    ? 'Compensation Secured'
                    : 'Case Resolved'}
                </Badge>
              </div>
            ) : (
              <p>Follow leads to uncover the truth behind the attacks.</p>
            )}
          </div>
        </Card>
      </div>

      {/* Scene Description & Tutorial */}
      <div className="game-content pt-24 pb-32">
        <div className="fantasy-border">
          <Card className="card-scene max-w-4xl mx-auto border-secondary/30">
            <div className="p-8 space-y-6">
              <div className="text-center space-y-4">
                <h1 className="heading-scene cinematic-text text-secondary">
                  Village Investigation
                </h1>
                <div className="w-40 h-1 bg-gradient-to-r from-secondary via-primary to-secondary mx-auto rounded-full" />
                <p className="text-sm font-fantasy text-secondary/80 italic">
                  "Uncover the truth behind the attacks."
                </p>
              </div>

              {showInvestigationTutorial && (
                <div className="bg-secondary/10 rounded-lg p-4 border border-secondary/20">
                  <h3 className="heading-ui text-secondary mb-2">
                    Tutorial: Investigation Skills
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Each investigation choice trains different skills that will be
                    useful throughout your journey.
                    <span className="text-secondary font-semibold">
                      {' '}
                      Charm
                    </span>{' '}
                    helps with social interactions,
                    <span className="text-primary font-semibold">
                      {' '}
                      Insight
                    </span>{' '}
                    reveals hidden information, and
                    <span className="text-accent font-semibold">
                      {' '}
                      Arcana
                    </span>{' '}
                    unlocks shard-related abilities.
                  </p>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* YAML-driven narrative */}
      <EmbervaleYamlScene sceneId="village-quest" />
    </div>
  );
}