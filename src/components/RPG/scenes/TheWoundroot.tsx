import React, { useState } from 'react';
import { DialogueSystem } from '../DialogueSystem';
import { CombatSystem } from '../CombatSystem';
import { useGame } from '../GameProvider';
import { Card } from '@/components/ui/card';
import sceneHollowroot from '@/assets/scene-hollowroot.jpg';
import { questIds } from '@/game-content/embervale/quests/questIds';

export function TheWoundroot() {
  const { state, dispatch } = useGame();
  const [scenePhase, setScenePhase] = useState<'approach' | 'barrier-discovery' | 'kael-encounter' | 'wound-investigation' | 'corruption' | 'combat' | 'resolution'>('approach');

  const handleChoice = (choiceId: string) => {
    // Prevent choice repetition by updating scene phase immediately
    const currentPhase = scenePhase;
    
    switch (currentPhase) {
      case 'approach':
        if (choiceId === 'examine-barrier') {
          // Start Woundroot quest tracking when the player engages with the site
          dispatch({
            type: 'START_QUEST',
            questId: questIds.WOUNDROOT_FORTRESS,
            initialStageId: 'investigation',
          });
          setScenePhase('barrier-discovery');
        } else if (choiceId === 'call-out') {
          dispatch({ type: 'ADJUST_MORALITY', value: 5 });
          dispatch({
            type: 'START_QUEST',
            questId: questIds.WOUNDROOT_FORTRESS,
            initialStageId: 'investigation',
          });
          setScenePhase('kael-encounter');
        } else if (choiceId === 'force-entry') {
          dispatch({ type: 'ADJUST_MORALITY', value: -10 });
          dispatch({
            type: 'START_QUEST',
            questId: questIds.WOUNDROOT_FORTRESS,
            initialStageId: 'investigation',
          });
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
          dispatch({
            type: 'ADJUST_COMPANION_LOYALTY',
            companion: 'kael',
            value: 20
          });
          dispatch({ type: 'ADJUST_MORALITY', value: 15 });
          dispatch({
            type: 'SET_STORY_FLAG',
            flag: 'kaelTrustsPlayer',
            value: true
          });
          dispatch({ type: 'ADD_COMPANION', companion: 'kael' });
          dispatch({
            type: 'SET_STORY_FLAG',
            flag: 'kaelJoined',
            value: true
          });
        } else if (choiceId === 'question-kael') {
          dispatch({
            type: 'ADJUST_COMPANION_LOYALTY',
            companion: 'kael',
            value: 5
          });
          dispatch({
            type: 'SET_STORY_FLAG',
            flag: 'kaelQuestioned',
            value: true
          });
        } else if (choiceId === 'demand-answers') {
          dispatch({
            type: 'ADJUST_COMPANION_LOYALTY',
            companion: 'kael',
            value: -10
          });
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
        dispatch({
          type: 'ADVANCE_QUEST_STAGE',
          questId: questIds.WOUNDROOT_FORTRESS,
          stageId: 'discovery',
        });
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
        
        // Mark this major encounter as a completed quest path
        dispatch({
          type: 'SET_STORY_FLAG',
          flag: 'woundrootQuestComplete',
          value: true
        });
        dispatch({
          type: 'ADVANCE_QUEST_STAGE',
          questId: questIds.WOUNDROOT_FORTRESS,
          stageId: 'resolution',
        });
        dispatch({
          type: 'COMPLETE_QUEST',
          questId: questIds.WOUNDROOT_FORTRESS,
        });
        
        // Unlock next areas based on choices
        dispatch({ type: 'UNLOCK_SCENE', scene: 'emberforge-ruins' });
        if (state.storyFlags.kaelJoined === true) {
          dispatch({ type: 'UNLOCK_SCENE', scene: 'companion-kael' });
        }
        if (state.factionScaledChoir > 20) {
          dispatch({ type: 'UNLOCK_SCENE', scene: 'hermit-cave' });
        }
        
        // Complete the scene and move to village quest
        dispatch({ type: 'COMPLETE_SCENE', scene: 'the-woundroot' });
        dispatch({ type: 'UNLOCK_SCENE', scene: 'village-quest' });
        dispatch({ type: 'SET_SCENE', scene: 'village-quest' });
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
    const metKaelBefore =
      state.storyFlags.helpedStranger === true ||
      state.storyFlags.kaelJoined === true ||
      state.storyFlags.promisedKael === true ||
      state.storyFlags.liedToKael === true;
    const heardWoundrootRumors =
      state.storyFlags.heardWoundrootRumors === true;
    const knownWoundrootLocation =
      state.storyFlags.knownWoundrootLocation === true;
    const guardHelpOffered = state.storyFlags.guardHelpOffered === true;
    
    switch (scenePhase) {
      case 'approach': {
        const baseText =
          'Before you rises the Woundroot Fortress—a massive stone barricade built around something the villagers refuse to name. Ancient walls topped with iron spikes surround a grove of twisted trees, while crystalline formations pulse with crimson light beyond the barrier. Runes carved deep into the stone shimmer with protective magic, yet something about this place calls to you... and the magical ward seems to part at your approach.';
        const hasVillageKnowledge = heardWoundrootRumors || knownWoundrootLocation;
        let extraText = '';

        if (hasVillageKnowledge) {
          extraText += ' The villagers\' warnings about this place suddenly feel painfully literal now that you stand before it.';
        }
        if (guardHelpOffered) {
          extraText += ' You remember promising Captain Aldara you\'d help defend Thornwall; every shard-lit crack in the stone here feels like the root of that promise.';
        }

        return {
          speaker: 'Narrator',
          text: extraText ? `${baseText}\n\n${extraText}` : baseText,
          choices: [
            {
              id: 'examine-barrier',
              text: 'Study the fortress walls and magical runes protecting this place.',
              type: 'insight' as const
            },
            {
              id: 'call-out',
              text: 'Call out to any guards who might be watching.',
              type: 'charm' as const
            },
            {
              id: 'force-entry',
              text: 'Test the magical barrier with your bare hands.',
              type: 'shard' as const
            }
          ]
        };
      }

      case 'barrier-discovery':
        return {
          speaker: 'Narrator',
          text: understoodRunes 
            ? 'The fortress runes speak of ancient containment—this was built not to keep people out, but to keep something terrible within. The shard-script warns of "the wound that bleeds reality" and "echoes that devour hope." Yet the barrier recognizes something in you, allowing passage where others would be turned away.'
            : 'The fortress walls tower above you, covered in protective runes that pulse with subtle magic. Some inscriptions appear freshly carved by master runecrafters, others seem older than the valley itself. The magical barrier shimmers like heat waves, yet somehow you sense it will allow you passage.',
          choices: [
            {
              id: 'touch-barrier',
              text: 'Place your hand on the magical ward and let it test you.',
              type: 'shard' as const
            },
            {
              id: 'study-runes',
              text: 'Study the protective runes covering the fortress walls.',
              type: 'insight' as const
            },
            {
              id: 'find-way-around',
              text: 'Search for a hidden entrance around the fortress.',
              type: 'stealth' as const
            }
          ]
        };

      case 'kael-encounter':
        return {
          speaker: 'Kael',
          background: 'Wounded Knight of the Fallen Order',
          text: hasKael
            ? '"You return to this fortress of sorrows, friend. The barrier recognizes you as it does me—we are both marked by the same strange fate. The wound within grows restless. Are you prepared to face what the ancients sealed away?"'
            : metKaelBefore
            ? '"You again," the bloodied knight says, a flicker of recognition cutting through the pain. "The wards remember you as they do me. Whatever spared us at the crash site clearly was not finished with either of us. If you\'re here, the valley wants us both at this wound. Will you stand with me this time?"'
            : '"Wait!" A bloodied knight emerges from the fortress gatehouse, his armor bearing the sigil of a fallen order. "The barrier... it\'s letting you through. In all my days guarding this place, I\'ve never seen the wards part for anyone but..." He studies you intently. "What are you?"',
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
              disabled: state.background !== 'Oracle',
              description:
                state.background === 'Oracle'
                  ? undefined
                  : 'Requires: Oath-Listener (Oracle) background',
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
          text: 'Your reckless probing of the magical barrier has triggered ancient defenses. The fortress walls blaze with protective fire as the ward turns hostile, recognizing you as a threat. Crystalline guardians begin emerging from the fortress walls themselves—constructs of living stone and magic, built to destroy anything that would breach the containment.',
          choices: [
            {
              id: 'fight-corruption',
              text: 'Stand your ground and fight the fortress guardians.',
              type: 'combat' as const
            },
            {
              id: 'flee-woundroot',
              text: 'Retreat before the defenses fully activate.',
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
    const crystalGuardians = [
      {
        id: 'crystal-guardian-1',
        name: 'Fortress Guardian',
        maxHp: 60,
        currentHp: 60,
        attack: 12,
        defense: 8,
        speed: 10,
        actions: [
          {
            id: 'crystal-lance',
            name: 'Crystal Lance',
            type: 'attack' as const,
            damage: 15,
            accuracy: 80,
            description: 'A piercing magical attack.'
          },
          {
            id: 'fortress-ward',
            name: 'Fortress Ward',
            type: 'defend' as const,
            accuracy: 100,
            description: 'Raises magical defenses.'
          }
        ],
        weaknesses: ['combat'],
        resistances: ['stealth']
      }
    ];

    return (
      <CombatSystem
        enemies={crystalGuardians}
        onCombatEnd={handleCombatEnd}
        environment="ruins"
      />
    );
  }

  return (
    <div className="game-screen atmospheric-background">
      
      {/* Enhanced Mystical Background with Distortion Effects */}
      <div className="game-background">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-60 parallax-layer-1 pixel-perfect"
          style={{ backgroundImage: `url(${sceneHollowroot})` }}
        />
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-30 parallax-layer-2"
          style={{ 
            backgroundImage: `url(${sceneHollowroot})`,
            filter: 'blur(2px) hue-rotate(45deg) saturate(1.3) contrast(1.2)'
          }}
        />
        
        {/* Reality Distortion Effects */}
        <div className="absolute inset-0 bg-gradient-to-br from-destructive/10 via-transparent to-primary/15 animate-glow-pulse" />
        <div className="absolute inset-0 bg-gradient-radial from-transparent via-destructive/5 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-destructive/20 via-background/10 to-background/90" />
      </div>
      
      {/* Atmospheric Overlays */}
      <div className="mystical-mist opacity-70" />
      
      {/* Floating Particles and Distortion Orbs */}
      <div className="floating-particles opacity-60" />
      <div className="absolute top-1/4 left-1/3 w-8 h-8 bg-destructive/30 rounded-full blur-md animate-float-orb" />
      <div className="absolute top-2/3 right-1/4 w-6 h-6 bg-primary/40 rounded-full blur-sm" style={{ animation: 'float 50s ease-in-out infinite', animationDelay: '3s' }} />
      <div className="absolute top-1/2 left-1/5 w-4 h-4 bg-destructive/50 rounded-full blur-lg animate-ping" style={{ animationDelay: '1.5s' }} />

      {/* Cinematic framing */}
      <div className="game-vignette" />
      <div className="game-letterbox" />
      
      {/* Enhanced Scene Description */}
      <div className="game-content pt-24 pb-32">
        <div className="fantasy-border hover-mystical">
          <Card className="card-scene max-w-4xl mx-auto border-destructive/40">
            <div className="p-8 space-y-6">
              <div className="text-center space-y-4">
                <h1 className="heading-scene cinematic-text text-destructive-foreground">
                  The Woundroot Fortress
                </h1>
                <div className="w-56 h-1 bg-gradient-to-r from-destructive via-primary to-destructive mx-auto rounded-full" />
                <p className="text-sm font-fantasy text-destructive/80 italic">
                  "Ancient walls that guard forbidden sorrows"
                </p>
              </div>
              
              <div className="prose prose-invert max-w-none space-y-4">
                <p className="body-dialogue text-muted-foreground">
                  This <span className="text-destructive font-semibold">fortress of sorrows</span> was built by ancient masons to contain something that should never be released. 
                  The <span className="text-primary-glow font-semibold">magical barriers</span> have stood for centuries, 
                  yet they recognize you as worthy of passage. The villagers speak of it only in whispers.
                </p>
                <p className="body-dialogue text-accent/80 italic">
                  Whatever lies within these walls, it has been waiting for someone like you...
                </p>
              </div>
              
              {/* Enhanced Status Indicators */}
              <div className="flex justify-center space-x-8 pt-4 border-t border-destructive/20">
                <div className="flex items-center space-x-2 text-sm font-fantasy">
                  <div className="w-3 h-3 bg-destructive rounded-full animate-pulse" />
                  <span className="text-destructive/80">Containment: Sealed</span>
                </div>
                <div className="flex items-center space-x-2 text-sm font-fantasy">
                  <div className="w-3 h-3 bg-primary rounded-full animate-pulse" />
                  <span className="text-primary/80">Ward Status: Permeable</span>
                </div>
                <div className="flex items-center space-x-2 text-sm font-fantasy">
                  <div className="w-3 h-3 bg-secondary rounded-full animate-pulse" />
                  <span className="text-secondary/80">Fortress: Ancient</span>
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
      <DialogueSystem
        speaker={sceneContent.speaker}
        text={sceneContent.text}
        choices={sceneContent.choices.length > 0 ? sceneContent.choices : [
          {
            id: '__fallback_thornwall',
            text: 'Return to Thornwall Charter Station.',
            type: 'default' as const,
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
          if (choiceId === '__fallback_thornwall') {
            dispatch({ type: 'UNLOCK_SCENE', scene: 'thornwall-village' });
            dispatch({ type: 'SET_SCENE', scene: 'thornwall-village' });
            return;
          }
          handleChoice(choiceId);
        }}
      />
    </div>
  );
}