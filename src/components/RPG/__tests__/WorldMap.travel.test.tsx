import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { GameProvider, useGame } from '@/components/RPG/GameProvider';
import { WorldMap } from '@/components/RPG/WorldMap';
import { initialState, type GameState } from '@/engine/state/gameState';
import { getEmbervaleSceneComponent } from '@/game-content/embervale/scenes/registry';

// Pairs of [marker name shown in tooltip, expected destination scene id].
// Source of truth: mapLocations in WorldMap.tsx.
const TRAVEL_CASES: ReadonlyArray<{ name: string; sceneId: string }> = [
  { name: 'The Crash Site', sceneId: 'prologue-awakening' },
  { name: 'The Woundroot Fortress', sceneId: 'the-woundroot' },
  { name: 'Old Thornwall Keep', sceneId: 'emberforge-ruins' },
  { name: 'Thornwall Village', sceneId: 'thornwall-village' },
  { name: 'Village Training Grounds', sceneId: 'skill-training' },
  { name: "Sage Aldric's Cave", sceneId: 'hermit-cave' },
  { name: 'The Wounded Knight', sceneId: 'companion-kael' },
  { name: 'Forest Watcher', sceneId: 'companion-lyra' },
  { name: 'Northern Road Investigation', sceneId: 'village-quest' },
  { name: 'Royal Road North', sceneId: 'north-gate' },
  { name: 'Thornwall Gate', sceneId: 'tutorial-ending' },
];

function makeSeededState(): GameState {
  return {
    ...initialState,
    gameStarted: true,
    gamePhase: 'worldmap',
    // Park the player somewhere that is NOT the destination so we can detect movement.
    currentScene: 'thornwall-village',
    unlockedScenes: TRAVEL_CASES.map((c) => c.sceneId),
    storyFlags: {
      ...initialState.storyFlags,
      worldMapUnlocked: true,
      'tutorial-completed': true,
      tutorialCompleted: true,
      registeredAtThornwall: true,
      kaelJoined: true,
      lyraJoined: true,
      knownWoundrootLocation: true,
      villageQuestComplete: true,
      seenMapTutorial: true,
    },
  };
}

let captured: { state: GameState } = { state: initialState };

function StateProbe() {
  const { state } = useGame();
  captured.state = state;
  return null;
}

function Seed({ state }: { state: GameState }) {
  const { dispatch } = useGame();
  React.useEffect(() => {
    dispatch({ type: 'LOAD_GAME', state });
  }, [dispatch, state]);
  return null;
}

function renderWorldMap() {
  const seed = makeSeededState();
  const utils = render(
    <GameProvider>
      <Seed state={seed} />
      <StateProbe />
      <WorldMap />
    </GameProvider>,
  );
  return utils;
}

function clickMarker(name: string) {
  // Each marker renders the location name inside a tooltip Card within its <button>.
  const nameNode = screen.getByText(name);
  const button = nameNode.closest('button');
  expect(button, `marker button for "${name}" should exist`).not.toBeNull();
  act(() => {
    fireEvent.click(button!);
  });
}

describe('WorldMap travel transitions', () => {
  it('every documented travel case targets an implemented scene', () => {
    for (const c of TRAVEL_CASES) {
      expect(
        getEmbervaleSceneComponent(c.sceneId) !== undefined ||
          // legacy scenes accepted as implemented in WorldMap
          [
            'prologue-awakening',
            'the-woundroot',
            'thornwall-village',
            'village-quest',
            'skill-training',
            'tutorial-ending',
            'emberforge-ruins',
            'hermit-cave',
            'north-gate',
          ].includes(c.sceneId),
        `scene "${c.sceneId}" must be implemented`,
      ).toBe(true);
    }
  });

  for (const c of TRAVEL_CASES) {
    it(`travels to ${c.sceneId} via "${c.name}" marker and resumes gameplay`, () => {
      renderWorldMap();
      // Sanity: state was seeded.
      expect(captured.state.gamePhase).toBe('worldmap');
      expect(captured.state.currentScene).not.toBe(c.sceneId);

      clickMarker(c.name);

      expect(captured.state.currentScene).toBe(c.sceneId);
      expect(captured.state.gamePhase).toBe('gameplay');
      expect(captured.state.unlockedScenes).toContain(c.sceneId);
    });
  }

  it('"Back to Scene" button closes map without changing currentScene', () => {
    renderWorldMap();
    const before = captured.state.currentScene;
    const back = screen.getByRole('button', { name: /back to scene/i });
    act(() => {
      fireEvent.click(back);
    });
    expect(captured.state.gamePhase).toBe('gameplay');
    expect(captured.state.currentScene).toBe(before);
  });
});
