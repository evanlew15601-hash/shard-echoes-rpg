import React, { useState } from 'react';
import { DialogueSystem } from '../DialogueSystem';
import { useGame } from '../GameProvider';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SceneShell } from './SceneShell';
import sceneVillage from '@/assets/scene-emberforge.jpg';

export function ThornwallVillage() {
  const { state, dispatch } = useGame();
  const [scenePhase, setScenePhase] = useState<
    'arrival' | 'exploration' | 'inn' | 'blacksmith' | 'guard-post' | 'rumors'
  >('arrival');

  // Derived state flags - available to both getSceneContent and the JSX
  const hasKael = state.activeCompanions.includes('kael');
  const kaelJoined = state.storyFlags.kaelJoined === true;
  const heardInnRumors = state.storyFlags.heardWoundrootRumors === true;
  const blacksmithEquipmentBought = state.storyFlags.blacksmithEquipmentBought === true;
  const blacksmithCraftingLearned = state.storyFlags.blacksmithCraftingLearned === true;
  const guardHelpOffered = state.storyFlags.guardHelpOffered === true;
  const guardAskedAboutDangers = state.storyFlags.guardAskedAboutDangers === true;
  const knownFallenOrder = state.storyFlags.knownFallenOrder === true;
  const innVisited = state.storyFlags.innVisited === true;
  const blacksmithVisited = state.storyFlags.blacksmithVisited === true;
  const guardPostVisited = state.storyFlags.guardPostVisited === true;
  const rumorWellVisited = state.storyFlags.rumorWellVisited === true;
  const villageQuestComplete =
    state.storyFlags.villageQuestComplete === true ||
    state.storyFlags['village-quest-completed'] === true ||
    state.completedScenes.includes('village-quest');
  const woundrootSceneCompleted = state.completedScenes.includes('the-woundroot');
  const canTravelToWoundroot =
    !woundrootSceneCompleted &&
    (state.storyFlags.knownWoundrootLocation === true ||
      state.storyFlags.heardWoundrootRumors === true ||
      state.storyFlags.guardHelpOffered === true);
  const exposedCorruption = state.storyFlags.exposedCorruption === true;
  const offeredRedemption = state.storyFlags.offeredRedemption === true;
  const demandedCompensation = state.storyFlags.villageQuestCompensationSuccess !== undefined;
  const woundrootSealed = state.storyFlags.woundrootSealed === true;
  const woundrootHarnessed = state.storyFlags.woundrootHarnessed === true;
  const woundrootUntouched = state.storyFlags.woundrootUntouched === true;
  const learnedHermitWisdom = state.storyFlags['learned-hermit-wisdom'] === true;
  const declinedHermitWisdom = state.storyFlags['declined-hermit-wisdom'] === true;
  const worldMapUnlocked =
    state.storyFlags.worldMapUnlocked === true ||
    state.storyFlags['tutorial-completed'] === true;

  const handleChoice = (choiceId: string) => {
    switch (scenePhase) {
      case 'arrival':
        if (choiceId === 'enter-village') {
          dispatch({ type: 'UNLOCK_SCENE', scene: 'thornwall-village' });
          // Reaching Thornwall is what unlocks fast-travel via the world map.
          dispatch({ type: 'SET_STORY_FLAG', flag: 'worldMapUnlocked', value: true });
          setScenePhase('exploration');
        } else if (choiceId === 'inspect-gates') {
          dispatch({ type: 'ADJUST_SKILL', skill: 'insight', value: 5 });
          dispatch({ type: 'SET_STORY_FLAG', flag: 'worldMapUnlocked', value: true });
          setScenePhase('exploration');
        }
        break;

      case 'exploration':
        if (choiceId === 'visit-inn') {
          setScenePhase('inn');
        } else if (choiceId === 'visit-blacksmith') {
          setScenePhase('blacksmith');
        } else if (choiceId === 'visit-guard-post') {
          setScenePhase('guard-post');
        } else if (choiceId === 'ask-rumors') {
          setScenePhase('rumors');
        } else if (choiceId === 'mark-training') {
          // Reveal the location on the map. The player travels via the World Map.
          dispatch({ type: 'UNLOCK_SCENE', scene: 'skill-training' });
          dispatch({ type: 'SET_STORY_FLAG', flag: 'worldMapUnlocked', value: true });
        } else if (choiceId === 'mark-woundroot') {
          dispatch({ type: 'UNLOCK_SCENE', scene: 'the-woundroot' });
          dispatch({ type: 'SET_STORY_FLAG', flag: 'knownWoundrootLocation', value: true });
          dispatch({ type: 'SET_STORY_FLAG', flag: 'worldMapUnlocked', value: true });
        } else if (choiceId === 'mark-village-quest') {
          const questAlreadyComplete =
            state.storyFlags.villageQuestComplete === true ||
            state.storyFlags['village-quest-completed'] === true ||
            state.completedScenes.includes('village-quest');

          if (!questAlreadyComplete) {
            dispatch({ type: 'UNLOCK_SCENE', scene: 'village-quest' });
            dispatch({ type: 'SET_STORY_FLAG', flag: 'worldMapUnlocked', value: true });
          }
        } else if (choiceId === 'open-world-map') {
          dispatch({ type: 'SET_STORY_FLAG', flag: 'worldMapUnlocked', value: true });
          dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' });
        }
        break;

      case 'inn':
        if (choiceId === 'gather-rumors') {
          dispatch({ type: 'ADJUST_SKILL', skill: 'insight', value: 5 });
          dispatch({
            type: 'SET_STORY_FLAG',
            flag: 'heardWoundrootRumors',
            value: true
          });
        } else if (choiceId === 'meet-kael') {
          dispatch({ type: 'ADD_COMPANION', companion: 'kael' });
          dispatch({
            type: 'SET_STORY_FLAG',
            flag: 'kaelJoined',
            value: true
          });
        } else if (choiceId === 'rest-at-inn') {
          const alreadyWellRested =
            state.storyFlags.wellRested === true ||
            state.storyFlags.restBonusApplied === true;
          dispatch({ type: 'ADJUST_HP', value: 20 });
          if (!alreadyWellRested) {
            dispatch({
              type: 'SET_STORY_FLAG',
              flag: 'wellRested',
              value: true
            });
            dispatch({
              type: 'ADJUST_MORALITY',
              value: 2
            });
          }
        }
        // Mark that you've actually used the inn at least once
        dispatch({
          type: 'SET_STORY_FLAG',
          flag: 'innVisited',
          value: true
        });
        setScenePhase('exploration');
        break;

      case 'blacksmith':
        if (choiceId === 'buy-equipment') {
          dispatch({ type: 'ADJUST_SKILL', skill: 'combat', value: 5 });
          dispatch({
            type: 'SET_STORY_FLAG',
            flag: 'blacksmithEquipmentBought',
            value: true
          });
        } else if (choiceId === 'learn-crafting') {
          dispatch({ type: 'ADJUST_SKILL', skill: 'arcana', value: 10 });
          dispatch({
            type: 'SET_STORY_FLAG',
            flag: 'blacksmithCraftingLearned',
            value: true
          });
        }
        dispatch({
          type: 'SET_STORY_FLAG',
          flag: 'blacksmithVisited',
          value: true
        });
        setScenePhase('exploration');
        break;

      case 'guard-post':
        if (choiceId === 'offer-help') {
          dispatch({ type: 'ADJUST_MORALITY', value: 10 });
          dispatch({ type: 'ADJUST_FACTION', faction: 'emberguard', value: 15 });
          dispatch({
            type: 'SET_STORY_FLAG',
            flag: 'guardHelpOffered',
            value: true
          });
        } else if (choiceId === 'ask-about-dangers') {
          // Bandit activity is real, but the camp itself will be explored in a later chapter
          dispatch({ type: 'SET_STORY_FLAG', flag: 'heardBanditRumors', value: true });
          dispatch({
            type: 'SET_STORY_FLAG',
            flag: 'guardAskedAboutDangers',
            value: true
          });
        }
        dispatch({
          type: 'SET_STORY_FLAG',
          flag: 'guardPostVisited',
          value: true
        });
        setScenePhase('exploration');
        break;

      case 'rumors':
        if (choiceId === 'ask-about-woundroot') {
          dispatch({
            type: 'SET_STORY_FLAG',
            flag: 'knownWoundrootLocation',
            value: true
          });
        } else if (choiceId === 'ask-about-knights') {
          dispatch({
            type: 'SET_STORY_FLAG',
            flag: 'knownFallenOrder',
            value: true
          });
        }
        dispatch({
          type: 'SET_STORY_FLAG',
          flag: 'rumorWellVisited',
          value: true
        });
        setScenePhase('exploration');
        break;
    }
  };

  const getSceneContent = () => {
    const knownWoundroot = state.storyFlags.knownWoundrootLocation;

    switch (scenePhase) {
      case 'arrival':
        return {
          speaker: 'Narrator',
          text: 'You arrive at Thornwall Village, a frontier settlement nestled in a valley scarred by the Echo. Traders, farmers, and a few nervous guards move through the streets. The wooden palisade shows hastily repaired damage from recent shard creature attacks.',
          choices: [
            {
              id: 'enter-village',
              text: 'Step through the gates into Thornwall Village.',
              type: 'default' as const
            },
            {
              id: 'inspect-gates',
              text: 'Inspect the gates and recent damage before entering.',
              type: 'insight' as const
            }
          ]
        };

      case 'exploration':
        return {
          speaker: 'Narrator',
          text: villageQuestComplete
            ? 'Within Thornwall, familiar landmarks greet you: the Weathered Stag inn, Bronson\'s forge, the training grounds, and the guard post near the gate. The villagers move with a little less fear now; word of your investigation into the shard attacks has spread, and a few nod in quiet gratitude as you pass.'
            : 'Within Thornwall, you see several points of interest: a modest inn with a carved stag sign, a blacksmith\'s forge glowing with emberlight, a small guard post near the gate, a cleared yard where militia train, and villagers gathered near a central well sharing hushed rumors about the Woundroot Fortress.',
          choices: [
            {
              id: 'visit-inn',
              text: 'Visit the Weathered Stag inn.',
              type: 'default' as const
            },
            {
              id: 'visit-blacksmith',
              text: 'Visit the blacksmith\'s forge.',
              type: 'default' as const
            },
            {
              id: 'visit-guard-post',
              text: 'Speak with the village guards at their post.',
              type: 'default' as const
            },
            {
              id: 'mark-training',
              text: 'Note the village training grounds on your map.',
              type: 'default' as const
            },
            ...(canTravelToWoundroot
              ? [
                  {
                    id: 'mark-woundroot',
                    text: 'Note the Woundroot Fortress on your map.',
                    type: 'default' as const
                  }
                ]
              : []),
            {
              id: 'ask-rumors',
              text: 'Listen to the villagers\' rumors by the well.',
              type: 'insight' as const
            },
            ...(!villageQuestComplete
              ? [
                  {
                    id: 'mark-village-quest',
                    text: 'Note the northern road investigation on your map.',
                    type: 'default' as const
                  }
                ]
              : []),
            ...(worldMapUnlocked
              ? [
                  {
                    id: 'open-world-map',
                    text: 'Open your map of Thornwall Valley to travel.',
                    type: 'default' as const
                  }
                ]
              : [])
          ]
        };

      case 'inn': {
        let text: string;

        if (!innVisited) {
          text =
            '"Welcome to the Weathered Stag," Marta says, wiping down a sturdy oak counter. "We don\'t see many who come up the valley on purpose these days. If you\'re here after the Echo, you either need answers, a warm bed, or both."';
          if (hasKael) {
            text +=
              ' Her gaze lingers on your Emberguard companion, curiosity softening her otherwise wary expression.';
          }
        } else if (hasKael) {
          text =
            '"Back again, are you?" Marta says with a knowing smile. "Your Emberguard friend has been asking after you. Says the valley\'s changing faster than his old order can track."';
        } else {
          const wellRested = state.storyFlags.wellRested === true;
          text =
            'Marta recognizes you as you enter. "Back from the roads already?" she asks, setting out an extra cup.';
          if (wellRested) {
            text +=
              ' "You carry your rest well," she adds with approval. "A clear head wins more fights than a sharp blade alone."';
          } else {
            text +=
              ' "Word of what you\'ve done for Thornwall is starting to spread-folk watch the door now, wondering what news you\'ll bring in next."';
          }
        }

        return {
          speaker: 'Innkeeper Marta',
          background: 'Owner of the Weathered Stag',
          text,
          choices: [
            ...(!heardInnRumors
              ? [
                  {
                    id: 'gather-rumors',
                    text: 'Buy drinks and listen to local rumors.',
                    type: 'charm' as const
                  }
                ]
              : []),
            ...(state.storyFlags.helpedStranger && !kaelJoined
              ? [
                  {
                    id: 'meet-kael',
                    text: 'Ask about the wounded knight staying here.',
                    type: 'insight' as const
                  }
                ]
              : []),
            {
              id: 'rest-at-inn',
              text: 'Pay for a room and recover your strength.',
              type: 'default' as const
            }
          ]
        };
      }

      case 'blacksmith': {
        let text: string;

        if (!blacksmithVisited) {
          text =
            '"If you\'re heading anywhere near that fortress, you\'ll want better steel," Bronson grunts, eyeing your gear from head to toe. "Shard-touched beasts don\'t fall to pretty words. Step into my forge and we\'ll see about keeping you alive."';
        } else {
          text =
            '"Back for more work?" Bronson asks, heat from the forge casting his features in harsh light. "Word is you\'ve already tested your mettle out there. I can help you push it further—if you\'re ready."';
        }

        return {
          speaker: 'Master Bronson',
          background: 'Village Blacksmith',
          text,
          choices: [
            ...(!blacksmithEquipmentBought
              ? [
                  {
                    id: 'buy-equipment',
                    text: 'Purchase equipment to improve your combat readiness.',
                    type: 'combat' as const
                  }
                ]
              : []),
            ...(!blacksmithCraftingLearned
              ? [
                  {
                    id: 'learn-crafting',
                    text: 'Ask to learn basic smithing techniques.',
                    type: 'insight' as const
                  }
                ]
              : []),
            {
              id: 'back-from-blacksmith',
              text: 'Thank Bronson and return to the village square.',
              type: 'default' as const
            }
          ]
        };
      }

      case 'guard-post': {
        let text: string;

        if (!guardPostVisited) {
          text =
            '"You\'re not the first traveler drawn here since the Echo," Captain Aldara says, studying you as if weighing your usefulness. "Most pass through, eyes on that cursed fortress up the valley. Few stop long enough to ask how the people holding this line are faring."';
        } else {
          text =
            '"Good to see you on your feet," Captain Aldara remarks as you approach. "Every report you bring back shifts how we patrol these roads. Thornwall\'s still standing in no small part because you chose to get involved."';
        }

        return {
          speaker: 'Captain Aldara',
          background: 'Thornwall Guard Captain',
          text,
          choices: [
            ...(!guardHelpOffered
              ? [
                  {
                    id: 'offer-help',
                    text: 'Offer to help defend the roads and villagers.',
                    type: 'combat' as const
                  }
                ]
              : []),
            ...(!guardAskedAboutDangers
              ? [
                  {
                    id: 'ask-about-dangers',
                    text: 'Ask about recent shard creature sightings and bandit activity.',
                    type: 'insight' as const
                  }
                ]
              : []),
            {
              id: 'back-from-guard',
              text: 'Thank Captain Aldara and return to the village square.',
              type: 'default' as const
            }
          ]
        };
      }

      case 'rumors': {
        let text: string;

        if (!rumorWellVisited) {
          text =
            '"In my grandfather\'s day, the Woundroot was just an old fortress," the elder says by the well, voice trembling. "Now the very earth around it bleeds light. People come here to whisper what they\'ve seen, hoping the water will wash the fear away."';
        } else {
          text =
            'The elder nods as you join the small circle by the well. "Stories travel faster than caravans now," they say quietly. "Word of your choices at the fortress and in our streets is already shaping what folk dare to speak aloud."';
        }

        return {
          speaker: 'Village Elder',
          background: 'Keeper of Local Lore',
          text,
          choices: [
            ...(!knownWoundroot
              ? [
                  {
                    id: 'ask-about-woundroot',
                    text: 'Ask for directions and details about the Woundroot Fortress.',
                    type: 'insight' as const
                  }
                ]
              : []),
            ...(!knownFallenOrder
              ? [
                  {
                    id: 'ask-about-knights',
                    text: 'Ask about the fallen knightly orders and their oaths.',
                    type: 'charm' as const
                  }
                ]
              : []),
            {
              id: 'back-from-rumors',
              text: 'Thank the elder and return to the village square.',
              type: 'default' as const
            }
          ]
        };
      }

      default:
        return {
          speaker: 'Narrator',
          text: 'You wander the streets of Thornwall Village, weighing your options.',
          choices: []
        };
    }
  };

  const sceneContent = getSceneContent();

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
      
      {/* Scene Description */}
      <div className="game-content pt-20 sm:pt-24 pb-4 px-3 sm:px-6">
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
              
              {scenePhase === 'exploration' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                  <Card className="p-4 bg-card/60 border-border/30">
                    <h3 className="heading-ui text-primary">Available Locations</h3>
                    <div className="space-y-2 mt-2">
                      <Badge variant="outline" className="text-xs">Blacksmith Forge</Badge>
                      <Badge variant="outline" className="text-xs">Guard Post</Badge>
                      <Badge variant="outline" className="text-xs">The Weathered Stag Inn</Badge>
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
                      <p>Influence: {state.moralityScore > 50 ? 'Positive' : 'Neutral'}</p>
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
              )}
              
              {worldMapUnlocked && (
                <div className="text-center">
                  <Button 
                    variant="outline" 
                    onClick={() => dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' })}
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

      {/* Dialogue System */}
      <DialogueSystem
        speaker={sceneContent.speaker}
        text={sceneContent.text}
        choices={sceneContent.choices.length > 0 ? sceneContent.choices : [
          {
            id: '__fallback_square',
            text: 'Return to the village square.',
            type: 'default' as const,
          },
          {
            id: '__fallback_worldmap',
            text: 'Open the world map.',
            type: 'default' as const,
            disabled: !worldMapUnlocked,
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
            if (worldMapUnlocked) {
              dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' });
            }
            return;
          }
          if (choiceId === '__fallback_square') {
            setScenePhase('exploration');
            return;
          }

          handleChoice(choiceId);
        }}
      />
    </div>
  );
}