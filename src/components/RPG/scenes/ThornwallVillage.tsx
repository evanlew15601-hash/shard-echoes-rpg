import React, { useState } from 'react';
import { DialogueSystem } from '../DialogueSystem';
import { useGame } from '../GameProvider';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import sceneVillage from '@/assets/embervale-hero.jpg';

export function ThornwallVillage() {
  const { state, dispatch } = useGame();
  const [scenePhase, setScenePhase] = useState<'arrival' | 'exploration' | 'inn' | 'blacksmith' | 'guard-post' | 'rumors'>('arrival');

  const handleChoice = (choiceId: string) => {
    const currentPhase = scenePhase;
    
    switch (currentPhase) {
      case 'arrival':
        if (choiceId === 'explore-village') {
          setScenePhase('exploration');
        } else if (choiceId === 'visit-inn') {
          setScenePhase('inn');
        } else if (choiceId === 'seek-information') {
          setScenePhase('rumors');
        }
        break;

      case 'exploration':
        if (choiceId === 'blacksmith') {
          setScenePhase('blacksmith');
        } else if (choiceId === 'guard-post') {
          setScenePhase('guard-post');
        } else if (choiceId === 'investigate-woundroot') {
          dispatch({ type: 'UNLOCK_SCENE', scene: 'the-woundroot' });
          dispatch({ type: 'SET_SCENE', scene: 'the-woundroot' });
          return;
        } else if (choiceId === 'start-village-quest') {
          dispatch({ type: 'UNLOCK_SCENE', scene: 'village-quest' });
          dispatch({ type: 'SET_SCENE', scene: 'village-quest' });
          return;
        } else if (choiceId === 'visit-training-grounds') {
          dispatch({ type: 'UNLOCK_SCENE', scene: 'skill-training' });
          dispatch({ type: 'SET_SCENE', scene: 'skill-training' });
          return;
        } else if (choiceId === 'inn') {
          setScenePhase('inn');
        }
        break;

      case 'inn':
        if (choiceId === 'gather-rumors') {
          dispatch({ type: 'ADJUST_SKILL', skill: 'insight', value: 5 });
          dispatch({ type: 'SET_STORY_FLAG', flag: 'heardWoundrootRumors', value: true });
        } else if (choiceId === 'meet-kael') {
          dispatch({ type: 'ADD_COMPANION', companion: 'kael' });
          dispatch({ type: 'SET_STORY_FLAG', flag: 'kaelJoined', value: true });
        } else if (choiceId === 'rest-at-inn') {
          dispatch({ type: 'ADJUST_HP', value: 20 });
        }
        setScenePhase('exploration');
        break;

      case 'blacksmith':
        if (choiceId === 'buy-equipment') {
          dispatch({ type: 'ADJUST_SKILL', skill: 'combat', value: 5 });
        } else if (choiceId === 'learn-crafting') {
          dispatch({ type: 'ADJUST_SKILL', skill: 'arcana', value: 10 });
        }
        setScenePhase('exploration');
        break;

      case 'guard-post':
        if (choiceId === 'offer-help') {
          dispatch({ type: 'ADJUST_MORALITY', value: 10 });
          dispatch({ type: 'ADJUST_FACTION', faction: 'emberguard', value: 15 });
        } else if (choiceId === 'ask-about-dangers') {
          // Bandit activity is real, but the camp itself will be explored in a later chapter
          dispatch({ type: 'SET_STORY_FLAG', flag: 'heardBanditRumors', value: true });
        }
        setScenePhase('exploration');
        break;

      case 'rumors':
        if (choiceId === 'ask-about-woundroot') {
          dispatch({ type: 'SET_STORY_FLAG', flag: 'knownWoundrootLocation', value: true });
        } else if (choiceId === 'ask-about-knights') {
          dispatch({ type: 'SET_STORY_FLAG', flag: 'knownFallenOrder', value: true });
        }
        setScenePhase('exploration');
        break;
    }
  };

  const getSceneContent = () => {
    const hasKael = state.activeCompanions.includes('kael');
    const knownWoundroot = state.storyFlags.knownWoundrootLocation;
    const worldMapUnlocked =
      state.storyFlags.worldMapUnlocked === true ||
      state.storyFlags['tutorial-completed'] === true;
    
    switch (scenePhase) {
      case 'arrival':
        return {
          speaker: 'Narrator',
          text: 'Thornwall Village rises before you—a modest frontier settlement built where ancient trade routes once crossed. Stone houses with thatched roofs cluster around a central square, while wisps of smoke curl from chimneys. Despite its rustic charm, you notice the villagers move with purpose, and many buildings show recent repairs. This is a community that has weathered troubles.',
          choices: [
            {
              id: 'explore-village',
              text: 'Explore the village and learn about its people.',
              type: 'default' as const
            },
            {
              id: 'visit-inn',
              text: 'Head straight to the inn for rest and information.',
              type: 'charm' as const
            },
            {
              id: 'seek-information',
              text: 'Discreetly gather information about recent events.',
              type: 'insight' as const
            }
          ]
        };

      case 'exploration':
        return {
          speaker: 'Narrator',
          text: hasKael 
            ? 'Kael walks beside you as you explore the village. "This place holds more secrets than it appears," he murmurs. "The blacksmith forges weapons in preparation for something, the guards speak in hushed tones, and everyone avoids mentioning the fortress to the northwest."'
            : 'As you walk through Thornwall Village, you notice several points of interest. The blacksmith\'s forge rings with urgent work, the guard post buzzes with activity, and whenever you mention strange phenomena, conversations quickly turn to whispers about "the forbidden place" beyond the village walls.',
          choices: [
            {
              id: 'blacksmith',
              text: 'Visit the blacksmith and learn about local threats.',
              type: 'combat' as const
            },
            {
              id: 'guard-post',
              text: 'Speak with the village guards about security.',
              type: 'insight' as const
            },
            {
              id: 'investigate-woundroot',
              text: knownWoundroot ? '🏰 Head to the Woundroot Fortress they whisper about.' : '❓ Investigate the mysterious place they won\'t name.',
              type: 'shard' as const
            },
            {
              id: 'start-village-quest',
              text: '📋 Ask Captain Aldara about urgent village matters.',
              type: 'default' as const
            },
            {
              id: 'visit-training-grounds',
              text: '⚔️ Visit the training grounds to improve your skills.',
              type: 'insight' as const
            },
            {
              id: 'inn',
              text: '🍺 Return to The Weathered Stag for information.',
              type: 'charm' as const
            }
          ]
        };

      case 'inn':
        return {
          speaker: 'Innkeeper',
          background: 'The Weathered Stag Proprietor',
          text: '"Welcome to the Weathered Stag, traveler. We don\'t see many strangers these days—not since the troubles began. Ale\'s fresh, rooms are clean, and if you\'re looking for information, well... folks here have plenty to share with the right person."',
          choices: [
            {
              id: 'gather-rumors',
              text: 'Buy drinks and listen to local rumors.',
              type: 'charm' as const
            },
            ...(state.storyFlags.helpedStranger && !state.activeCompanions.includes('kael') ? [{
              id: 'meet-kael',
              text: 'Ask about the wounded knight staying here.',
              type: 'insight' as const
            }] : []),
            {
              id: 'rest-at-inn',
              text: 'Pay for a room and recover your strength.',
              type: 'default' as const
            }
          ]
        };

      case 'blacksmith':
        return {
          speaker: 'Master Bronson',
          background: 'Village Blacksmith',
          text: '"These are dark times, friend. I\'ve been working day and night, forging weapons and repairing armor. Something\'s got the village on edge, and it\'s not just the usual bandit troubles. Want me to outfit you proper, or are you here to learn the trade?"',
          choices: [
            {
              id: 'buy-equipment',
              text: 'Purchase equipment to improve your combat readiness.',
              type: 'combat' as const
            },
            {
              id: 'learn-crafting',
              text: 'Ask to learn basic smithing techniques.',
              type: 'insight' as const
            }
          ]
        };

      case 'guard-post':
        return {
          speaker: 'Captain Aldara',
          background: 'Village Guard Captain',
          text: '"Another stranger asking questions. Look, we appreciate anyone willing to help, but this village has seen enough trouble. There\'s bandit activity in the northern passes, and... other things we\'re not supposed to talk about. You seem capable—are you here to help or just passing through?"',
          choices: [
            {
              id: 'offer-help',
              text: 'Offer to help with their security problems.',
              type: 'combat' as const
            },
            {
              id: 'ask-about-dangers',
              text: 'Ask about specific threats to the village.',
              type: 'insight' as const
            }
          ]
        };

      case 'rumors':
        return {
          speaker: 'Village Elder',
          background: 'Keeper of Local Lore',
          text: '"You ask difficult questions, outsider. Yes, there are things we don\'t speak of lightly. The fortress to the northwest... it was built by our grandparents\' grandparents. They called it necessary. And the knights who came here recently, they spoke of ancient orders and broken oaths before..."',
          choices: [
            {
              id: 'ask-about-woundroot',
              text: 'Press for details about the mysterious fortress.',
              type: 'insight' as const
            },
            {
              id: 'ask-about-knights',
              text: 'Learn about the knights who came to the village.',
              type: 'charm' as const
            }
          ]
        };

      default:
        return {
          speaker: 'Narrator',
          text: 'Thornwall Village continues its daily rhythm around you...',
          choices: []
        };
    }
  };

  const sceneContent = getSceneContent();

  return (
    <div className="min-h-screen atmospheric-background relative overflow-hidden">
      
      {/* Village Background */}
      <div className="absolute inset-0">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-70"
          style={{ backgroundImage: `url(${sceneVillage})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-background/20 to-background/90" />
      </div>
      
      {/* Floating Motes */}
      <div className="floating-particles opacity-40" />
      
      {/* Scene Description */}
      <div className="relative z-10 pt-24 px-4">
        <div className="fantasy-border">
          <Card className="max-w-4xl mx-auto bg-card/95 backdrop-blur-lg border-2 border-primary/30 shadow-deep">
            <div className="p-8 space-y-6">
              <div className="text-center space-y-4">
                <h1 className="text-5xl font-decorative font-bold cinematic-text text-primary">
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
                    <h3 className="font-decorative font-semibold text-primary">Available Locations</h3>
                    <div className="space-y-2 mt-2">
                      <Badge variant="outline" className="text-xs">Blacksmith Forge</Badge>
                      <Badge variant="outline" className="text-xs">Guard Post</Badge>
                      <Badge variant="outline" className="text-xs">The Weathered Stag Inn</Badge>
                    </div>
                  </Card>
                  
                  <Card className="p-4 bg-card/60 border-border/30">
                    <h3 className="font-decorative font-semibold text-accent">Village Status</h3>
                    <div className="space-y-1 mt-2 text-xs text-muted-foreground">
                      <p>Population: ~200</p>
                      <p>Threat Level: Moderate</p>
                      <p>Trade Status: Cautious</p>
                    </div>
                  </Card>
                  
                  <Card className="p-4 bg-card/60 border-border/30">
                    <h3 className="font-decorative font-semibold text-secondary">Your Standing</h3>
                    <div className="space-y-1 mt-2 text-xs text-muted-foreground">
                      <p>Reputation: {state.factionEmberguard > 10 ? 'Trusted' : 'Unknown'}</p>
                      <p>Influence: {state.moralityScore > 50 ? 'Positive' : 'Neutral'}</p>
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
      {sceneContent.choices.length > 0 && (
        <DialogueSystem
          speaker={sceneContent.speaker}
          text={sceneContent.text}
          choices={sceneContent.choices}
          background={sceneContent.background}
          onChoice={handleChoice}
        />
      )}
    </div>
  );
}