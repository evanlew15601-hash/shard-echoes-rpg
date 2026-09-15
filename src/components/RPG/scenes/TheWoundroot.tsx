import React, { useState } from 'react';
import { DialogueSystem } from '../DialogueSystem';
import { CombatSystem } from '../CombatSystem';
import { useGame } from '../GameProvider';
import { Card } from '@/components/ui/card';
import { SceneShell } from './SceneShell';
import { toast } from '@/components/ui/sonner';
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
          // Aggression here provokes the wardline's enforcers — jump to combat.
          setScenePhase('corruption');
          return;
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
          dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' });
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
        } else if (choiceId === 'echo-suture') {
          // Requires the Woundroot Shard Echo modification unlocked by defeating the guardians.
          dispatch({ type: 'SET_STORY_FLAG', flag: 'woundrootSealed', value: true });
          dispatch({ type: 'SET_STORY_FLAG', flag: 'woundrootEchoSutured', value: true });
          dispatch({ type: 'ADJUST_MORALITY', value: 15 });
          dispatch({ type: 'ADJUST_SKILL', skill: 'arcana', value: 10 });
          dispatch({ type: 'ADJUST_FACTION', faction: 'scaledchoir', value: 15 });
          dispatch({ type: 'ADJUST_FACTION', faction: 'emberguard', value: 10 });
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

        // Falling action: the council must now answer for the staged attacks.
        dispatch({ type: 'SET_STORY_FLAG', flag: 'reckoningMarked', value: true });
        dispatch({ type: 'SET_STORY_FLAG', flag: 'tutorialStage', value: 'falling' });
        dispatch({ type: 'UNLOCK_SCENE', scene: 'thornwall-reckoning' });

        // Complete the scene and let the player choose travel via the world map
        dispatch({ type: 'COMPLETE_SCENE', scene: 'the-woundroot' });
        dispatch({ type: 'UNLOCK_SCENE', scene: 'village-quest' });
        dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' });
        break;
    }
  };

  const handleCombatEnd = (result: 'victory' | 'defeat' | 'escape') => {
    if (result === 'victory') {
      dispatch({ type: 'ADJUST_MORALITY', value: 10 });
      dispatch({ type: 'SET_STORY_FLAG', flag: 'foughtCorruption', value: true });

      // Unlock the Woundroot-flavored Shard Power modification, but only once.
      if (state.storyFlags.woundrootShardEcho !== true) {
        dispatch({ type: 'SET_STORY_FLAG', flag: 'woundrootShardEcho', value: true });
        dispatch({ type: 'SET_STORY_FLAG', flag: 'hasShardFragment', value: true });
        dispatch({ type: 'ADJUST_SKILL', skill: 'arcana', value: 10 });
        dispatch({
          type: 'ADD_EQUIPMENT',
          equipment: {
            id: 'woundroot-shard-echo',
            name: 'Woundroot Shard Echo',
            type: 'accessory',
            stats: { insight: 5, charm: 0, defense: 2 },
            description:
              "A splinter of guardian-shardglass, still humming with the wardline's judgement. It grants a mod to your Shard Blast: strikes echo the ward's enforcement, staggering the target.",
          },
        });
        dispatch({
          type: 'APPEND_DIALOGUE_LOG',
          entries: [
            {
              kind: 'system',
              sceneId: 'the-woundroot',
              text: 'Shard Power modification unlocked: Woundroot Echo. Shard Blast now carries the wardline’s enforcement, staggering the target on hit. (+10 Arcana, +Woundroot Shard Echo accessory.)',
            },
          ],
        });
        toast('Shard Power modified: Woundroot Echo', {
          description:
            'Your Shard Blast now staggers on hit. +10 Arcana. Woundroot Shard Echo added to inventory.',
        });
      }

      setScenePhase('wound-investigation');
    } else if (result === 'defeat') {
      // Let the reducer-driven game-over flow take over (hp reaches 0 in CombatSystem).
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
    const hasShardEcho = state.storyFlags.woundrootShardEcho === true;

    switch (scenePhase) {
      case 'approach': {
        const baseText =
          'Before you rises the Woundroot Containment—an old Concord-era barricade built around something the valley refuses to name directly. Ancient walls topped with iron spines surround a grove of twisted trees, while shardglass formations pulse with a dull, bruised light beyond the wardline. Runes carved deep into the stone hum with civic wardcraft: not temple magic, but infrastructure. And the boundary does something unsettling as you approach: it does not weaken. It *judges*.';
        const hasVillageKnowledge = heardWoundrootRumors || knownWoundrootLocation;
        let extraText = '';

        if (hasVillageKnowledge) {
          extraText += ' The villagers\' warnings about this place suddenly feel painfully literal now that you stand before it.';
        }
        if (guardHelpOffered) {
          extraText += ' You remember the gate watch\'s warning: if you go in, bring back something they can write down. Not a story. Proof.';
        }

        return {
          speaker: 'Narrator',
          text: extraText ? `${baseText}\n\n${extraText}` : baseText,
          choices: [
            {
              id: 'examine-barrier',
              text: 'Study the wardline and the rune clauses cut into the stone.',
              type: 'insight' as const
            },
            {
              id: 'call-out',
              text: 'Call out—signal to Kael and any watchers in the gatehouse.',
              type: 'charm' as const
            },
            {
              id: 'force-entry',
              text: 'Test the wardline with your bare hand. See what it does to your story.',
              type: 'shard' as const
            }
          ]
        };
      }

      case 'barrier-discovery':
        return {
          speaker: 'Narrator',
          text: understoodRunes
            ? 'The runes are Concord ward-law rendered into stone: containment clauses, entry exceptions, and a warning written like a contract. This was built not to keep people out, but to keep something *inside*—and to keep the record clean if it ever escaped. The ward does not open for the worthy. It opens for the consistent.'
            : 'The barricade towers above you, covered in ward-runes that pulse with a restrained, administrative steadiness. Some marks look recent—patchwork repairs after the Echo. Others are older than Thornwall’s charter. The wardline shimmers like heat, but the feeling isn’t invitation. It’s evaluation.',
          choices: [
            {
              id: 'touch-barrier',
              text: 'Lay your palm on the wardline and let it test you.',
              type: 'shard' as const
            },
            {
              id: 'study-runes',
              text: 'Read the rune clauses and look for an exception you can invoke.',
              type: 'insight' as const
            },
            {
              id: 'find-way-around',
              text: 'Search for a service gap—some place the ward forgets it’s meant to be seen.',
              type: 'stealth' as const
            }
          ]
        };

      case 'kael-encounter':
        return {
          speaker: 'Kael',
          background: 'Emberguard Scout',
          text: hasKael
            ? '"Here we are," Kael says quietly. "Woundroot. Old containment. The ward doesn\'t just block—it judges for consistency. If you can\'t keep your own story straight, it turns you away." He glances at the runes. "After the crisis years, people started treating judgement as mercy."'
            : metKaelBefore
            ? '"You again," Kael says, recognition cutting through the fatigue. "If you\'re here, you\'re either chasing answers—or you\'re carrying them. Either way, don\'t treat the ward like a door. Treat it like a clerk."'
            : '"Hold," a tired voice calls from the gatehouse. An Emberguard scout steps into view, watching your hands and your shadow. "The ward\'s reacting to you. That\'s… rare. Tell me what you are, before the boundary decides for us."',
          choices: [
            {
              id: 'help-kael',
              text: 'Tell him you’ll follow procedure and help keep the record clean.',
              type: 'charm' as const
            },
            {
              id: 'question-kael',
              text: 'Ask what Thornwall has logged about this site since the Echo.',
              type: 'insight' as const
            },
            {
              id: 'demand-answers',
              text: 'Demand he say what’s inside—without the charter varnish.',
              type: 'combat' as const
            }
          ]
        };

      case 'wound-investigation': {
        const baseText = hasKael
          ? '"That\'s the tear," Kael says. "Not a monster. Not a curse. A fault in the lattice that never finished closing." The air tastes of metal and old ink. "Touch it and you\'ll feel the Echo\'s logic. Study it and we might learn what kind of mandate someone tried to write into the world."'
          : 'At the grove\'s heart lies the tear: a shardglass chasm where the ward lattice seems to have split and then forgotten how to heal. Crystal formations cling like frozen punctuation, each one humming with barely contained boundary-logic. The trees around it have grown in spirals, as if trying to stitch the earth closed and failing.';
        const echoText = hasShardEcho
          ? '\n\nThe splinter you took from the guardian hums against your ribs, matching the tear\'s cadence. When you focus, the wardline\'s judgement runs through you as a low, steady chord — and, this close, the tear seems almost to lean toward it.'
          : '';
        return {
          speaker: hasKael ? 'Kael' : 'Narrator',
          text: `${baseText}${echoText}`,
          choices: [
            {
              id: 'touch-wound',
              text: 'Touch the tear directly and take its logic into your body.',
              type: 'shard' as const
            },
            {
              id: 'study-crystals',
              text: 'Study the shardglass formations without touching.',
              type: 'insight' as const
            },
            {
              id: 'commune-with-spirits',
              text: 'Listen for oath-residue in the lattice—voices that don’t know they’re dead.',
              type: 'shard' as const,
              disabled: state.background !== 'Oracle',
              description:
                state.background === 'Oracle'
                  ? undefined
                  : 'Requires: Oath-Listener background',
              requirement: {
                type: 'background' as const,
                value: 'Oracle'
              }
            }
          ]
        };
      }

      case 'corruption':
        return {
          speaker: 'Narrator',
          text: 'Your probing trips a clause you didn\'t know existed. The wardline flares—hot, precise, and offended. The barricade doesn\'t rage. It enforces. Shardglass guardians pull themselves from the stone like a signature forming in ink, built to destroy anything that would breach containment without admissible cause.',
          choices: [
            {
              id: 'fight-corruption',
              text: 'Stand your ground and fight the guardians.',
              type: 'combat' as const
            },
            {
              id: 'flee-woundroot',
              text: 'Retreat before the ward decides you are a problem to correct.',
              type: 'stealth' as const
            }
          ]
        };

      case 'resolution':
        return {
          speaker: hasKael ? 'Kael' : 'Narrator',
          text: touchedWound
            ? (hasKael
              ? '"You felt it," Kael says. "The Echo wasn\'t just noise. It was a decision—someone forcing an argument into the world so hard the wards screamed." He looks away, jaw tight. "But the tear is still here. We can try to seal it. We can try to use it. Or we can leave it and pretend that\'s neutrality."'
              : 'The tear\'s memory burns behind your eyes—visions of someone forcing a decision into the ward lattice until it fractured. The knowledge tastes like ash and precedent. And now you have to choose what to do with the fault that remains.')
            : (hasKael
              ? '"You\'ve seen enough," Kael says. "This isn\'t a shrine. It\'s a structural failure. The question is whether we repair it, exploit it, or leave it to keep judging whoever comes next."'
              : 'You stand before the fault in the lattice, close enough to feel the ward logic tugging at your story. The choice remains of what to do with such a place of power and liability.'),
          choices: [
            ...(hasShardEcho
              ? [{
                  id: 'echo-suture',
                  text: 'Channel the Woundroot Echo — let the shard splinter suture the tear along the ward\'s own logic.',
                  type: 'shard' as const,
                  description: 'Uses your unlocked Woundroot Shard Echo modification.',
                }]
              : []),
            {
              id: 'seal-wound',
              text: 'Attempt to seal the tear and reduce the aftershocks.',
              type: 'shard' as const
            },
            {
              id: 'harness-power',
              text: 'Try to harness the tear’s logic for yourself.',
              type: 'shard' as const
            },
            {
              id: 'leave-untouched',
              text: 'Leave it. Don’t become part of the record.',
              type: 'default' as const
            }
          ]
        };

      default:
        return {
          speaker: 'Narrator',
          text: 'The Woundroot’s record has been updated…',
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
        name: 'Wardline Guardian',
        maxHp: 60,
        currentHp: 60,
        attack: 12,
        defense: 8,
        speed: 10,
        actions: [
          {
            id: 'crystal-lance',
            name: 'Shardglass Lance',
            type: 'attack' as const,
            damage: 15,
            accuracy: 80,
            description: 'A piercing ward-formed attack.'
          },
          {
            id: 'fortress-ward',
            name: 'Ward Reinforcement',
            type: 'defend' as const,
            accuracy: 100,
            description: 'Raises defensive clauses.'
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
    <SceneShell
      backgroundImage={sceneHollowroot}
      atmosphere="corrupted"
      overlayClassName="bg-gradient-to-b from-destructive/20 via-background/10 to-background/90"
      atmosphericExtras={
        <>
          <div className="mystical-mist opacity-70" />
          <div className="absolute top-1/4 left-1/3 w-8 h-8 bg-destructive/30 rounded-full blur-md animate-float-orb" />
          <div className="absolute top-2/3 right-1/4 w-6 h-6 bg-primary/40 rounded-full blur-sm" style={{ animation: 'float 50s ease-in-out infinite', animationDelay: '3s' }} />
          <div className="absolute top-1/2 left-1/5 w-4 h-4 bg-destructive/50 rounded-full blur-lg animate-ping" style={{ animationDelay: '1.5s' }} />
        </>
      }
      sidebar={
        <Card className="bg-card/90 backdrop-blur-sm border-destructive/30 p-4 w-[240px]">
          <h3 className="heading-ui mb-3">Woundroot Status</h3>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Phase</span>
              <span className="font-medium capitalize">{scenePhase.replace('-', ' ')}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Containment</span>
              <span className="text-destructive/90">Active</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Ward</span>
              <span className="text-primary/90">Evaluating</span>
            </div>
            {state.activeCompanions.includes('kael') && (
              <div className="flex items-center justify-between pt-2 border-t border-border/30">
                <span className="text-muted-foreground">Kael</span>
                <span className="text-accent">Loyalty {state.companionKaelLoyalty}</span>
              </div>
            )}
          </div>
        </Card>
      }
    >

      {/* Scene Description */}
      <div className="game-content pt-4 sm:pt-6 pb-4 px-3 sm:px-6">
        <div className="fantasy-border hover-mystical">
          <Card className="card-scene max-w-4xl mx-auto border-destructive/40">
            <div className="p-4 sm:p-8 space-y-4 sm:space-y-6">
              <div className="text-center space-y-3 sm:space-y-4">
                <h1 className="heading-scene cinematic-text text-destructive-foreground text-2xl sm:text-4xl">
                  The Woundroot Fortress
                </h1>
                <div className="w-40 sm:w-56 h-1 bg-gradient-to-r from-destructive via-primary to-destructive mx-auto rounded-full" />
                <p className="text-xs sm:text-sm font-fantasy text-destructive/80 italic">
                  "Containment clauses carved into stone"
                </p>
              </div>

              <div className="prose prose-invert max-w-none space-y-3 sm:space-y-4">
                <p className="body-dialogue text-muted-foreground text-sm sm:text-base">
                  This <span className="text-destructive font-semibold">containment</span> was built in the Concord’s older days to hold a problem the record refused to name.
                  The <span className="text-primary-glow font-semibold">wardline</span> has stood for centuries—patched, argued over, and quietly exploited—
                  and now it reacts to you with the unsettling attention of a clerk deciding whether you count.
                </p>
                <p className="body-dialogue text-accent/80 italic text-xs sm:text-sm">
                  Whatever lies within these walls, it has been waiting for someone whose story can pass inspection...
                </p>
              </div>

              {/* Status indicators - wrap on mobile, hidden on xl (shown in sidebar) */}
              <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 sm:gap-x-8 pt-3 sm:pt-4 border-t border-destructive/20 xl:hidden">
                <div className="flex items-center space-x-2 text-xs sm:text-sm font-fantasy">
                  <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 bg-destructive rounded-full animate-pulse" />
                  <span className="text-destructive/80">Containment: Active</span>
                </div>
                <div className="flex items-center space-x-2 text-xs sm:text-sm font-fantasy">
                  <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 bg-primary rounded-full animate-pulse" />
                  <span className="text-primary/80">Ward: Evaluating</span>
                </div>
                <div className="flex items-center space-x-2 text-xs sm:text-sm font-fantasy">
                  <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 bg-secondary rounded-full animate-pulse" />
                  <span className="text-secondary/80">Site: Concord-era</span>
                </div>
              </div>

              {/* Companion Status - mobile/tablet only */}
              {state.activeCompanions.includes('kael') && (
                <div className="pt-3 sm:pt-4 border-t border-border/30 xl:hidden">
                  <div className="flex items-center justify-center space-x-3">
                    <div className="w-6 h-6 bg-accent rounded-full flex items-center justify-center">
                      <span className="text-xs font-bold">K</span>
                    </div>
                    <span className="text-xs sm:text-sm font-fantasy text-accent">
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
            id: '__fallback_worldmap',
            text: 'Open the world map.',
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
          if (choiceId === '__fallback_worldmap') {
            dispatch({ type: 'UNLOCK_SCENE', scene: 'thornwall-village' });
            dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' });
            return;
          }
          handleChoice(choiceId);
        }}
      />
    </SceneShell>
  );
}