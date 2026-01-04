import { parse } from 'yaml';
import type { QuestId } from './questIds';
import questsYaml from './embervale-quests.yaml?raw';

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

interface QuestYamlShape {
  quests: {
    id: QuestId;
    name: string;
    type: 'main' | 'side';
    summary: string;
    stages: {
      id: QuestStageId;
      label: string;
      description: string;
    }[];
  }[];
}

function buildQuestMap(yamlText: string): Record<QuestId, QuestDefinition> {
  const data = parse(yamlText) as QuestYamlShape;

  const map: Partial<Record<QuestId, QuestDefinition>> = {};

  for (const quest of data.quests) {
    map[quest.id] = {
      id: quest.id,
      name: quest.name,
      type: quest.type,
      summary: quest.summary,
      stages: quest.stages.map((stage) => ({
        id: stage.id,
        label: stage.label,
        description: stage.description,
      })),
    };
  }

  return map as Record<QuestId, QuestDefinition>;
}

export const embervaleQuests = buildQuestMap(questsYaml);

export function getQuestDefinition(
  questId: QuestId,
): QuestDefinition | undefined {
  return embervaleQuests[questId];
}