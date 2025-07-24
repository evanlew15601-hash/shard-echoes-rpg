import React, { useState } from 'react';
import { DialogueSystem } from '../DialogueSystem';
import { CombatSystem } from '../CombatSystem';
import { useGame } from '../GameProvider';
import { Card } from '@/components/ui/card';
import sceneHollowroot from '@/assets/scene-hollowroot.jpg';

export function TheWoundroot() {
  const { state, dispatch } = useGame();
  const [scenePhase, setScenePhase] = useState<'approach' | 'barrier-discovery' | 'kael-encounter' | 'wound-investigation' | 'corruption' | 'combat' | 'resolution'>('approach');

  const handleChoice = (choiceId: string) => {
    switch (scenePhase) {
      case 'approach':
        if (choiceId === 'examine-barrier') {
          setScenePhase('barrier-discovery');
        } else if (choiceId === 'call-out') {
          dispatch({ type: 'ADJUST_MORALITY', value: 5 });
          setScenePhase('kael-encounter');
        } else if (choiceId === 'force-entry') {
          dispatch({ type: 'ADJUST_MORALITY', value: -10 });
          setScenePhase('corruption');
        }
        break;

      case 'barrier-discovery':
        if (choiceId === 'touch-barrier') {
          dispatch({ type: 'ADJUST_HP', value: -5 });
          dispatch({ type: 'ADJUST_SKILL', skill: 'arcana', value: 5 });
          setScenePhase('wound-investigation');
        } else if (choiceId === 'study-runes') {
          dispatch({ type: 'ADJUST_SKILL', skill: 'insight', value: 10 });
          dispatch({ type: 'SET_STORY_FLAG', flag: 'understoodBarrierRunes', value: true });
          setScenePhase('kael-encounter');
        } else if (choiceId === 'find-way-around') {
          dispatch({ type: 'ADJUST_SKILL', skill: 'stealth', value: 5 });
          setScenePhase('wound-investigation');
        }
        break;

      case 'kael-encounter':
        if (choiceId === 'help-kael') {
          dispatch({ type: 'ADJUST_COMPANION_LOYALTY', companion: 'kael', value: 20 });
          dispatch({ type: 'ADJUST_MORALITY', value: 15 });
          dispatch({ type: 'SET_STORY_FLAG', flag: 'kaelTrustsPlayer', value: true });
          dispatch({ type: 'ADD_COMPANION', companion: 'kael' });
        } else if (choiceId === 'question-kael') {
          dispatch({ type: 'ADJUST_COMPANION_LOYALTY', companion: 'kael', value: 5 });
          dispatch({ type: 'SET_STORY_FLAG', flag: 'kaelQuestioned', value: true });
        } else if (choiceId === 'demand-answers') {
          dispatch({ type: 'ADJUST_COMPANION_LOYALTY', companion: 'kael', value: -10 });
          dispatch({ type: 'ADJUST_MORALITY', value: -5 });
        }
        setScenePhase('wound-investigation');
        break;

      case 'wound-investigation':
        if (choiceId === 'touch-wound') {
          dispatch({ type: 'SET_STORY_FLAG', flag: 'touchedTheWound', value: true });
          dispatch({ type: 'ADJUST_HP', value: -15 });
          dispatch({ type: 'ADJUST_SKILL', skill: 'arcana', value: 15 });
        } else if (choiceId === 'study-crystals') {
          dispatch({ type: 'SET_STORY_FLAG', flag: 'studiedWoundCrystals', value: true });
          dispatch({ type: 'ADJUST_SKILL', skill: 'insight', value: 10 });
        } else if (choiceId === 'commune-with-spirits') {
          if (state.background === 'Oracle') {
            dispatch({ type: 'SET_STORY_FLAG', flag: 'communedWithWoundSpirits', value: true });
            dispatch({ type: 'ADJUST_SKILL', skill: 'arcana', value: 20 });
            dispatch({ type: 'SET_STORY_FLAG', flag: 'learnedWoundOrigin', value: true });
          }
        }
        setScenePhase('resolution');
        break;

      case 'corruption':
        if (choiceId === 'fight-corruption') {
          setScenePhase('combat');
        } else if (choiceId === 'flee-woundroot') {
          dispatch({ type: 'ADJUST_MORALITY', value: -10 });
          dispatch({ type: 'SET_SCENE', scene: 'thornwall-village' });
          return;
        }
        break;

      case 'resolution':
        if (choiceId === 'seal-wound') {
          dispatch({ type: 'SET_STORY_FLAG', flag: 'woundrootSealed', value: true });
          dispatch({ type: 'ADJUST_MORALITY', value: 20 });
          dispatch({ type: 'ADJUST_FACTION', faction: 'scaledchoir', value: 25 });
        } else if (choiceId === 'harness-power') {
          dispatch({ type: 'SET_STORY_FLAG', flag: 'woundrootHarnessed', value: true });
          dispatch({ type: 'ADJUST_SKILL', skill: 'arcana', value: 25 });
          dispatch({ type: 'ADJUST_FACTION', faction: 'voidwalkers', value: 15 });
          dispatch({ type: 'ADJUST_MORALITY', value: -15 });
        } else if (choiceId === 'leave-untouched') {
          dispatch({ type: 'SET_STORY_FLAG', flag: 'woundrootUntouched', value: true });
          dispatch({ type: 'ADJUST_MORALITY', value: 10 });
        }
        
        // Unlock next areas based on choices
        dispatch({ type: 'UNLOCK_SCENE', scene: 'emberforge-ruins' });
        if (state.activeCompanions.includes('kael')) {
          dispatch({ type: 'UNLOCK_SCENE', scene: 'companion-kael' });
        }
        if (state.factionScaledChoir > 20) {
          dispatch({ type: 'UNLOCK_SCENE', scene: 'hermit-cave' });
        }
        break;
    }
  };

  const handleCombatEnd = (result: 'victory' | 'defeat' | 'escape') => {
    if (result === 'victory') {
      dispatch({ type: 'ADJUST_MORALITY', value: 10 });
      dispatch({ type: 'SET_STORY_FLAG', flag: 'foughtCorruption', value: true });
      setScenePhase('wound-investigation');
    } else if (result === 'defeat') {
      dispatch({ type: 'ADJUST_HP', value: -30 });
      dispatch({ type: 'SET_SCENE', scene: 'thornwall-village' });
    } else {
      dispatch({ type: 'ADJUST_MORALITY', value: -5 });
      setScenePhase('approach');
    }
  };

  const getSceneContent = () => {
    const hasKael = state.activeCompanions.includes('kael');
    const understoodRunes = state.storyFlags.understoodBarrierRunes;
    const touchedWound = state.storyFlags.touchedTheWound;
    
    switch (scenePhase) {
      case 'approach':
        return {
          speaker: 'Narrator',
          text: 'Before you lies The Woundroot—a grove encircled by crude wooden barriers and warning totems. Beyond the makeshift fence, twisted trees writhe around crystalline formations that pulse with an unsettling crimson light. The very air seems to bleed here, reality bending around wounds carved into the earth itself.',
          choices: [
            {
              id: 'examine-barrier',
              text: 'Examine the barrier and warning symbols closely.',
              type: 'insight' as const
            },
            {
              id: 'call-out',
              text: 'Call out to see if anyone is guarding this place.',
              type: 'charm' as const
            },
            {
              id: 'force-entry',
              text: 'Force your way past the barriers.',
              type: 'combat' as const
            }
          ]
        };

      case 'barrier-discovery':
        return {
          speaker: 'Narrator',
          text: understoodRunes 
            ? 'The runes speak of binding and protection—this barrier was not built to keep people out, but to keep something in. Ancient shard-script warns of "the wound that speaks" and "echoes that devour." Your understanding fills you with both knowledge and dread.'
            : 'The barriers are carved with strange runes that seem to shift when you\'re not looking directly at them. Some appear freshly carved, others ancient beyond measure. The wood itself feels wrong—too warm, as if alive.',
          choices: [
            {
              id: 'touch-barrier',
              text: 'Touch the barrier to sense its true nature.',
              type: 'shard' as const
            },
            {
              id: 'study-runes',
              text: 'Study the runic script more carefully.',
              type: 'insight' as const
            },
            {
              id: 'find-way-around',
              text: 'Look for a way to bypass the barrier.',
              type: 'stealth' as const
            }
          ]
        };

      case 'kael-encounter':
        return {
          speaker: 'Kael',
          background: 'Wounded Knight of the Fallen Order',
          text: hasKael 
            ? '"You return to this cursed place, friend. I fear what drew us both here runs deeper than chance. The Woundroot calls to those marked by shard-touched fate. Are you prepared for what lies within?"'
            : '"Hold! This place... it\'s not safe for the unprepared." A bloodied knight emerges from behind the barrier, his armor bearing the sigil of a fallen order. "I\'ve been studying this wound for days. The corruption grows stronger. Are you here to help, or merely to gawk at forbidden mysteries?"',
          choices: [
            {
              id: 'help-kael',
              text: 'Offer to help him with whatever he\'s investigating.',
              type: 'charm' as const
            },
            {
              id: 'question-kael',
              text: 'Ask about his order and why he\'s here.',
              type: 'insight' as const
            },
            {
              id: 'demand-answers',
              text: 'Demand he explain what\'s really happening here.',
              type: 'combat' as const
            }
          ]
        };

      case 'wound-investigation':
        return {
          speaker: hasKael ? 'Kael' : 'Narrator',
          text: hasKael 
            ? '"Look upon the wound itself—where reality tears open and bleeds crystalline sorrow. My order called it a "Sundering Echo"—a place where the great catastrophe still resonates. Touch it, and you touch the memory of the world\'s breaking. Study it, and perhaps we can understand what went wrong."'
            : 'At the grove\'s heart lies the wound itself: a crystalline chasm where reality appears torn. Shard formations grow like frozen tears, each one humming with barely contained power. The trees around it have grown in impossible spirals, as if trying to heal the earth but failing. This is a place where the Sundering\'s echo still rings.',
          choices: [
            {
              id: 'touch-wound',
              text: 'Touch the wound directly and experience its memory.',
              type: 'shard' as const
            },
            {
              id: 'study-crystals',
              text: 'Study the crystal formations without touching.',
              type: 'insight' as const
            },
            {
              id: 'commune-with-spirits',
              text: 'Attempt to commune with the grove\'s wounded spirits.',
              type: 'shard' as const,
              requirement: {
                type: 'background' as const,
                value: 'Oracle'
              }
            }
          ]
        };

      case 'corruption':
        return {
          speaker: 'Narrator',
          text: 'Your forced entry has disturbed something that should have remained dormant. The crimson light flares violently, and shadows begin to coalesce from the bleeding crystals. The wound screams—a sound felt rather than heard—and corrupted spirits begin manifesting from the twisted trees.',
          choices: [
            {
              id: 'fight-corruption',
              text: 'Stand your ground and fight the corrupted spirits.',
              type: 'combat' as const
            },
            {
              id: 'flee-woundroot',
              text: 'Flee before the corruption fully awakens.',
              type: 'stealth' as const
            }
          ]
        };

      case 'resolution':
        return {
          speaker: hasKael ? 'Kael' : 'Narrator',
          text: touchedWound 
            ? (hasKael 
              ? '"The memory you\'ve witnessed... I see it in your eyes. The Sundering was not natural—someone broke the world deliberately. But knowing this, what do we do? The wound remains, bleeding reality itself. We could try to seal it, harness its power, or leave it be."'
              : 'The wound\'s memory burns in your mind—visions of deliberate catastrophe, of someone willingly shattering the world\'s foundation. The knowledge fills you with terrible purpose, but also choice. What should be done with such a place?')
            : (hasKael 
              ? '"You\'ve seen enough to understand the gravity of this place. The wound must be dealt with, but how? My order would have tried to seal it, but they are gone. The choice falls to us."'
              : 'You stand before the wound, having witnessed its nature but not its deepest secrets. Still, the choice remains of what to do with such a place of power and pain.'),
          choices: [
            {
              id: 'seal-wound',
              text: 'Attempt to seal the wound and end its bleeding.',
              type: 'shard' as const
            },
            {
              id: 'harness-power',
              text: 'Try to harness the wound\'s power for yourself.',
              type: 'shard' as const
            },
            {
              id: 'leave-untouched',
              text: 'Leave the wound undisturbed and depart.',
              type: 'default' as const
            }
          ]
        };

      default:
        return {
          speaker: 'Narrator',
          text: 'The Woundroot\'s secrets have been revealed...',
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
    <div className="min-h-screen atmospheric-background relative overflow-hidden">
      
      {/* Enhanced Mystical Background with Distortion Effects */}
      <div className="absolute inset-0">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-60 parallax-layer-1 pixel-perfect"
          style={{ backgroundImage: `url(${sceneHollowroot})` }}
        />
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-30 parallax-layer-2"
          style={{ 
            backgroundImage: `url(${sceneHollowroot})`,
            filter: 'blur(2px) hue-rotate(45deg) saturate(1.3) contrast(1.2)',
            transform: 'scale(1.05)'
          }}
        />
        
        {/* Reality Distortion Effects */}
        <div className="absolute inset-0 bg-gradient-to-br from-destructive/10 via-transparent to-primary/15 animate-pulse" />
        <div className="absolute inset-0 bg-gradient-radial from-transparent via-destructive/5 to-transparent animate-slow-pulse" />
      </div>
      
      {/* Atmospheric Overlays with Enhanced Effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-destructive/20 via-background/10 to-background/90" />
      <div className="mystical-mist opacity-70" />
      
      {/* Floating Particles and Distortion Orbs */}
      <div className="floating-particles opacity-60" />
      <div className="absolute top-1/4 left-1/3 w-8 h-8 bg-destructive/30 rounded-full blur-md animate-float-orb" />
      <div className="absolute top-2/3 right-1/4 w-6 h-6 bg-primary/40 rounded-full blur-sm animate-slow-pulse" style={{ animationDelay: '3s' }} />
      <div className="absolute top-1/2 left-1/5 w-4 h-4 bg-destructive/50 rounded-full blur-lg animate-ping" style={{ animationDelay: '1.5s' }} />
      
      {/* Enhanced Scene Description */}
      <div className="relative z-10 pt-24 px-4">
        <div className="fantasy-border hover-mystical">
          <Card className="max-w-4xl mx-auto bg-card/98 backdrop-blur-lg border-2 border-destructive/40 shadow-deep mystical-glow">
            <div className="p-8 space-y-6">
              <div className="text-center space-y-4">
                <h1 className="text-5xl font-decorative font-bold cinematic-text animate-mystical-pulse text-destructive-foreground">
                  The Woundroot
                </h1>
                <div className="w-56 h-1 bg-gradient-to-r from-destructive via-primary to-destructive mx-auto rounded-full animate-glow-pulse" />
                <p className="text-sm font-fantasy text-destructive/80 italic">
                  "Where reality bleeds and echoes devour"
                </p>
              </div>
              
              <div className="prose prose-invert max-w-none space-y-4">
                <p className="text-muted-foreground leading-relaxed font-prose text-lg">
                  This is <span className="text-destructive font-semibold">forbidden ground</span>—a place where the 
                  <span className="text-primary-glow font-semibold"> Sundering's echo</span> still resonates. 
                  The villagers speak of it only in whispers, and even the bravest hunters turn away at its threshold.
                </p>
                <p className="text-accent/80 italic font-prose">
                  Something here remembers the world's breaking, and it hungers still...
                </p>
              </div>
              
              {/* Enhanced Status Indicators */}
              <div className="flex justify-center space-x-8 pt-4 border-t border-destructive/20">
                <div className="flex items-center space-x-2 text-sm font-fantasy">
                  <div className="w-3 h-3 bg-destructive rounded-full animate-pulse" />
                  <span className="text-destructive/80">Reality Status: Wounded</span>
                </div>
                <div className="flex items-center space-x-2 text-sm font-fantasy">
                  <div className="w-3 h-3 bg-primary rounded-full animate-glow-pulse" />
                  <span className="text-primary/80">Shard Echo: Resonant</span>
                </div>
                <div className="flex items-center space-x-2 text-sm font-fantasy">
                  <div className="w-3 h-3 bg-secondary rounded-full animate-slow-pulse" />
                  <span className="text-secondary/80">Barrier Ward: Active</span>
                </div>
              </div>
              
              {/* Companion Status */}
              {state.activeCompanions.includes('kael') && (
                <div className="pt-4 border-t border-border/30">
                  <div className="flex items-center justify-center space-x-3">
                    <div className="w-6 h-6 bg-accent rounded-full flex items-center justify-center">
                      <span className="text-xs font-bold">K</span>
                    </div>
                    <span className="text-sm font-fantasy text-accent">
                      Kael accompanies you (Loyalty: {state.companionKaelLoyalty})
                    </span>
                  </div>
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