import React from 'react';
import { SceneBuilder, SceneDefinition, SceneUtils } from '../SceneBuilder';
import sceneImage from '@/assets/embervale-hero.jpg';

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
      text: `Inside the cave, an elderly figure sits cross-legged before a small fire. His eyes are clouded with age, but his gaze seems to see far more than most. Ancient texts and curious artifacts line the cave walls.

"I have been expecting you, young one," he says in a voice like rustling leaves. "The corruption spreads, and the valley calls for heroes. What brings you to my humble dwelling?"`,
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
        return hasScaledChoir
          ? `The hermit nods thoughtfully and reaches for an ancient tome bound in weathered leather.

"The corruption you see is but a symptom," he explains. "Long ago, three powers held the valley in balance—the Emberguard who protected, the Scaled Choir who preserved knowledge, and the Voidwalkers who sought to understand the spaces between."

He studies you for a long moment. "You already carry the Choir's favor. That path values patience and understanding. Will you walk it further?"`
          : `The hermit nods thoughtfully and reaches for an ancient tome bound in weathered leather.

"The corruption you see is but a symptom," he explains. "Long ago, three powers held the valley in balance—the Emberguard who protected, the Scaled Choir who preserved knowledge, and the Voidwalkers who sought to understand the spaces between."

He offers you a small, glowing stone. "This contains a fragment of the old wisdom. It will sharpen your insight into shard-warped places. Will you accept this burden?"`;
      },
      choices: [
        {
          id: 'accept-wisdom',
          text: 'Accept the hermit’s wisdom and the burden that comes with it.',
          type: 'insight'
        },
        {
          id: 'decline-wisdom',
          text: 'Decline respectfully—you are not ready for such responsibility.',
          type: 'default'
        }
      ],
      onChoice: (choiceId, state) => {
        if (choiceId === 'accept-wisdom') {
          const consequences = [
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
          ];
          return { consequences, nextPhase: 'departure' };
        }

        if (choiceId === 'decline-wisdom') {
          const consequences = [
            SceneUtils.createConsequence('morality', 'morality', 5, '-'),
            SceneUtils.createConsequence('flag', 'met-hermit', true)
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
        return learned
          ? `The hermit's wisdom weighs heavily in your mind as you prepare to leave. The glowing stone pulses gently in your pack, a reminder of the greater purpose that now guides your steps.

"Use this knowledge well," the hermit calls after you. "The valley's fate may depend on it."`
          : `The hermit watches you with understanding eyes as you take your leave.

"Not all are ready for such burdens," he says gently. "Perhaps our paths will cross again when the time is right."`;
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
          return { consequences: [], nextScene: 'thornwall-village' };
        }
        return { consequences: [] };
      }
    }
  ]
};

export function HermitCave() {
  return <SceneBuilder sceneDefinition={hermitSceneDefinition} />;
}