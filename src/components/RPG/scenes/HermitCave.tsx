import React from 'react';
import { SceneBuilder, SceneDefinition, SceneUtils } from '../SceneBuilder';
import sceneImage from '@/assets/scene-awakening.jpg';
import { questIds } from '@/game-content/embervale/quests/questIds';
import { useGame } from '../GameProvider';

const hermitSceneDefinition: SceneDefinition = {
  config: {
    id: 'hermit-cave',
    title: "The Hermit's Cave",
    backgroundImage: sceneImage,
    atmosphereType: 'peaceful',
    description:
      'High in the mountain slopes beyond Thornwall Village, a humble cave entrance is partially hidden by hanging moss and twisted vines. Soft candlelight flickers from within, and the scent of burning herbs drifts on the wind.',
    lore:
      'The villagers speak of a hermit who remembers the valley as it was before the Sundering Echo—one of the few who still walks the old paths.',
    statusIndicators: [
      { label: 'Old Wisdom', color: 'bg-accent', animation: 'animate-pulse' },
      { label: 'Shard Awareness', color: 'bg-primary', animation: 'animate-glow-pulse' },
      { label: 'Danger', color: 'bg-muted', animation: '' }
    ]
  },
  initialPhase: 'approach',
  phases: [
    {
      id: 'approach',
      speaker: 'Narrator',
      text: `High in the mountain slopes beyond Thornwall Village, you find a humble cave entrance partially hidden by hanging moss and twisted vines. Soft candlelight flickers from within, and the scent of burning herbs drifts on the wind.

This must be the dwelling of the hermit the villagers spoke of—the one who knows the old ways and the secrets of the valley.`,
      choices: [
        {
          id: 'enter-cave',
          text: 'Step inside the cave and announce yourself.',
          type: 'default'
        },
        {
          id: 'return-village',
          text: 'Turn back and return to Thornwall Village.',
          type: 'default'
        }
      ],
      onChoice: (choiceId) => {
        if (choiceId === 'enter-cave') {
          return { consequences: [], nextPhase: 'meeting' };
        }
        if (choiceId === 'return-village') {
          return { consequences: [], nextScene: 'thornwall-village' };
        }
        return { consequences: [] };
      }
    },
    {
      id: 'meeting',
      speaker: 'Hermit',
      background: 'Mountain Sage of Thornwall',
      onEnter: () => [
        SceneUtils.createConsequence('flag', 'hermitQuestStarted', true)
      ],
      text: (state) => {
        const base = `Inside the cave, an elderly figure sits cross-legged before a small fire. His eyes are clouded with age, but his gaze seems to see far more than most. Ancient texts and curious artifacts line the cave walls.

"I have been expecting you, young one," he says in a voice like rustling leaves. "The corruption spreads, and the valley calls for heroes. What brings you to my humble dwelling?"`;

        const hasKael = state.activeCompanions.includes('kael');
        const hasLyra = state.activeCompanions.includes('lyra');

        if (hasKael) {
          return `${base}

His gaze lingers on Kael's armor. "And you bring a knight touched by the old orders," he notes. "The past walks beside you."`;
        }

        if (hasLyra) {
          return `${base}

He inclines his head to Lyra. "A watcher of the groves as well. Good. The land needs its guardians now more than ever."`;
        }

        return base;
      },
      choices: [
        {
          id: 'ask-about-corruption',
          text: 'Ask about the corruption in the valley.',
          type: 'insight'
        },
        {
          id: 'offer-help',
          text: 'Offer to help him however you can.',
          type: 'charm'
        },
        {
          id: 'leave-hermit',
          text: 'Excuse yourself and leave quietly.',
          type: 'default'
        }
      ],
      onChoice: (choiceId) => {
        if (choiceId === 'ask-about-corruption') {
          return { consequences: [], nextPhase: 'teaching' };
        }
        if (choiceId === 'offer-help') {
          const consequences = [
            SceneUtils.createConsequence('morality', 'morality', 10, '+')
          ];
          return { consequences, nextPhase: 'teaching' };
        }
        if (choiceId === 'leave-hermit') {
          const consequences = [
            SceneUtils.createConsequence('flag', 'met-hermit', true)
          ];
          return { consequences, nextScene: 'thornwall-village' };
        }
        return { consequences: [] };
      }
    },
    {
      id: 'teaching',
      speaker: 'Hermit',
      background: 'Keeper of Old Paths',
      text: (state) => {
        const hasScaledChoir = state.factionScaledChoir > 20;
        const hasKael = state.activeCompanions.includes('kael');
        const hasLyra = state.activeCompanions.includes('lyra');
        const mainPath = state.mainQuestPath;

        let base = hasScaledChoir
          ? `The hermit nods thoughtfully and reaches for an ancient tome bound in weathered leather.

"The corruption you see is but a symptom," he explains. "Long ago, three powers held the valley in balance—the Emberguard who protected, the Scaled Choir who preserved knowledge, and the Voidwalkers who sought to understand the spaces between."

He studies you for a long moment. "You already carry the Choir's favor. That path values patience and understanding. Will you walk it further?"`
          : `The hermit nods thoughtfully and reaches for an ancient tome bound in weathered leather.

"The corruption you see is but a symptom," he explains. "Long ago, three powers held the valley in balance—the Emberguard who protected, the Scaled Choir who preserved knowledge, and the Voidwalkers who sought to understand the spaces between."

He offers you a small, glowing stone. "This contains a fragment of the old wisdom. It will sharpen your insight into shard-warped places. Will you accept this burden?"`;

        if (mainPath === 'emberguard') {
          base += `

He gives you a searching look. "You walk a soldier's road," he says softly. "Remember that not every wound in this valley can be sealed with steel alone."`;
        } else if (mainPath === 'independent') {
          base += `

"You stand between oaths and banners," he observes. "That distance can help you see clearly—if you do not let it turn into isolation."`;
        }

        if (hasKael) {
          return `${base}

Kael listens in respectful silence, jaw tight. "Balance," he murmurs. "We used to talk about that in the Emberguard. Before everything broke."`;
        }

        if (hasLyra) {
          return `${base}

Lyra relaxes slightly as the hermit speaks. "The groves feel that imbalance," she says quietly. "The trees lean away from places like Woundroot now."`;
        }

        return base;
      },
      choices: [
        {
          id: 'accept-wisdom',
          text: 'Accept the hermit’s wisdom and the burden that comes with it.',
          type: 'insight',
          skillCheck: {
            skill: 'insight',
            difficulty: 50,
            successConsequences: [
              SceneUtils.createConsequence('morality', 'morality', 15, '+'),
              SceneUtils.createConsequence('equipment', 'hermit-wisdom', {
                id: 'hermit-wisdom',
                name: "Hermit's Wisdom",
                type: 'accessory',
                stats: { insight: 5 },
                description: 'Ancient knowledge that grants clarity of thought'
              }),
              SceneUtils.createConsequence('flag', 'learned-hermit-wisdom', true),
              SceneUtils.createConsequence('flag', 'met-hermit', true)
            ],
            failureConsequences: [
              SceneUtils.createConsequence('morality', 'morality', 5, '+'),
              SceneUtils.createConsequence('flag', 'met-hermit', true)
            ]
          }
        },
        {
          id: 'decline-wisdom',
          text: 'Decline respectfully—you are not ready for such responsibility.',
          type: 'default'
        }
      ],
      onChoice: (choiceId) => {
        if (choiceId === 'accept-wisdom') {
          return { consequences: [], nextPhase: 'departure' };
        }
        if (choiceId === 'decline-wisdom') {
          const consequences = [
            SceneUtils.createConsequence('flag', 'met-hermit', true),
            SceneUtils.createConsequence('flag', 'declined-hermit-wisdom', true)
          ];
          return { consequences, nextPhase: 'departure' };
        }
        return { consequences: [] };
      }
    },
    {
      id: 'departure',
      speaker: 'Narrator',
      text: (state) => {
        const learned =
          state.storyFlags['learned-hermit-wisdom'] === true;
        const declined =
          state.storyFlags['declined-hermit-wisdom'] === true;
        const hasKael = state.activeCompanions.includes('kael');
        const hasLyra = state.activeCompanions.includes('lyra');

        let base: string;

        if (learned) {
          base = `The hermit's wisdom weighs heavily in your mind as you prepare to leave. The glowing stone pulses gently in your pack, a reminder of the greater purpose that now guides your steps.

"Use this knowledge well," the hermit calls after you. "The valley's fate may depend on it."`;
        } else if (declined) {
          base = `The hermit watches you with understanding eyes as you decline his offer.

"Not all are ready for such burdens," he says gently. "Knowing your limits is its own kind of wisdom. The valley will still find you when you are prepared."`;
        } else {
          base = `The hermit watches you with understanding eyes as you take your leave.

"Not all are ready for such burdens," he says gently. "Perhaps our paths will cross again when the time is right."`;
        }

        if (hasKael) {
          base = `${base}

Kael walks beside you in thoughtful silence for a time. "I didn't expect to hear the Emberguard mentioned up here," he admits. "Maybe we weren't the only ones trying to hold the line."`;
        }

        if (hasLyra) {
          base = `${base}

Lyra breathes in the cold mountain air. "The valley keeps sending us guides," she says quietly. "We should listen while we still can."`;
        }

        return base;
      },
      choices: [
        {
          id: 'continue',
          text: 'Follow the mountain path back to Thornwall Village.',
          type: 'default'
        }
      ],
      onChoice: (choiceId) => {
        if (choiceId === 'continue') {
          const consequences = [
            SceneUtils.createConsequence('flag', 'hermitQuestComplete', true)
          ];
          return { consequences, nextScene: 'thornwall-village' };
        }
        return { consequences: [] };
      }
    }
  ]
};

export function HermitCave() {
  const { state, dispatch } = useGame();

  // Start the Hermit's Wisdom quest when the hermit quest is marked as started
  React.useEffect(() =&gt; {
    if (
      state.storyFlags.hermitQuestStarted === true &amp;&amp;
      !state.quests.active.some((q) =&gt; q.questId === questIds.HERMIT_WISDOM) &amp;&amp;
      !state.quests.completed.includes(questIds.HERMIT_WISDOM)
    ) {
      dispatch({
        type: 'START_QUEST',
        questId: questIds.HERMIT_WISDOM,
        initialStageId: 'briefing',
      });
    }
  }, [
    state.storyFlags.hermitQuestStarted,
    state.quests.active,
    state.quests.completed,
    dispatch,
  ]);

  // Mark the Hermit's Wisdom quest as completed when the flag is set
  React.useEffect(() =&gt; {
    if (
      state.storyFlags.hermitQuestComplete === true &amp;&amp;
      !state.quests.completed.includes(questIds.HERMIT_WISDOM)
    ) {
      dispatch({
        type: 'ADVANCE_QUEST_STAGE',
        questId: questIds.HERMIT_WISDOM,
        stageId: 'resolution',
      });
      dispatch({
        type: 'COMPLETE_QUEST',
        questId: questIds.HERMIT_WISDOM,
      });
    }
  }, [state.storyFlags.hermitQuestComplete, state.quests.completed, dispatch]);

  return &lt;SceneBuilder sceneDefinition={hermitSceneDefinition} /&gt;;
}