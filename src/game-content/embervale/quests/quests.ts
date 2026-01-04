import type { QuestId } from './questIds';

export type QuestStageId =
  | 'briefing'
  | 'investigation'
  | 'discovery'
  | 'choice'
  | 'resolution'
  | 'training';

export interface QuestStageDefinition {
  id: QuestStageId;
  label: string;
  description: string;
}

export interface QuestDefinition {
  id: QuestId;
  name: string;
  type: 'main' | 'side';
  summary: string;
  stages: QuestStageDefinition[];
}

export const villageInvestigationQuest: QuestDefinition = {
  id: 'village-investigation',
  name: 'Village Investigation',
  type: 'main',
  summary:
    'Investigate mysterious shard-touched attacks on the northern road and uncover the conspiracy threatening Thornwall.',
  stages: [
    {
      id: 'briefing',
      label: 'Briefing',
      description:
        'Hear Captain Aldara’s report about the attacks on caravans and decide whether to accept the investigation.',
    },
    {
      id: 'investigation',
      label: 'Investigation',
      description:
        'Follow leads around Thornwall—interview witnesses, examine tracks, and study corruption to gather evidence.',
    },
    {
      id: 'discovery',
      label: 'Discovery',
      description:
        'Piece together the evidence and confront the truth behind the attacks within the village itself.',
    },
    {
      id: 'choice',
      label: 'Judgement',
      description:
        'Decide how to resolve the conspiracy: expose it, offer redemption, or extract compensation.',
    },
    {
      id: 'resolution',
      label: 'Aftermath',
      description:
        'Witness how Thornwall responds to your decision and prepare to leave the village behind.',
    },
  ],
};

export const woundrootQuest: QuestDefinition = {
  id: 'woundroot-quest',
  name: 'The Woundroot Fortress',
  type: 'main',
  summary:
    'Travel to the Woundroot Fortress to confront the shard-warped wound at the valley’s heart and decide how to deal with its power.',
  stages: [
    {
      id: 'briefing',
      label: 'Rumors and Warnings',
      description:
        'Hear stories in Thornwall about the Woundroot Fortress and the dangers surrounding it.',
    },
    {
      id: 'investigation',
      label: 'Approach and Insight',
      description:
        'Approach the fortress, study its wards, and meet those who guard or are drawn to the wound.',
    },
    {
      id: 'discovery',
      label: 'Heart of the Wound',
      description:
        'Investigate the wound itself, experiment with its power, or commune with the spirits bound to it.',
    },
    {
      id: 'choice',
      label: 'Fate of the Wound',
      description:
        'Choose whether to seal the wound, harness its power, or leave it untouched.',
    },
    {
      id: 'resolution',
      label: 'Echoes in the Valley',
      description:
        'Witness the immediate consequences of your decision for Thornwall and the wider valley.',
    },
  ],
};

export const hermitQuest: QuestDefinition = {
  id: 'hermit-quest',
  name: "Hermit's Wisdom",
  type: 'side',
  summary:
    'Seek out the mountain hermit who remembers Embervale before the Sundering and decide how much of his burden you will accept.',
  stages: [
    {
      id: 'briefing',
      label: 'Whispers of a Hermit',
      description:
        'Learn about the hermit who dwells in the mountains beyond Thornwall and decide whether to seek him out.',
    },
    {
      id: 'investigation',
      label: 'Audience with the Sage',
      description:
        'Meet the hermit in his cave, hear his account of the valley’s history, and listen to his warnings.',
    },
    {
      id: 'choice',
      label: 'Accepting the Burden',
      description:
        'Decide whether to accept the hermit’s wisdom and the responsibilities that come with it, or to decline.',
    },
    {
      id: 'resolution',
      label: 'Returning from the Heights',
      description:
        'Leave the mountain with new insight—or with the conscious decision to carry fewer burdens.',
    },
  ],
};

export const emberforgeQuest: QuestDefinition = {
  id: 'emberforge-quest',
  name: 'Emberforge Ruins',
  type: 'side',
  summary:
    'Explore the Emberforge Ruins, claim an Ember Shard, and face the guardian that judges your worth.',
  stages: [
    {
      id: 'investigation',
      label: 'Ruins of Fire',
      description:
        'Travel to the Emberforge Ruins and investigate the remnants of the ancient shard forge.',
    },
    {
      id: 'discovery',
      label: 'Ember Shard',
      description:
        'Discover the Ember Shard hidden within the forge and decide whether to claim it.',
    },
    {
      id: 'choice',
      label: 'Trial of the Guardian',
      description:
        'Face the flame guardian in combat or attempt to negotiate with it, proving your intentions.',
    },
    {
      id: 'resolution',
      label: 'Blessing of the Forge',
      description:
        'Leave the ruins with new power or knowledge, marked by the forge’s lingering embers.',
    },
  ],
};

export const trainingQuest: QuestDefinition = {
  id: 'training-quest',
  name: 'Training Grounds',
  type: 'side',
  summary:
    'Spend time at the village training grounds to hone your skills under the guidance of local experts.',
  stages: [
    {
      id: 'briefing',
      label: 'Invitation to Train',
      description:
        'Learn about the training grounds and the mentors who can help you improve your abilities.',
    },
    {
      id: 'training',
      label: 'Focused Practice',
      description:
        'Select a skill to focus on and undergo targeted training sessions to raise your proficiency.',
    },
    {
      id: 'resolution',
      label: 'Putting Skills to Use',
      description:
        'Return to your adventures with enhanced skills and a clearer sense of your strengths.',
    },
  ],
};

export const embervaleQuests: Record<QuestId, QuestDefinition> = {
  [villageInvestigationQuest.id]: villageInvestigationQuest,
  [woundrootQuest.id]: woundrootQuest,
  [hermitQuest.id]: hermitQuest,
  [emberforgeQuest.id]: emberforgeQuest,
  [trainingQuest.id]: trainingQuest,
};

export function getQuestDefinition(
  questId: QuestId,
): QuestDefinition | undefined {
  return embervaleQuests[questId];
}