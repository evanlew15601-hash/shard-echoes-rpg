import type { QuestId } from './questIds';

export type QuestStageId =
  | 'briefing'
  | 'investigation'
  | 'discovery'
  | 'choice'
  | 'resolution';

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

export const embervaleQuests: Record<QuestId, QuestDefinition> = {
  [villageInvestigationQuest.id]: villageInvestigationQuest,
};

export function getQuestDefinition(
  questId: QuestId,
): QuestDefinition | undefined {
  return embervaleQuests[questId];
}