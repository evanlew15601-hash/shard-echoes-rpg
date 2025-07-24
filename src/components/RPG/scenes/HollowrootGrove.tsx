import React, { useState } from 'react';
import { DialogueSystem } from '../DialogueSystem';
import { CombatSystem } from '../CombatSystem';
import { useGame } from '../GameProvider';
import { Card } from '@/components/ui/card';
import sceneHollowroot from '@/assets/scene-hollowroot.jpg';

export function HollowrootGrove() {
  const { state, dispatch } = useGame();
  const [scenePhase, setScenePhase] = useState<'arrival' | 'grove-keeper' | 'shard-discovery' | 'corruption' | 'combat'>('arrival');

  const handleChoice = (choiceId: string) => {
    switch (scenePhase) {
      case 'arrival':
        if (choiceId === 'approach-carefully') {
          setScenePhase('grove-keeper');
        } else if (choiceId === 'examine-trees') {
          dispatch({ type: 'ADJUST_MORALITY', value: 5 });
          setScenePhase('shard-discovery');
        } else if (choiceId === 'search-quickly') {
          dispatch({ type: 'ADJUST_MORALITY', value: -5 });
          setScenePhase('corruption');
        }
        break;

      case 'grove-keeper':
        if (choiceId === 'respectful-approach') {
          dispatch({ type: 'ADJUST_MORALITY', value: 10 });
          dispatch({ type: 'ADJUST_FACTION', faction: 'scaledchoir', value: 10 });
          dispatch({ type: 'SET_STORY_FLAG', flag: 'groveKeeperAlly', value: true });
        } else if (choiceId === 'demand-answers') {
          dispatch({ type: 'ADJUST_MORALITY', value: -10 });
          dispatch({ type: 'ADJUST_FACTION', faction: 'voidwalkers', value: 5 });
        } else if (choiceId === 'offer-help') {
          dispatch({ type: 'ADJUST_COMPANION_LOYALTY', companion: 'lyra', value: 15 });
          dispatch({ type: 'SET_STORY_FLAG', flag: 'offeredGroveHelp', value: true });
        }
        setScenePhase('shard-discovery');
        break;

      case 'shard-discovery':
        if (choiceId === 'touch-shard') {
          dispatch({ type: 'SET_STORY_FLAG', flag: 'shardPowerUnlocked', value: true });
          dispatch({ type: 'SET_STORY_FLAG', flag: 'hasShardFragment', value: true });
          dispatch({ type: 'ADJUST_HP', value: -10 });
        } else if (choiceId === 'study-carefully') {
          dispatch({ type: 'ADJUST_FACTION', faction: 'scaledchoir', value: 15 });
          dispatch({ type: 'SET_STORY_FLAG', flag: 'studiedShard', value: true });
        } else if (choiceId === 'leave-untouched') {
          dispatch({ type: 'ADJUST_MORALITY', value: 15 });
        }
        
        // Unlock next areas
        dispatch({ type: 'UNLOCK_SCENE', scene: 'emberforge-ruins' });
        if (state.factionScaledChoir > 20) {
          dispatch({ type: 'UNLOCK_SCENE', scene: 'shardspire-citadel' });
        }
        break;

      case 'corruption':
        if (choiceId === 'fight-corruption') {
          setScenePhase('combat');
        } else if (choiceId === 'flee-grove') {
          dispatch({ type: 'ADJUST_MORALITY', value: -10 });
          dispatch({ type: 'SET_SCENE', scene: 'emberforge-ruins' });
          return;
        }
        break;
    }
  };

  const handleCombatEnd = (result: 'victory' | 'defeat' | 'escape') => {
    if (result === 'victory') {
      dispatch({ type: 'ADJUST_MORALITY', value: 10 });
      dispatch({ type: 'SET_STORY_FLAG', flag: 'foughtCorruption', value: true });
      setScenePhase('shard-discovery');
    } else if (result === 'defeat') {
      dispatch({ type: 'ADJUST_HP', value: -30 });
      dispatch({ type: 'SET_SCENE', scene: 'thornwall-village' });
    } else {
      dispatch({ type: 'ADJUST_MORALITY', value: -5 });
      setScenePhase('arrival');
    }
  };

  const getSceneContent = () => {
    switch (scenePhase) {
      case 'arrival':
        return {
          speaker: 'Narrator',
          text: 'Hollowroot Grove stretches before you—ancient trees twisted by shard energy, their bark shimmering with ethereal light. The very air hums with power, but something feels wrong. Dead patches interrupt the mystical beauty, and whispers seem to emanate from the deeper woods.',
          choices: [
            {
              id: 'approach-carefully',
              text: 'Approach the grove\'s center cautiously.',
              type: 'stealth' as const
            },
            {
              id: 'examine-trees',
              text: 'Examine the shard-touched trees for clues.',
              type: 'insight' as const
            },
            {
              id: 'search-quickly',
              text: 'Search quickly for anything valuable.',
              type: 'default' as const
            }
          ]
        };

      case 'grove-keeper':
        return {
          speaker: 'Lyra the Grove Keeper',
          background: 'Oracle of the Ancient Ways',
          text: '"Who dares disturb the grove\'s meditation? I sense... unusual purpose in you. The shards have awakened something that was meant to slumber. Are you here to heal, or to take?"',
          choices: [
            {
              id: 'respectful-approach',
              text: 'Explain your journey with respect for her wisdom.',
              type: 'charm' as const
            },
            {
              id: 'demand-answers',
              text: 'Demand to know about the shard corruption.',
              type: 'combat' as const
            },
            {
              id: 'offer-help',
              text: 'Offer to help cleanse the corruption.',
              type: 'insight' as const,
              requirement: {
                type: 'background' as const,
                value: 'Oracle'
              }
            }
          ]
        };

      case 'shard-discovery':
        return {
          speaker: 'Narrator',
          text: state.storyFlags.groveKeeperAlly 
            ? 'Lyra leads you to a pulsing crystal embedded in the heart of an ancient oak. "This shard fragment chose this grove as its sanctuary. It has been... singing to me since the Sundering. The choice of what to do with it is yours, but choose wisely."'
            : 'Deep in the grove\'s heart, you discover a crystal shard embedded in the largest tree. Purple energy courses through the bark like veins. The shard pulses with your heartbeat, as if calling to you personally.',
          choices: [
            {
              id: 'touch-shard',
              text: 'Touch the shard and claim its power.',
              type: 'shard' as const
            },
            {
              id: 'study-carefully',
              text: 'Study the shard\'s effect on the grove.',
              type: 'insight' as const
            },
            {
              id: 'leave-untouched',
              text: 'Leave the shard undisturbed.',
              type: 'default' as const
            }
          ]
        };

      case 'corruption':
        return {
          speaker: 'Narrator',
          text: 'Your hasty search triggers something terrible. The dead patches begin to spread, and twisted shadow-creatures emerge from the corrupted earth. The grove\'s life force is being drained before your eyes!',
          choices: [
            {
              id: 'fight-corruption',
              text: 'Stand and fight the corruption.',
              type: 'combat' as const
            },
            {
              id: 'flee-grove',
              text: 'Flee before the corruption spreads further.',
              type: 'stealth' as const
            }
          ]
        };

      default:
        return {
          speaker: 'Narrator',
          text: 'The grove\'s secrets have been revealed...',
          choices: []
        };
    }
  };

  const sceneContent = getSceneContent();

  // Show combat system if in combat phase
  if (scenePhase === 'combat') {
    const corruptedSpirits = [
      {
        id: 'corrupted-spirit-1',
        name: 'Corrupted Grove Spirit',
        maxHp: 60,
        currentHp: 60,
        attack: 12,
        defense: 8,
        speed: 15,
        actions: [
          {
            id: 'shadow-strike',
            name: 'Shadow Strike',
            type: 'attack' as const,
            damage: 15,
            accuracy: 80,
            description: 'A corrupted energy attack.'
          }
        ],
        weaknesses: ['shard'],
        resistances: ['physical']
      }
    ];

    return (
      <CombatSystem
        enemies={corruptedSpirits}
        onCombatEnd={handleCombatEnd}
        environment="forest"
      />
    );
  }

  return (
    <div className="min-h-screen atmospheric-background floating-particles mystical-orbs relative overflow-hidden">
      
      {/* Mystical Grove Background */}
      <div className="absolute inset-0">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-70 parallax-layer-1 pixel-perfect"
          style={{ backgroundImage: `url(${sceneHollowroot})` }}
        />
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-40 parallax-layer-2"
          style={{ 
            backgroundImage: `url(${sceneHollowroot})`,
            filter: 'blur(1px) hue-rotate(10deg) saturate(1.1)'
          }}
        />
      </div>
      
      {/* Mystical Overlays */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary/15 via-background/20 to-background/90" />
      <div className="mystical-mist" />
      
      {/* Enhanced Scene Description */}
      <div className="relative z-10 pt-24 px-4">
        <div className="fantasy-border hover-mystical">
          <Card className="max-w-3xl mx-auto bg-card/95 backdrop-blur-lg border-2 border-primary/30 shadow-deep mystical-glow">
            <div className="p-8 space-y-6">
              <div className="text-center space-y-4">
                <h1 className="text-4xl font-decorative font-bold cinematic-text animate-mystical-pulse">
                  Hollowroot Grove
                </h1>
                <div className="w-48 h-1 bg-gradient-mystical mx-auto rounded-full animate-glow-pulse" />
              </div>
              
              <div className="prose prose-invert max-w-none space-y-4">
                <p className="text-muted-foreground leading-relaxed font-prose text-lg">
                  The <span className="text-primary-glow font-semibold">ancient grove</span> pulses with shard energy. 
                  These trees have stood since before the first kingdoms, and now they are touched by powers beyond mortal understanding.
                </p>
                <p className="text-accent/80 italic font-prose">
                  Whatever you do here will echo through the realm for generations to come...
                </p>
              </div>
              
              {/* Grove Status Indicators */}
              <div className="flex justify-center space-x-8 pt-4 border-t border-border/30">
                <div className="flex items-center space-x-2 text-sm font-fantasy">
                  <div className="w-3 h-3 bg-primary rounded-full animate-glow-pulse" />
                  <span className="text-primary/80">Ancient Magic: Flowing</span>
                </div>
                <div className="flex items-center space-x-2 text-sm font-fantasy">
                  <div className="w-3 h-3 bg-accent rounded-full animate-float-orb" />
                  <span className="text-accent/80">Grove Spirits: Watchful</span>
                </div>
                <div className="flex items-center space-x-2 text-sm font-fantasy">
                  <div className="w-3 h-3 bg-secondary rounded-full animate-ember-flicker" />
                  <span className="text-secondary/80">Shard Energy: Resonant</span>
                </div>
              </div>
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