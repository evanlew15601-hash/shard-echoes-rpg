import React from 'react';
import { SceneBuilder, SceneDefinition, SceneUtils } from '../SceneBuilder';
import sceneImage from '@/assets/scene-emberforge.jpg';
import { useGame } from '../GameProvider';
import { questIds } from '@/game-content/embervale/quests/questIds';

const emberforgeSceneDefinition: SceneDefinition = {
  config: {
    id: 'emberforge-ruins',
    title: 'The Emberforge Ruins',
    backgroundImage: sceneImage,
    atmosphereType: 'ancient',
    description:
      'Ancient stone pillars rise from ashen ground, their surfaces still warm to the touch. This was once a great forge where the first Ember Shards were crafted. Now only whispers of flame dance between the crumbling stones.',
    lore:
      'The Emberforge was one of the valley’s earliest shard forges. Legends say its flames never truly died; they merely learned to sleep.',
    statusIndicators: [
      {
        label: 'Forge Heat',
        color: 'bg-destructive',
        animation: 'animate-pulse'
      },
      {
        label: 'Shard Residue',
        color: 'bg-primary',
        animation: 'animate-glow-pulse'
      },
      {
        label: 'Guardian Presence',
        color: 'bg-accent',
        animation: 'animate-float-orb'
      }
    ]
  },
  onSceneEnter: () => [
    SceneUtils.createConsequence('flag', 'emberforgeQuestStarted', true)
  ],
  initialPhase: 'exploration',
  phases: [
    {
      id: 'exploration',
      speaker: 'Narrator',
      text: (state) => {
        const base = `Ancient stone pillars rise from ashen ground, their surfaces still warm to the touch. This was once a great forge where the first Ember Shards were crafted. Now only whispers of flame dance between the crumbling stones.

The air hums with residual magic, and you sense something powerful still lies hidden among the ruins.`;

        const woundrootSealed = state.storyFlags.woundrootSealed === true;
        const woundrootHarnessed = state.storyFlags.woundrootHarnessed === true;
        const woundrootUntouched = state.storyFlags.woundrootUntouched === true;
        const mainPath = state.mainQuestPath;

        let extra = '';

        if (woundrootSealed) {
          extra +=
            '\n\nFaint emberlight shimmers in the cracks between stones, steadier than the bleeding glow you witnessed at Woundroot. Whatever you sealed there has quieted some echoes even this far away.';
        } else if (woundrootHarnessed) {
          extra +=
            '\n\nThe forge’s dormant fire stirs as you approach, shardheat thrumming in time with the power you drew from Woundroot—as if the ruins recognize what you carry.';
        } else if (woundrootUntouched) {
          extra +=
            '\n\nThe silence here feels uneasy, like a forge banked but not cold. It reminds you of the wound at the fortress: dangerous, observed, but left to smolder.';
        }

        if (mainPath === 'emberguard') {
          extra +=
            "\n\nHalf-buried Emberguard sigils mark this site as one your chosen order once watched over. Old patrol routes you half-remember trace themselves across the broken stone in your mind.";
        } else if (mainPath === 'scaledchoir') {
          extra +=
            "\n\nFaded ink lines along a broken plinth bear the mark of the Scaled Choir; someone from your favored scholars once catalogued these flames. You catch yourself mentally outlining how you would classify what remains here.";
        } else if (mainPath === 'independent') {
          extra +=
            '\n\nNo banner flies here now. For an unaffiliated wanderer, that makes this place both opportunity and unclaimed risk.';
        }

        const hasKael = state.activeCompanions.includes('kael');
        const hasLyra = state.activeCompanions.includes('lyra');

        const description = `${base}${extra}`;

        if (hasKael) {
          return `${description}

Kael runs a gloved hand along scorched stone. "Whoever built this knew exactly what they were doing," he mutters. "Forges like this were meant for war, not trade."`;
        }

        if (hasLyra) {
          return `${description}

Lyra scans the ruined battlements with a scout's eye. "Too many blind spots," she says softly. "Whoever held this place expected trouble... and got more than they bargained for."`;
        }

        return description;
      },
      choices: [
        {
          id: 'search-ruins',
          text: 'Search the ruins thoroughly for anything of value or meaning.',
          type: 'insight'
        },
        {
          id: 'return-village',
          text: 'Leave the ruins for now and return to Thornwall Village.',
          type: 'default'
        }
      ],
      onChoice: (choiceId) => {
        if (choiceId === 'search-ruins') {
          return { consequences: [], nextPhase: 'artifact' };
        }

        if (choiceId === 'return-village') {
          return { consequences: [], nextScene: 'thornwall-village' };
        }

        return { consequences: [] };
      }
    },
    {
      id: 'artifact',
      speaker: 'Narrator',
      text: `Deep within the central forge, you discover a pulsing Ember Shard—a fragment of pure fire magic that radiates warmth and power. The shard calls to you, promising great strength to those who wield it.

But ancient warnings carved into the stone speak of guardians who protect such treasures.`,
      choices: [
        {
          id: 'take-ember-shard',
          text: 'Take the Ember Shard and claim its power.',
          type: 'shard'
        },
        {
          id: 'leave-shard',
          text: 'Leave the shard undisturbed, honoring the ancient warnings.',
          type: 'insight'
        }
      ],
      onChoice: (choiceId) => {
        if (choiceId === 'take-ember-shard') {
          const consequences = [
            SceneUtils.createConsequence('equipment', 'ember-shard', {
              id: 'ember-shard',
              name: 'Ember Shard',
              type: 'accessory',
              stats: { attack: 10, insight: 5 },
              description:
                'A fragment of pure fire magic that pulses with ancient power'
            }),
            SceneUtils.createConsequence('faction', 'emberguard', 15, '+')
          ];
          return { consequences, nextPhase: 'guardian' };
        }

        if (choiceId === 'leave-shard') {
          const consequences = [
            SceneUtils.createConsequence('morality', 'morality', 10, '+')
          ];
          return { consequences, nextPhase: 'completion' };
        }

        return { consequences: [] };
      }
    },
    {
      id: 'guardian',
      speaker: 'Flame Guardian',
      background: 'Ancient Forge Sentinel',
      text: (state) => {
        const base = `A towering figure of living flame and molten stone emerges from the forge's heart. The Guardian's eyes burn with ancient wisdom and protective fury. It speaks in a voice like crackling fire:

"Mortal, you have claimed what was not yours to take. Face my trial or return what you have stolen."`;

        const hasKael = state.activeCompanions.includes('kael');
        const hasLyra = state.activeCompanions.includes('lyra');

        if (hasKael) {
          return `${base}

Kael shifts his stance, hand drifting toward his weapon. "I've read about spirits like this," he whispers. "If we stand firm, it will test us—but it respects strength and purpose."`;
        }

        if (hasLyra) {
          return `${base}

Lyra narrows her eyes, watching the Guardian's movements. "It's bound here," she murmurs. "Not mindless. If we speak carefully, it might listen."`;
        }

        return base;
      },
      choices: [
        {
          id: 'fight-guardian',
          text: 'Stand your ground and fight the Guardian.',
          type: 'combat',
          skillCheck: {
            skill: 'combat',
            difficulty: 70,
            successConsequences: [
              SceneUtils.createConsequence('hp', 'hp', 10, '-'),
              SceneUtils.createConsequence('equipment', 'guardian-blessing', {
                id: 'guardian-blessing',
                name: "Guardian's Blessing",
                type: 'accessory',
                stats: { defense: 15, attack: 5 },
                description:
                  'The blessing of an ancient fire guardian, granting protection and strength'
              })
            ],
            failureConsequences: [
              SceneUtils.createConsequence('hp', 'hp', 25, '-'),
              SceneUtils.createConsequence('equipment', 'guardian-blessing', {
                id: 'guardian-blessing',
                name: "Guardian's Blessing",
                type: 'accessory',
                stats: { defense: 12, attack: 3 },
                description:
                  'A hard-won blessing from the forge guardian, tempered by your wounds.'
              })
            ]
          }
        },
        {
          id: 'negotiate',
          text: 'Seek to negotiate, acknowledging the forge’s ancient purpose.',
          type: 'charm',
          skillCheck: {
            skill: 'charm',
            difficulty: 65,
            successConsequences: [
              SceneUtils.createConsequence('morality', 'morality', 20, '+'),
              SceneUtils.createConsequence(
                'equipment',
                'ancient-knowledge',
                {
                  id: 'ancient-knowledge',
                  name: 'Ancient Knowledge',
                  type: 'tool',
                  stats: { insight: 10, charm: 5 },
                  description:
                    'Deep understanding of the ancient arts and forgotten lore'
                }
              )
            ],
            failureConsequences: [
              SceneUtils.createConsequence('morality', 'morality', 5, '+')
            ]
          }
        }
      ],
      onChoice: (choiceId) => {
        // Skill checks handle most consequences; here we only advance the story
        if (choiceId === 'fight-guardian' || choiceId === 'negotiate') {
          return { consequences: [], nextPhase: 'completion' };
        }
        return { consequences: [] };
      }
    },
    {
      id: 'completion',
      speaker: 'Narrator',
      text: `The Emberforge Ruins have revealed their secrets to you. Whether through combat or wisdom, you have proven yourself worthy of the ancient powers that still linger here.

The flames seem to burn brighter as you prepare to leave, as if acknowledging your presence.`,
      choices: [
        {
          id: 'continue',
          text: 'Leave the Emberforge Ruins and return to Thornwall Village.',
          type: 'default'
        }
      ],
      onChoice: (choiceId) => {
        if (choiceId === 'continue') {
          const consequences = [
            SceneUtils.createConsequence(
              'flag',
              'emberforge-explored',
              true
            ),
            SceneUtils.createConsequence(
              'flag',
              'emberforgeQuestComplete',
              true
            )
          ];
          return {
            consequences,
            nextScene: 'thornwall-village'
          };
        }
        return { consequences: [] };
      }
    }
  ]
};

export function EmberforgeRuins() {
  const { state, dispatch } = useGame();

  // Start Emberforge Ruins quest when the quest is marked as started
  React.useEffect(() =&gt; {
    if (
      state.storyFlags.emberforgeQuestStarted === true &amp;&amp;
      !state.quests.active.some((q) =&gt; q.questId === questIds.EMBERFORGE_RUINS) &amp;&amp;
      !state.quests.completed.includes(questIds.EMBERFORGE_RUINS)
    ) {
      dispatch({
        type: 'START_QUEST',
        questId: questIds.EMBERFORGE_RUINS,
        initialStageId: 'investigation',
      });
    }
  }, [
    state.storyFlags.emberforgeQuestStarted,
    state.quests.active,
    state.quests.completed,
    dispatch,
  ]);

  // Complete Emberforge Ruins quest when the completion flag is set
  React.useEffect(() =&gt; {
    if (
      state.storyFlags.emberforgeQuestComplete === true &amp;&amp;
      !state.quests.completed.includes(questIds.EMBERFORGE_RUINS)
    ) {
      dispatch({
        type: 'ADVANCE_QUEST_STAGE',
        questId: questIds.EMBERFORGE_RUINS,
        stageId: 'resolution',
      });
      dispatch({
        type: 'COMPLETE_QUEST',
        questId: questIds.EMBERFORGE_RUINS,
      });
    }
  }, [state.storyFlags.emberforgeQuestComplete, state.quests.completed, dispatch]);

  return &lt;SceneBuilder sceneDefinition={emberforgeSceneDefinition} /&gt;;
}