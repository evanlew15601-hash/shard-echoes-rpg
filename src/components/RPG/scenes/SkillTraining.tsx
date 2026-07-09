import React, { useEffect, useState } from 'react';
import { DialogueSystem } from '../DialogueSystem';
import { useGame } from '../GameProvider';
import {
  SceneLayout,
  SceneSidebarCard,
  SceneCardGrid,
  SceneCardButton,
} from './SceneLayout';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Sword, Eye, Heart, Zap, Users } from 'lucide-react';
import sceneTraining from '@/assets/scene-emberforge.jpg';
import { questIds } from '@/game-content/embervale/quests/questIds';

export function SkillTraining() {
  const { state, dispatch } = useGame();
  const [trainingPhase, setTrainingPhase] = useState<'selection' | 'training' | 'completion'>('selection');
  const [selectedSkill, setSelectedSkill] = useState<keyof typeof state.skills | null>(null);
  const [trainingProgress, setTrainingProgress] = useState(0);
  // Per-visit fatigue: prevents spamming training in a single sitting.
  // Basic = 1 stamina, Advanced = 2, Master = 3. Cap is 3 per visit; leaving
  // the scene (unmount) naturally resets it.
  const MAX_STAMINA = 3;
  const [staminaUsed, setStaminaUsed] = useState(0);
  const staminaLeft = MAX_STAMINA - staminaUsed;

  // Mark this as a side-quest style path and start the Training Grounds quest when first entered
  useEffect(() => {
    if (state.storyFlags.trainingQuestStarted !== true) {
      dispatch({
        type: 'SET_STORY_FLAG',
        flag: 'trainingQuestStarted',
        value: true
      });
    }

    if (
      !state.quests.active.some((q) => q.questId === questIds.TRAINING_GROUNDS) &&
      !state.quests.completed.includes(questIds.TRAINING_GROUNDS)
    ) {
      dispatch({
        type: 'START_QUEST',
        questId: questIds.TRAINING_GROUNDS,
        initialStageId: 'briefing',
      });
    }
  }, [
    state.storyFlags.trainingQuestStarted,
    state.quests.active,
    state.quests.completed,
    dispatch,
  ]);

  const skillInfo = {
    combat: {
      name: 'Combat',
      icon: Sword,
      description: 'Master of weapons and battle tactics. Higher combat skill increases damage and unlocks powerful attack options.',
      trainer: 'Master Bronson',
      location: 'Blacksmith Forge'
    },
    charm: {
      name: 'Charm',
      icon: Heart,
      description: 'The art of persuasion and social influence. Charm opens dialogue options and helps recruit allies.',
      trainer: 'Innkeeper Marta',
      location: 'The Weathered Stag'
    },
    insight: {
      name: 'Insight',
      icon: Eye,
      description: 'Perception and wisdom. Insight reveals hidden information and unlocks investigation options.',
      trainer: 'Elder Thane',
      location: 'Village Library'
    },
    stealth: {
      name: 'Stealth',
      icon: Users,
      description: 'Moving unseen and avoiding conflict. Stealth provides escape options and secret pathways.',
      trainer: 'Scout Lyra',
      location: 'Forest Outpost'
    },
    arcana: {
      name: 'Arcana',
      icon: Zap,
      description: 'Understanding of shard magic and ancient mysteries. Arcana unlocks magical abilities and shard manipulation.',
      trainer: 'Hermit Sage',
      location: 'Hidden Grove'
    }
  };

  const handleChoice = (choiceId: string) => {
    if (trainingPhase === 'selection') {
      if (choiceId.startsWith('train-')) {
        const skill = choiceId.replace('train-', '') as keyof typeof state.skills;
        setSelectedSkill(skill);
        setTrainingPhase('training');
      } else if (choiceId === 'return-village') {
        dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' });
      }
    } else if (trainingPhase === 'training') {
      if (choiceId === 'practice-basic') {
        if (staminaLeft < 1) return;
        trainSkill(5);
        setStaminaUsed((s) => s + 1);
      } else if (choiceId === 'practice-advanced') {
        if (staminaLeft < 2) return;
        trainSkill(10, 10); // Cost 10 skill points
        setStaminaUsed((s) => s + 2);
      } else if (choiceId === 'practice-master') {
        if (staminaLeft < 3) return;
        trainSkill(20, 25); // Cost 25 skill points
        setStaminaUsed((s) => s + 3);
      } else if (choiceId === 'finish-training') {
        setTrainingPhase('completion');
      }
    } else if (trainingPhase === 'completion') {
      if (choiceId === 'return-village') {
        dispatch({
          type: 'SET_STORY_FLAG',
          flag: 'trainingQuestComplete',
          value: true
        });
        dispatch({
          type: 'ADVANCE_QUEST_STAGE',
          questId: questIds.TRAINING_GROUNDS,
          stageId: 'resolution',
        });
        dispatch({
          type: 'COMPLETE_QUEST',
          questId: questIds.TRAINING_GROUNDS,
        });
        // Do not mark the training grounds as a completed scene so it remains revisitable.
        dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' });
      }
    }
  };

  const trainSkill = (improvement: number, cost: number = 0) => {
    if (!selectedSkill || state.skillPoints < cost) return;
    
    const before = state.skills[selectedSkill];
    const after = Math.min(100, before + improvement);

    dispatch({ type: 'ADJUST_SKILL', skill: selectedSkill, value: improvement });
    if (cost > 0) {
      // Spend actual skill points from the pool
      dispatch({ type: 'ADJUST_SKILL_POINTS', value: -cost });
    }
    
    setTrainingProgress((prev) => {
      const next = Math.min(100, prev + improvement * 2);
      if (next >= 80) {
        setTrainingPhase('completion');
      }
      return next;
    });

    // Store the most recent change in story flags so later scenes can reference it
    dispatch({
      type: 'SET_STORY_FLAG',
      flag: 'lastTrainingSummary',
      value: `Your ${skillInfo[selectedSkill].name} skill rose from ${before} to ${after}.`
    });
  };

  const getSceneContent = () => {
    switch (trainingPhase) {
      case 'selection':
        return {
          speaker: 'Training Master',
          background: 'Skill Development Coordinator',
          text: 'Welcome to the village training grounds. Pick a skill above to begin a session, or leave when you are ready.',
          choices: [
            {
              id: 'return-village',
              text: 'Open the world map.',
              type: 'default' as const,
            },
          ],
        };

      case 'training': {
        const skill = skillInfo[selectedSkill!];
        const canAdvanced = state.skillPoints >= 10 && staminaLeft >= 2;
        const canMaster = state.skillPoints >= 25 && staminaLeft >= 3;
        const canBasic = staminaLeft >= 1;
        const fatigueNote =
          staminaLeft <= 0
            ? ' You are spent — leave and rest before training again.'
            : ` Stamina remaining: ${staminaLeft}/${MAX_STAMINA}.`;
        return {
          speaker: skill.trainer,
          background: skill.location,
          text: `"Welcome to my training program for ${skill.name}. ${skill.description} I offer different levels of instruction based on your commitment and available resources."${fatigueNote}`,
          choices: [
            {
              id: 'practice-basic',
              text: `Basic Practice (+5 skill, Free, 1 stamina)${!canBasic ? ' — Too fatigued' : ''}`,
              type: 'default' as const,
              disabled: !canBasic
            },
            {
              id: 'practice-advanced',
              text: `Advanced Training (+10 skill, 10 points, 2 stamina)${state.skillPoints < 10 ? ` — Requires 10 skill points (you have ${state.skillPoints})` : staminaLeft < 2 ? ' — Too fatigued' : ''}`,
              type: 'insight' as const,
              disabled: !canAdvanced
            },
            {
              id: 'practice-master',
              text: `Master Class (+20 skill, 25 points, 3 stamina)${state.skillPoints < 25 ? ` — Requires 25 skill points (you have ${state.skillPoints})` : staminaLeft < 3 ? ' — Too fatigued' : ''}`,
              type: 'shard' as const,
              disabled: !canMaster
            },
            {
              id: 'finish-training',
              text: 'Finish training session.',
              type: 'default' as const
            }
          ]
        };
      }

      case 'completion': {
        const summary =
          typeof state.storyFlags.lastTrainingSummary === 'string'
            ? state.storyFlags.lastTrainingSummary
            : '';
        return {
          speaker: skillInfo[selectedSkill!].trainer,
          text: `"Excellent work! Your ${skillInfo[selectedSkill!].name} skills have improved significantly. ${summary} Remember to practice what you've learned in real situations. The village is always safer with capable individuals like yourself."`,
          choices: [
            {
              id: 'return-village',
              text: 'Open the world map.',
              type: 'default' as const
            }
          ]
        };
      }

      default:
        return {
          speaker: 'Narrator',
          text: 'Training complete.',
          choices: []
        };
    }
  };

  const sceneContent = getSceneContent();

  const sidebar = (
    <SceneSidebarCard title="Current Skills">
      <div className="space-y-3">
        {Object.entries(skillInfo).map(([key, info]) => {
          const Icon = info.icon;
          const skillValue = state.skills[key as keyof typeof state.skills];

          return (
            <div key={key} className="space-y-1">
              <div className="flex items-center gap-2">
                <Icon className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">{info.name}</span>
                <Badge variant="outline" className="text-xs ml-auto">
                  {skillValue}/100
                </Badge>
              </div>
              <Progress value={skillValue} className="h-2" />
            </div>
          );
        })}
      </div>

      {selectedSkill && trainingPhase === 'training' && (
        <div className="mt-4 p-3 bg-primary/10 rounded-lg border border-primary/20">
          <h4 className="text-sm font-medium text-primary">Training Progress</h4>
          <Progress value={trainingProgress} className="h-2 mt-2" />
          <p className="text-xs text-muted-foreground mt-1">
            {trainingProgress}% complete
          </p>
        </div>
      )}
    </SceneSidebarCard>
  );

  return (
      <SceneLayout
        backgroundImage={sceneTraining}
        title="Village Training Grounds"
        subtitle="Hone your abilities with expert guidance"
        sidebar={sidebar}
        footer={(
          <DialogueSystem
            speaker={sceneContent.speaker}
            text={sceneContent.text}
            choices={sceneContent.choices.length > 0 ? sceneContent.choices : [
              {
                id: '__fallback_worldmap',
                text: 'Open the world map.',
                type: 'default' as const,
                disabled:
                  !(state.storyFlags.worldMapUnlocked === true || state.storyFlags['tutorial-completed'] === true),
              },
              {
                id: '__fallback_menu',
                text: 'Return to the main menu.',
                type: 'default' as const,
              },
            ]}
            background={sceneContent.background}
            onChoice={(choiceId) => {
              if (choiceId === '__fallback_menu') {
                dispatch({ type: 'SET_GAME_PHASE', phase: 'menu' });
                return;
              }
              if (choiceId === '__fallback_worldmap') {
                if (state.storyFlags.worldMapUnlocked === true || state.storyFlags['tutorial-completed'] === true) {
                  dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' });
                }
                return;
              }
              if (choiceId === '__fallback_thornwall') {
                dispatch({ type: 'UNLOCK_SCENE', scene: 'thornwall-village' });
                dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' });
                return;
              }
              handleChoice(choiceId);
            }}
          />
        )}
      >
        {trainingPhase === 'selection' && (
          <SceneCardGrid>
            {Object.entries(skillInfo).map(([key, info]) => {
              const Icon = info.icon;
              const skillKey = key as keyof typeof state.skills;
              const skillValue = state.skills[skillKey];

              return (
                <SceneCardButton
                  key={key}
                  onClick={() => {
                    setSelectedSkill(skillKey);
                    setTrainingPhase('training');
                  }}
                >
                  <div className="space-y-1.5 sm:space-y-2">
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-primary shrink-0" />
                      <h3 className="font-decorative font-semibold text-xs sm:text-sm leading-tight">{info.name}</h3>
                      <Badge variant="outline" className="text-[9px] sm:text-[10px] ml-auto px-1.5">{skillValue}</Badge>
                    </div>
                    <Progress value={skillValue} className="h-1.5" />
                    <p className="text-[10px] sm:text-[11px] leading-tight text-accent">{info.trainer}</p>
                  </div>
                </SceneCardButton>
              );
            })}
          </SceneCardGrid>
        )}

        {trainingPhase === 'training' && selectedSkill && (
          <div className="bg-primary/10 rounded-lg p-3 sm:p-6 border border-primary/20">
            <h3 className="font-decorative font-semibold text-primary mb-2 sm:mb-4 text-base sm:text-lg">
              Training: {skillInfo[selectedSkill].name}
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
              {skillInfo[selectedSkill].description}
            </p>
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <div className="inline-flex items-center gap-2">
                <span>Level:</span>
                <Badge variant="outline">{state.skills[selectedSkill]}/100</Badge>
              </div>
              <div className="inline-flex items-center gap-2">
                <span>Points:</span>
                <Badge variant="outline">{state.skillPoints}</Badge>
              </div>
              <div className="flex-1 min-w-[120px]">
                <Progress value={trainingProgress} className="h-2" />
              </div>
            </div>
          </div>
        )}
      </SceneLayout>
  );
}