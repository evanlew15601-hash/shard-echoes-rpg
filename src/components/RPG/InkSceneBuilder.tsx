import React from 'react';
import { Story } from 'inkjs';
import { useGame } from './GameProvider';
import type { Consequence } from '@/engine/state/gameState';
import type { SceneDefinition } from '@/engine/narrative/scenes';
import { getInkStoryContent } from '@/engine/narrative/ink/inkRegistry';
import {
  parseInkChoiceTags,
  parseInkLineTags,
  choiceIsEnabled,
} from '@/engine/narrative/ink/inkTags';
import { SceneFrame } from './SceneFrame';
import { DialogueSystem } from './DialogueSystem';

interface InkSceneBuilderProps {
  sceneDefinition: SceneDefinition;
}

interface InkChoiceMeta {
  index: number;
  choiceKey: string;
  consequences: Consequence[];
  nextScene?: string;
}

export function InkSceneBuilder({ sceneDefinition }: InkSceneBuilderProps) {
  const { state, dispatch } = useGame();

  const binding = sceneDefinition.ink;
  const storyRef = React.useRef<Story | null>(null);
  const choiceMetaRef = React.useRef<Record<string, InkChoiceMeta>>({});

  const [speaker, setSpeaker] = React.useState('Narrator');
  const [background, setBackground] = React.useState<string | undefined>(undefined);
  const [text, setText] = React.useState('');
  const [choices, setChoices] = React.useState<any[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  const lastLoggedLineRef = React.useRef<string | null>(null);

  const persistStoryState = React.useCallback(() => {
    if (!binding) return;
    const story = storyRef.current;
    if (!story) return;

    const storyState = story.state as any;
    const json =
      typeof storyState?.toJson === 'function'
        ? storyState.toJson()
        : typeof storyState?.ToJson === 'function'
          ? storyState.ToJson()
          : undefined;

    if (typeof json === 'string') {
      dispatch({ type: 'SET_INK_STORY_STATE', storyId: binding.storyId, stateJson: json });
    }
  }, [binding, dispatch]);

  const advanceToContent = React.useCallback(() => {
    const story = storyRef.current;
    if (!story) return;

    try {
      const outputTags: string[] = [];
      const chunks: string[] = [];

      const getApproval = (companion: 'kael' | 'lyra' | 'thorn') => {
        switch (companion) {
          case 'kael':
            return state.companionKaelApproval;
          case 'lyra':
            return state.companionLyraApproval;
          case 'thorn':
            return state.companionThornApproval;
          default:
            return 0;
        }
      };

      const canInterject = (companion: 'kael' | 'lyra' | 'thorn', minApproval: number) => {
        if (!state.activeCompanions.includes(companion)) return false;
        return getApproval(companion) >= minApproval;
      };

      while (story.canContinue) {
        const line = story.Continue();
        const tags = (story.currentTags as string[] | undefined) ?? [];

        outputTags.push(...tags);

        if (!line) continue;

        const trimmedLine = line.trimEnd();
        const lineTagInfo = parseInkLineTags(tags);

        if (lineTagInfo.interject) {
          const { companion, minApproval } = lineTagInfo.interject;

          if (!canInterject(companion, minApproval)) {
            continue;
          }

          const name = companion.charAt(0).toUpperCase() + companion.slice(1);
          chunks.push(`${name}: ${trimmedLine.trim()}`);
          continue;
        }

        chunks.push(trimmedLine);
      }

      const nextText = chunks.join('\n').trim();
      const lineTagInfo = parseInkLineTags(outputTags);

      if (lineTagInfo.speaker) setSpeaker(lineTagInfo.speaker);
      if (lineTagInfo.background) setBackground(lineTagInfo.background);

      setText(nextText);

      const rawChoices = (story.currentChoices as any[]) ?? [];
      const metaMap: Record<string, InkChoiceMeta> = {};

      const renderedChoices = rawChoices.map((choice, idx) => {
        const tags = (choice?.tags as string[] | undefined) ?? [];
        const inkPath =
          (choice?.pathStringOnChoice as string | undefined) ??
          ((story.state as any)?.currentPathString as string | undefined) ??
          'unknown';

        const parsed = parseInkChoiceTags(tags, `choice_${idx}`);
        const choiceKey = `${sceneDefinition.config.id}:${inkPath}:${parsed.choiceId}`;

        metaMap[parsed.choiceId] = {
          index: idx,
          choiceKey,
          consequences: parsed.consequences,
          nextScene: parsed.nextScene,
        };

        const enabled = choiceIsEnabled(parsed.requirements, state);

        return {
          id: parsed.choiceId,
          text: choice.text,
          type: parsed.type ?? 'default',
          disabled: !enabled,
          requirements: parsed.requirements,
        };
      });

      choiceMetaRef.current = metaMap;
      setChoices(renderedChoices);

      persistStoryState();
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`[InkSceneBuilder] Failed to advance story: ${message}`);
      storyRef.current = null;
      choiceMetaRef.current = {};
      setText(`Error loading story content: ${message}`);
      setChoices([]);
    }
  }, [persistStoryState, sceneDefinition.config.id, state]);

  function hydrateStoryVariables(story: Story) {
    const vars = story.variablesState as any;
    if (!vars) return;

    const setInkVar = (name: string, value: any) => {
      try {
        // On platforms without Proxy support, inkjs exposes a $ helper.
        if (typeof vars.$ === 'function') {
          vars.$(name, value);
        } else {
          vars[name] = value;
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        // Ink throws if you try to set an undeclared global variable. Since our
        // game-state bridge is optional per story, ignore only that specific case.
        const missingVar =
          message.includes("hasn't been declared") &&
          (message.includes(`(${name})`) || message.includes(` ${name} `) || message.includes(name));

        if (missingVar || message.includes(`Variable not found: ${name}`) || message.includes(`Variable not found:${name}`)) {
          return;
        }
        throw err;
      }
    };

    // Bridge engine state into Ink variables so Ink-side conditionals can
    // reflect the player character.

    // Background is modeled as a string in Ink (matching GameState.background)
    setInkVar('bg', state.background ?? 'Outlander');

    // Skills are 0-100 in GameState; Ink can use the same scale.
    setInkVar('skill_insight', state.skills.insight);
    setInkVar('skill_charm', state.skills.charm);
    setInkVar('skill_steel', state.skills.combat);
    setInkVar('skill_stealth', state.skills.stealth);
    setInkVar('skill_arcana', state.skills.arcana);
  }

  React.useEffect(() => {
    if (!binding) return;
    let cancelled = false;

    setIsLoading(true);
    setText('');
    setChoices([]);

    const loadStory = async () => {
      try {
        const buildStory = async (preferSource: boolean) => {
          const content = await getInkStoryContent(binding.storyId, preferSource ? { preferSource: true } : undefined);
          if (!content) {
            return { story: null as Story | null, loadedFromSave: false, startFailed: false, globalsMissing: false };
          }

          const storyJson = typeof content === 'string' ? content : JSON.stringify(content);
          const story = new Story(storyJson as any);

          let loadedFromSave = false;

          const savedState = state.inkStoryState?.[binding.storyId];
          if (typeof savedState === 'string' && savedState.length > 0) {
            const storyState = story.state as any;
            try {
              if (typeof storyState?.LoadJson === 'function') {
                storyState.LoadJson(savedState);
                loadedFromSave = true;
              } else if (typeof storyState?.loadJson === 'function') {
                storyState.loadJson(savedState);
                loadedFromSave = true;
              }
            } catch (err) {
              const message = err instanceof Error ? err.message : String(err);
              console.warn(`[InkSceneBuilder] Failed to restore Ink state for ${binding.storyId}: ${message}`);
              dispatch({ type: 'SET_INK_STORY_STATE', storyId: binding.storyId, stateJson: '' });
            }
          }

          let startFailed = false;

          if (!loadedFromSave && binding.start) {
            try {
              const choosePath = (story as any).ChoosePathString;
              if (typeof choosePath === 'function') {
                choosePath.call(story, binding.start);
              }
            } catch (err) {
              startFailed = true;
              const message = err instanceof Error ? err.message : String(err);
              console.warn(`[InkSceneBuilder] Failed to choose Ink start path "${binding.start}" for ${binding.storyId}: ${message}`);
            }
          }

          let globalsMissing = false;
          try {
            const vars = story.variablesState as any;
            if (vars) {
              if (typeof vars.$ === 'function') {
                vars.$('bg', state.background ?? 'Outlander');
              } else {
                vars.bg = state.background ?? 'Outlander';
              }
            }
          } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            if (
              (message.includes('(bg)') && message.includes("hasn't been declared")) ||
              message.includes('Variable not found: bg')
            ) {
              globalsMissing = true;
            } else {
              throw err;
            }
          }

          hydrateStoryVariables(story);

          return { story, loadedFromSave, startFailed, globalsMissing };
        };

        // 1) Try the normal path (compiled JSON if available, else source compile)
        let result = await buildStory(false);

        // If the compiled JSON is stale/bad (common when a fallback JSON is shipped),
        // retry by forcing compilation from the .ink source.
        if (result.story && (result.startFailed || result.globalsMissing)) {
          result = await buildStory(true);
        }

        if (cancelled) return;

        if (!result.story) {
          setText(
            `Missing Ink story content: ${binding.storyId}. ` +
            `This usually means the compiled JSON isn't present in the build. ` +
            `Rebuild with the compile step (npm run compile:ink).`,
          );
          setChoices([]);
          setIsLoading(false);
          storyRef.current = null;
          return;
        }

        storyRef.current = result.story;
        advanceToContent();
        setIsLoading(false);
      } catch (err) {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : String(err);
        console.error(`[InkSceneBuilder] Failed to load story ${binding.storyId}: ${message}`);
        storyRef.current = null;
        setText(`Error loading story: ${message}`);
        setChoices([]);
        setIsLoading(false);
      }
    };

    void loadStory();

    return () => {
      cancelled = true;
      storyRef.current = null;
      choiceMetaRef.current = {};
      setIsLoading(false);
    };
  }, [binding?.storyId, binding?.start, sceneDefinition.config.id]);

  // Keep Ink variables in sync with the authoritative engine state without
  // resetting the story (e.g. if skills change via consequences).
  React.useEffect(() => {
    const story = storyRef.current;
    if (!story || !binding) return;
    hydrateStoryVariables(story);
  }, [binding?.storyId, binding, state.background, state.skills.arcana, state.skills.combat, state.skills.charm, state.skills.insight, state.skills.stealth]);

  React.useEffect(() => {
    if (!binding) return;
    if (!text) return;

    const key = `${sceneDefinition.config.id}:${speaker}:${text}`;
    if (lastLoggedLineRef.current === key) return;
    lastLoggedLineRef.current = key;

    dispatch({
      type: 'APPEND_DIALOGUE_LOG',
      entries: [
        {
          kind: 'line',
          sceneId: sceneDefinition.config.id,
          speaker,
          text,
          background,
        },
      ],
    });
  }, [background, binding, dispatch, sceneDefinition.config.id, speaker, text]);

  const handleChoice = (choiceId: string) => {
    if (isLoading) return;

    if (choiceId === '__fallback_menu') {
      dispatch({ type: 'SET_GAME_PHASE', phase: 'menu' });
      return;
    }

    if (choiceId === '__fallback_worldmap') {
      dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' });
      return;
    }

    if (choiceId === '__fallback_thornwall') {
      dispatch({ type: 'UNLOCK_SCENE', scene: 'thornwall-village' });
      dispatch({ type: 'SET_SCENE', scene: 'thornwall-village' });
      return;
    }

    if (choiceId === '__fallback_back') {
      const prevScene = state.sceneHistory.length > 1
        ? state.sceneHistory[state.sceneHistory.length - 2]
        : null;
      if (prevScene && state.unlockedScenes.includes(prevScene)) {
        dispatch({ type: 'SET_SCENE', scene: prevScene });
      }
      return;
    }

    const story = storyRef.current;
    if (!story || !binding) return;

    const selectedChoice = choices.find((choice) => choice.id === choiceId);
    if (selectedChoice?.disabled) return;

    dispatch({
      type: 'APPEND_DIALOGUE_LOG',
      entries: [
        {
          kind: 'choice',
          sceneId: sceneDefinition.config.id,
          choiceId,
          text:
            selectedChoice?.text ??
            (choiceId === '__fallback_menu'
              ? 'Return to the main menu.'
              : choiceId === '__fallback_worldmap'
                ? 'Open the world map.'
                : choiceId === '__fallback_thornwall'
                  ? 'Return to Thornwall Charter Station.'
                  : choiceId === '__fallback_back'
                    ? 'Go back.'
                    : choiceId),
        },
      ],
    });

    const meta = choiceMetaRef.current[choiceId];
    if (!meta) return;

    const hasChosenBefore = state.selectedChoiceIds.includes(meta.choiceKey);

    if (!hasChosenBefore && meta.consequences.length > 0) {
      dispatch({
        type: 'APPLY_CONSEQUENCES',
        consequences: meta.consequences,
      });
    }

    if (!hasChosenBefore) {
      dispatch({ type: 'RECORD_CHOICE', choiceId: meta.choiceKey });
    }

    story.ChooseChoiceIndex(meta.index);
    advanceToContent();

    if (meta.nextScene) {
      if (meta.nextScene === 'worldmap') {
        dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' });
        return;
      }

      dispatch({ type: 'UNLOCK_SCENE', scene: meta.nextScene });
      dispatch({ type: 'COMPLETE_SCENE', scene: sceneDefinition.config.id });
      dispatch({ type: 'SET_SCENE', scene: meta.nextScene });
    }
  };

  const hasEnabledChoice = choices.some((choice) => !choice.disabled);

  const fallbackChoices = React.useMemo(() => {
    if (!binding) return [];
    if (isLoading) return [];
    if (choices.length > 0 && hasEnabledChoice) return [];

    const fallback: any[] = [];

    if (state.storyFlags.worldMapUnlocked === true || state.storyFlags['tutorial-completed'] === true) {
      fallback.push({
        id: '__fallback_worldmap',
        text: 'Open the world map.',
        type: 'default',
      });
    }

    const prevScene = state.sceneHistory.length > 1
      ? state.sceneHistory[state.sceneHistory.length - 2]
      : null;
    if (prevScene && state.unlockedScenes.includes(prevScene) && prevScene !== state.currentScene) {
      fallback.push({
        id: '__fallback_back',
        text: 'Go back.',
        type: 'default',
      });
    }

    if (state.unlockedScenes.includes('thornwall-village') && state.currentScene !== 'thornwall-village') {
      fallback.push({
        id: '__fallback_thornwall',
        text: 'Return to Thornwall Charter Station.',
        type: 'default',
      });
    }

    fallback.push({
      id: '__fallback_menu',
      text: 'Return to the main menu.',
      type: 'default',
    });

    return fallback;
  }, [binding, choices.length, hasEnabledChoice, isLoading, state.currentScene, state.sceneHistory, state.storyFlags, state.unlockedScenes]);

  const displayChoices =
    choices.length === 0
      ? fallbackChoices
      : hasEnabledChoice
        ? choices
        : [...choices, ...fallbackChoices];

  if (!binding) {
    return null;
  }

  return (
    <SceneFrame config={sceneDefinition.config}>
      <DialogueSystem
        speaker={speaker}
        text={isLoading ? 'Loading story…' : text || '...'}
        choices={isLoading ? [] : displayChoices}
        background={background}
        onChoice={handleChoice}
      />
    </SceneFrame>
  );
}
