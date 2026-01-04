import { parse } from 'yaml';
import { questIds } from './questIds';
import type { QuestId } from './questIds';
import questsYaml from './embervale-quests.yaml?raw';

export type QuestStageId =
  | 'briefing'
  | 'investigation'
  | 'discovery'
  | 'choice'
  | 'resolution'
  | 'training';

const validStageIds: QuestStageId[] = [
  'briefing',
  'investigation',
  'discovery',
  'choice',
  'resolution',
  'training',
];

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
      id: string;
      label: string;
      description: string;
    }[];
  }[];
}

function buildQuestMap(yamlText: string): Record<QuestId, QuestDefinition> {
  const data = parse(yamlText) as Partial<QuestYamlShape>;

  if (!data || !Array.isArray(data.quests)) {
    throw new Error(
      'Invalid Embervale quest YAML: expected a "quests" array at the top level.',
    );
  }

  const knownIds = new Set<QuestId>(Object.values(questIds));
  const seenIds = new Set<QuestId>();
  const map: Partial<Record<QuestId, QuestDefinition>> = {};

  for (const quest of data.quests) {
    if (!knownIds.has(quest.id)) {
      throw new Error(`Unknown quest id in Embervale quest YAML: "${quest.id}".`);
    }

    if (seenIds.has(quest.id)) {
      throw new Error(`Duplicate quest id in Embervale quest YAML: "${quest.id}".`);
    }

    seenIds.add(quest.id);

    const stages = quest.stages.map((stage) => {
      const stageId = stage.id as QuestStageId;
      if (!validStageIds.includes(stageId)) {
        throw new Error(
          `Invalid quest stage id "${stage.id}" in quest "${quest.id}". ` +
            `Valid stage ids are: ${validStageIds.join(', ')}.`,
        );
      }

      return {
        id: stageId,
        label: stage.label,
        description: stage.description,
      };
    });

    map[quest.id] = {
      id: quest.id,
      name: quest.name,
      type: quest.type,
      summary: quest.summary,
      stages,
    };
  }

  for (const id of knownIds) {
    if (!seenIds.has(id)) {
      throw new Error(
        `Quest id "${id}" is defined in questIds.ts but missing from embervale-quests.yaml.`,
      );
    }
  }

  return map as Record<QuestId, QuestDefinition>;
}

export const embervaleQuests = buildQuestMap(questsYaml);

export function getQuestDefinition(
  questId: QuestId,
): QuestDefinition | undefined {
  return embervaleQuests[questId];
}