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

const INK_STATE_PREFIX = 'INKSTATEv1|';

/**
 * Story flags mirrored into Ink variables (when the story declares them) so
 * Ink-side conditionals can react to earlier beats of the tutorial arc.
 */
const MIRRORED_INK_FLAGS = [
  'registeredAtThornwall',
  'kaelJoined',
  'lyraJoined',
  'heardThornwallRumors',
  'acceptedVillageQuest',
  'woundrootLeadConfirmed',
  'woundrootQuestComplete',
  'woundrootSealed',
  'woundrootHarnessed',
  'woundrootUntouched',
  'woundrootEchoSutured',
  'foughtCorruption',
  'exposedCorruption',
  'offeredRedemption',
  'demandedCompensation',
  'reformedCharter',
  'publicVerdict',
  'councilVerdictDelivered',
  'namedTheProfiteers',
  'hasShardFragment',
  'villageQuestEvidenceWitness',
  'villageQuestEvidenceTracks',
  'villageQuestEvidenceCorruption',
  'pressedLedger',
  'pressedTestimony',
  'pressedShard',
  'heardHallern',
  'villageQuestComplete',
  'tutorialCompleted',
] as const;
const INK_CHOICE_TAG_PREFIXES = [
  'choiceId:',
  'req:',
  'req ',
  'do:',
  'do ',
  'nextScene:',
  'type:',
];

function extractChoiceTagsFromRuntimeContainer(container: unknown): string[] {
  const tags: string[] = [];
  const seen = new WeakSet<object>();

  const visit = (node: unknown) => {
    if (!node || typeof node !== 'object') return;
    if (seen.has(node)) return;
    seen.add(node);

    const maybeValue = (node as any).value;
    if (typeof maybeValue === 'string') {
      const trimmed = maybeValue.trim();
      if (INK_CHOICE_TAG_PREFIXES.some((prefix) => trimmed.startsWith(prefix))) {
        tags.push(trimmed);
      }
    }

    const content =
      Array.isArray((node as any)._content)
        ? (node as any)._content
        : Array.isArray((node as any).content)
          ? (node as any).content
          : [];

    for (const child of content) {
      visit(child);
    }
  };

  visit(container);
  return tags;
}

export function InkSceneBuilder({ sceneDefinition }: InkSceneBuilderProps) {
  const { state, dispatch } = useGame();

  const binding = sceneDefinition.ink;
  const storyRef = React.useRef<Story | null>(null);
  const storyJsonRef = React.useRef<string | null>(null);
  const storyVersionRef = React.useRef<string | null>(null);
  const choiceMetaRef = React.useRef<Record<string, InkChoiceMeta>>({});

  const [speaker, setSpeaker] = React.useState('Narrator');
  const [background, setBackground] = React.useState<string | undefined>(undefined);
  const [text, setText] = React.useState('');
  const [choices, setChoices] = React.useState<any[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  const lastLoggedLineRef = React.useRef<string | null>(null);

  const computeStoryVersion = React.useCallback(async (source: string) => {
    // Hash the compiled story JSON to invalidate stale Ink saves when content changes.
    // We prefer SHA-256 (via WebCrypto) to avoid collisions.
    const subtle = globalThis.crypto?.subtle;
    if (subtle) {
      try {
        const bytes = new TextEncoder().encode(source);
        const digest = await subtle.digest('SHA-256', bytes);
        const hex = Array.from(new Uint8Array(digest))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
        return hex;
      } catch {
        // Fall through to the non-crypto hash.
      }
    }

    // Fallback: 64-bit FNV-1a (best effort if WebCrypto is unavailable).
    let h = 0xcbf29ce484222325n;
    const prime = 0x100000001b3n;
    for (let i = 0; i < source.length; i += 1) {
      h ^= BigInt(source.charCodeAt(i));
      h = (h * prime) & 0xffffffffffffffffn;
    }
    return h.toString(16).padStart(16, '0');
  }, []);

  const serializeInkPersistedState = React.useCallback(
    (storyVersion: string, stateJson: string) => `${INK_STATE_PREFIX}${storyVersion}|${stateJson}`,
    [],
  );

  const parseInkPersistedState = React.useCallback((raw: string) => {
    if (!raw.startsWith(INK_STATE_PREFIX)) {
      return { storyVersion: null as string | null, stateJson: raw, legacy: true };
    }

    const rest = raw.slice(INK_STATE_PREFIX.length);
    const sep = rest.indexOf('|');
    if (sep === -1) {
      return { storyVersion: null as string | null, stateJson: raw, legacy: true };
    }

    return {
      storyVersion: rest.slice(0, sep) || null,
      stateJson: rest.slice(sep + 1),
      legacy: false,
    };
  }, []);

  const persistStoryState = React.useCallback(() => {
    if (!binding) return;
    const story = storyRef.current;
    if (!story) return;

    // Never persist a terminal Ink runtime state.
    if (story.canContinue === false && (((story.currentChoices as any[]) ?? []).length === 0)) {
      dispatch({ type: 'SET_INK_STORY_STATE', storyId: binding.storyId, stateJson: '' });
      return;
    }

    const storyState = story.state as any;
    const json =
      typeof storyState?.toJson === 'function'
        ? storyState.toJson()
        : typeof storyState?.ToJson === 'function'
          ? storyState.ToJson()
          : undefined;

    if (typeof json === 'string') {
      const storyVersion = storyVersionRef.current;

      if (storyVersion) {
        dispatch({
          type: 'SET_INK_STORY_STATE',
          storyId: binding.storyId,
          stateJson: serializeInkPersistedState(storyVersion, json),
        });
      } else {
        dispatch({ type: 'SET_INK_STORY_STATE', storyId: binding.storyId, stateJson: json });
      }
    }
  }, [binding, dispatch, serializeInkPersistedState]);

  const attachStoryErrorHandler = React.useCallback((story: Story) => {
    (story as any).onError = (message: string) => {
      console.error(
        `[InkSceneBuilder] Ink runtime error (${binding?.storyId ?? 'unknown'}): ${message}`,
      );
    };
  }, [binding?.storyId]);

  const getChoiceTags = React.useCallback((choice: any): string[] => {
    const raw = choice?.tags ?? choice?.Tags ?? choice?._tags;

    const normalizeTag = (tag: any) => {
      if (typeof tag === 'string') return tag;
      if (tag && typeof tag === 'object') {
        const maybeText = (tag as any).text ?? (tag as any).value ?? (tag as any).name;
        if (typeof maybeText === 'string') return maybeText;
      }
      return String(tag);
    };

    if (Array.isArray(raw) && raw.length > 0) return raw.map(normalizeTag);

    if (typeof raw === 'string') {
      const directTags = raw
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      if (directTags.length > 0) return directTags;
    }

    // inkjs exposes tags attached to choices only after the choice has been
    // selected, but our engine must read #choiceId/#do/#nextScene before
    // advancing. Pull them from the compiled target container instead.
    const story = storyRef.current as any;
    const root = story?.mainContentContainer ?? story?._mainContentContainer;
    const targetPath = choice?.targetPath;

    if (root && targetPath && typeof root.ContentAtPath === 'function') {
      try {
        const result = root.ContentAtPath(targetPath);
        const targetContainer = result?.obj ?? result;
        const containerTags = extractChoiceTagsFromRuntimeContainer(targetContainer);
        if (containerTags.length > 0) return containerTags;
      } catch {
        // Fall through to no tags; the fallback choice id still keeps UI usable.
      }
    }

    return [];
  }, []);

  const advanceToContent = React.useCallback((): boolean => {
    const story = storyRef.current;
    if (!story) return false;

    try {
      const outputTags: string[] = [];
      let lastLineTags: string[] = [];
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
        const rawTags = (story.currentTags as any[] | undefined) ?? [];
        const tags = Array.isArray(rawTags) ? rawTags.map((t) => String(t)) : [];

        outputTags.push(...tags);
        lastLineTags = tags;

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
      const lastLineTagInfo = parseInkLineTags(lastLineTags);

      // Support automatic transitions at story endpoints via line tags.
      // (Useful when an Ink branch ends without presenting a choice.)
      if (
        binding &&
        lastLineTagInfo.nextScene &&
        story.canContinue === false &&
        (((story.currentChoices as any[]) ?? []).length === 0)
      ) {
        const nextScene = lastLineTagInfo.nextScene;

        // `worldmap` is a phase overlay and should only be opened from a choice
        // (so Ink doesn't reach a terminal state when the player closes it).
        if (nextScene !== 'worldmap') {
          dispatch({ type: 'SET_INK_STORY_STATE', storyId: binding.storyId, stateJson: '' });
          dispatch({ type: 'UNLOCK_SCENE', scene: nextScene });
          dispatch({ type: 'COMPLETE_SCENE', scene: sceneDefinition.config.id });
          dispatch({ type: 'SET_SCENE', scene: nextScene });
          return true;
        }
      }

      if (lineTagInfo.speaker) setSpeaker(lineTagInfo.speaker);
      if (lineTagInfo.background) setBackground(lineTagInfo.background);

      setText(nextText);

      const rawChoices = (story.currentChoices as any[]) ?? [];
      if (story.canContinue === false && rawChoices.length === 0 && !lastLineTagInfo.nextScene) {
        const storyId = binding?.storyId ?? 'unknown';
        const path = ((story.state as any)?.currentPathString as string | undefined) ?? 'unknown';

        if (import.meta.env.DEV) {
          throw new Error(
            `[InkSceneBuilder] Terminal Ink state without #nextScene (${storyId} @ ${path}). Add #nextScene:<scene-id> to the terminating choice or final line.`,
          );
        }

        console.warn(
          `[InkSceneBuilder] Terminal Ink state reached without a choice list (${storyId} @ ${path}).`,
        );
      }

      const metaMap: Record<string, InkChoiceMeta> = {};

      const renderedChoices = rawChoices.map((choice, idx) => {
        const tags = getChoiceTags(choice);
        const parsed = parseInkChoiceTags(tags, `choice_${idx}`);
        const storyId = binding?.storyId ?? 'unknown';
        const choiceKey = `ink:${storyId}:${parsed.choiceId}`;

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
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`[InkSceneBuilder] Failed to advance story: ${message}`);

      if (import.meta.env.DEV) {
        throw err;
      }

      storyRef.current = null;
      choiceMetaRef.current = {};
      setText(`Error loading story content: ${message}`);
      setChoices([]);
      return false;
    }
  }, [binding, dispatch, getChoiceTags, persistStoryState, sceneDefinition.config.id, state]);

  const restartStory = React.useCallback(async () => {
    if (!binding) return;
    const storyJson = storyJsonRef.current;
    if (!storyJson) return;

    storyVersionRef.current = await computeStoryVersion(storyJson);

    dispatch({ type: 'SET_INK_STORY_STATE', storyId: binding.storyId, stateJson: '' });

    const story = new Story(storyJson as any);
    attachStoryErrorHandler(story);

    if (binding.start) {
      try {
        const choosePath = (story as any).ChoosePathString;
        if (typeof choosePath === 'function') {
          choosePath.call(story, binding.start);
        }
      } catch {
        // Ignore start path failures; story will start from default.
      }
    }

    hydrateStoryVariables(story);

    storyRef.current = story;
    choiceMetaRef.current = {};
    lastLoggedLineRef.current = null;

    advanceToContent();
  }, [advanceToContent, attachStoryErrorHandler, binding, computeStoryVersion, dispatch, hydrateStoryVariables, state.background, state.skills.arcana, state.skills.charm, state.skills.combat, state.skills.insight, state.storyFlags.registeredAtThornwall]);

  function hydrateStoryVariables(story: Story) {
    // Bridge engine state into Ink variables so Ink-side conditionals can
    // reflect the player character.
    const vars = (story.variablesState ?? {}) as any;

    const setInkVarIfDeclared = (name: string, value: string | number | boolean) => {
      try {
        vars[name] = value;
      } catch {
        // Some stories intentionally don't declare every variable.
        // Ignore missing vars instead of failing scene load.
      }
    };

    // Background is modeled as a string in Ink (matching GameState.background)
    setInkVarIfDeclared('bg', state.background ?? 'Outlander');

    // Skills are 0-100 in GameState; Ink can use the same scale.
    setInkVarIfDeclared('skill_insight', state.skills.insight);
    setInkVarIfDeclared('skill_charm', state.skills.charm);
    setInkVarIfDeclared('skill_steel', state.skills.combat);
    setInkVarIfDeclared('skill_arcana', state.skills.arcana);

    // Mirror key story flags into Ink variables (if declared) so Ink-side
    // conditionals can skip already-completed onboarding steps and react to
    // earlier beats of the tutorial arc.
    for (const flag of MIRRORED_INK_FLAGS) {
      setInkVarIfDeclared(flag, state.storyFlags[flag] === true);
    }
  }

  React.useEffect(() => {
    if (!binding) return;
    let cancelled = false;

    setIsLoading(true);
    setText('');
    setChoices([]);

    const loadStory = async () => {
      try {
        const content = await getInkStoryContent(binding.storyId);
        if (cancelled) return;

        if (!content) {
          setText(`Missing Ink story content: ${binding.storyId}`);
          setChoices([]);
          setIsLoading(false);
          storyRef.current = null;
          return;
        }

        const storyJson = typeof content === 'string' ? content : JSON.stringify(content);
        storyJsonRef.current = storyJson;
        const storyVersion = await computeStoryVersion(storyJson);
        storyVersionRef.current = storyVersion;

        const story = new Story(storyJson as any);
        attachStoryErrorHandler(story);

        let loadedFromSave = false;

        const savedRaw = state.inkStoryState?.[binding.storyId];
        if (typeof savedRaw === 'string' && savedRaw.length > 0) {
          const saved = parseInkPersistedState(savedRaw);

          // Unversioned/legacy saves are discarded for safety.
          if (saved.legacy || !saved.storyVersion) {
            dispatch({ type: 'SET_INK_STORY_STATE', storyId: binding.storyId, stateJson: '' });
          } else if (saved.storyVersion !== storyVersion) {
            dispatch({ type: 'SET_INK_STORY_STATE', storyId: binding.storyId, stateJson: '' });
          } else {
            const storyState = story.state as any;
            try {
              if (typeof storyState?.LoadJson === 'function') {
                storyState.LoadJson(saved.stateJson);
                loadedFromSave = true;
              } else if (typeof storyState?.loadJson === 'function') {
                storyState.loadJson(saved.stateJson);
                loadedFromSave = true;
              }
            } catch (err) {
              const message = err instanceof Error ? err.message : String(err);
              console.warn(`[InkSceneBuilder] Failed to restore Ink state for ${binding.storyId}: ${message}`);
              dispatch({ type: 'SET_INK_STORY_STATE', storyId: binding.storyId, stateJson: '' });
            }
          }
        }

        const isTerminalFromSave =
          loadedFromSave &&
          story.canContinue === false &&
          (((story.currentChoices as any[]) ?? []).length === 0);

        // If the stored Ink state is terminal, discard it and restart the story.
        // This prevents revisiting hub scenes from turning into dead ends.
        const hydratedStory = isTerminalFromSave
          ? (() => {
              dispatch({
                type: 'SET_INK_STORY_STATE',
                storyId: binding.storyId,
                stateJson: '',
              });
              loadedFromSave = false;
              const freshStory = new Story(storyJson as any);
              attachStoryErrorHandler(freshStory);
              return freshStory;
            })()
          : story;

        if (!loadedFromSave && binding.start) {
          try {
            const choosePath = (hydratedStory as any).ChoosePathString;
            if (typeof choosePath === 'function') {
              choosePath.call(hydratedStory, binding.start);
            }
          } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            console.warn(`[InkSceneBuilder] Failed to choose Ink start path "${binding.start}" for ${binding.storyId}: ${message}`);
          }
        }

        hydrateStoryVariables(hydratedStory);

        storyRef.current = hydratedStory;
        const advanced = advanceToContent();

        if (!advanced && loadedFromSave) {
          dispatch({
            type: 'SET_INK_STORY_STATE',
            storyId: binding.storyId,
            stateJson: '',
          });

          const freshStory = new Story(storyJson as any);
          attachStoryErrorHandler(freshStory);

          if (binding.start) {
            try {
              const choosePath = (freshStory as any).ChoosePathString;
              if (typeof choosePath === 'function') {
                choosePath.call(freshStory, binding.start);
              }
            } catch (err) {
              const message = err instanceof Error ? err.message : String(err);
              console.warn(`[InkSceneBuilder] Failed to choose Ink start path "${binding.start}" for ${binding.storyId}: ${message}`);
            }
          }

          hydrateStoryVariables(freshStory);

          storyRef.current = freshStory;
          choiceMetaRef.current = {};
          lastLoggedLineRef.current = null;
          advanceToContent();
        }

        setIsLoading(false);
      } catch (err) {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : String(err);
        console.error(`[InkSceneBuilder] Failed to load story ${binding.storyId}: ${message}`);

        if (import.meta.env.DEV) {
          throw err;
        }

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
  }, [binding?.storyId, binding, state.background, state.skills.arcana, state.skills.combat, state.skills.charm, state.skills.insight]);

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

    if (choiceId === '__fallback_restart') {
      void restartStory();
      return;
    }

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
      dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' });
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

    const currentChoices = (story.currentChoices as any[]) ?? [];

    let resolvedIndex: number | null = null;
    let resolvedParsed: ReturnType<typeof parseInkChoiceTags> | null = null;
    let resolvedChoiceKey: string | null = null;

    for (let idx = 0; idx < currentChoices.length; idx += 1) {
      const choice = currentChoices[idx];
      const tags = getChoiceTags(choice);
      const parsed = parseInkChoiceTags(tags, `choice_${idx}`);

      if (parsed.choiceId !== choiceId) continue;

      const storyId = binding.storyId;

      resolvedIndex = idx;
      resolvedParsed = parsed;
      resolvedChoiceKey = `ink:${storyId}:${parsed.choiceId}`;
      break;
    }

    // Fallback to the render-time meta map if we somehow couldn't resolve the
    // live Ink choice list.
    if (resolvedIndex === null) {
      const meta = choiceMetaRef.current[choiceId];
      if (meta) {
        const choice = currentChoices[meta.index];
        const tags = choice ? getChoiceTags(choice) : [];
        const parsed = parseInkChoiceTags(tags, choiceId);

        resolvedIndex = meta.index;
        resolvedParsed = parsed;
        resolvedChoiceKey = meta.choiceKey || `ink:${binding.storyId}:${choiceId}`;
      }
    }

    if (resolvedIndex === null || !resolvedParsed || !resolvedChoiceKey) return;

    const hasChosenBefore = state.selectedChoiceIds.includes(resolvedChoiceKey);

    if (!hasChosenBefore && resolvedParsed.consequences.length > 0) {
      dispatch({
        type: 'APPLY_CONSEQUENCES',
        consequences: resolvedParsed.consequences,
      });
    }

    const nextScene = resolvedParsed.nextScene;
    const isPureMapToggle = nextScene === 'worldmap' && resolvedParsed.consequences.length === 0;

    if (!hasChosenBefore && !isPureMapToggle) {
      dispatch({ type: 'RECORD_CHOICE', choiceId: resolvedChoiceKey });
    }

    // worldmap is a game phase overlay, not an Ink scene. Intercept it before
    // Ink consumes the choice, but still apply any engine consequences first.
    if (nextScene === 'worldmap') {
      if (!isPureMapToggle) {
        dispatch({ type: 'SET_INK_STORY_STATE', storyId: binding.storyId, stateJson: '' });
        dispatch({ type: 'COMPLETE_SCENE', scene: sceneDefinition.config.id });
      }
      dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' });
      return;
    }

    // If this choice is an engine-level scene transition, do not advance Ink at
    // all. (Many transition stubs end in -> END and can throw if we try to
    // Continue() or persist a terminal state.)
    if (nextScene) {
      dispatch({ type: 'SET_INK_STORY_STATE', storyId: binding.storyId, stateJson: '' });

      dispatch({ type: 'UNLOCK_SCENE', scene: nextScene });
      dispatch({ type: 'COMPLETE_SCENE', scene: sceneDefinition.config.id });
      dispatch({ type: 'SET_SCENE', scene: nextScene });
      return;
    }

    story.ChooseChoiceIndex(resolvedIndex);
    advanceToContent();
  };

  const hasEnabledChoice = choices.some((choice) => !choice.disabled);

  const fallbackChoices = React.useMemo(() => {
    if (!binding) return [];
    if (isLoading) return [];
    if (choices.length > 0 && hasEnabledChoice) return [];

    const fallback: any[] = [];

    fallback.push({
      id: '__fallback_restart',
      text: 'Restart this scene.',
      type: 'default',
    });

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
