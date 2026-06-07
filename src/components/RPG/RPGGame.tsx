import React from 'react';
import { GameProvider, useGame } from './GameProvider';
import { MainMenu } from './MainMenu';
import { CharacterCreation } from './CharacterCreation';
import { GameUI } from './GameUI';
import { WorldMap } from './WorldMap';
import { GameOver } from './GameOver';
import { PrologueAwakening } from './scenes/PrologueAwakening';
import { TheWoundroot } from './scenes/TheWoundroot';
import { ThornwallVillage } from './scenes/ThornwallVillage';
import { VillageQuest } from './scenes/VillageQuest';
import { SkillTraining } from './scenes/SkillTraining';
import { TutorialEnding } from './scenes/TutorialEnding';
import { EmberforgeRuins } from './scenes/EmberforgeRuins';
import { HermitCave } from './scenes/HermitCave';
import { NorthGate } from './scenes/NorthGate';
import { UISettingsProvider } from './UISettingsContext';
import { GameNotifications } from './GameNotifications';
import { createSaveGame } from '@/engine/save/saveManager';
import { LocalStorageSaveManager } from '@/save/localStorageSaveManager';
import { getEmbervaleSceneComponent } from '@/game-content/embervale/scenes/registry';
import { Button } from '@/components/ui/button';
import { MAX_ACTIVE_COMPANIONS } from '@/engine/state/gameState';

function GameRenderer() {
  const { state, dispatch } = useGame();

  // Render current scene
  const renderScene = () => {
    // First try the Embervale scene registry for data-driven / registered scenes
    const RegisteredScene = getEmbervaleSceneComponent(state.currentScene);
    if (RegisteredScene) {
      return <RegisteredScene />;
    }

    // Fallback to the existing switch-based mapping for legacy scenes
    switch (state.currentScene) {
      case 'prologue-awakening':
        return <PrologueAwakening />;
      case 'the-woundroot':
        return <TheWoundroot />;
      case 'thornwall-village':
        return <ThornwallVillage />;
      case 'village-quest':
        return <VillageQuest />;
      case 'skill-training':
        return <SkillTraining />;
      case 'tutorial-ending':
        return <TutorialEnding />;
      case 'emberforge-ruins':
        return <EmberforgeRuins />;
      case 'hermit-cave':
        return <HermitCave />;
      case 'north-gate':
        return <NorthGate />;
      default: {
        const worldMapUnlocked =
          state.storyFlags.worldMapUnlocked === true ||
          state.storyFlags['tutorial-completed'] === true;

        const prevScene =
          state.sceneHistory.length > 1
            ? state.sceneHistory[state.sceneHistory.length - 2]
            : null;

        return (
          <div className="game-screen atmospheric-background floating-particles flex items-center justify-center">
            <div className="game-content">
              <div className="text-center space-y-4">
                <h2 className="heading-scene text-primary">Scene Not Found</h2>
                <p className="body-dialogue text-muted-foreground">
                  The scene "{state.currentScene}" is not yet implemented.
                </p>

                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  {worldMapUnlocked && (
                    <Button
                      variant="outline"
                      onClick={() => dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' })}
                    >
                      Open World Map
                    </Button>
                  )}

                  {prevScene && state.unlockedScenes.includes(prevScene) && (
                    <Button
                      variant="outline"
                      onClick={() => dispatch({ type: 'SET_SCENE', scene: prevScene })}
                    >
                      Go Back
                    </Button>
                  )}

                  {state.unlockedScenes.includes('thornwall-village') && (
                    <Button
                      variant="outline"
                      onClick={() => {
                        dispatch({ type: 'UNLOCK_SCENE', scene: 'thornwall-village' });
                        dispatch({ type: 'SET_SCENE', scene: 'thornwall-village' });
                      }}
                    >
                      Return to Thornwall
                    </Button>
                  )}

                  <Button
                    variant="outline"
                    onClick={() => dispatch({ type: 'SET_GAME_PHASE', phase: 'menu' })}
                  >
                    Main Menu
                  </Button>
                </div>
              </div>
            </div>
          </div>
        );
      }
    }
  };

  // Main game flow - ensure clean separation between phases
  switch (state.gamePhase) {
    case 'menu':
      return (
        <div className="fixed inset-0 z-50 bg-background">
          <MainMenu />
        </div>
      );

    case 'character-creation':
      return (
        <div className="fixed inset-0 z-50 bg-background">
          <CharacterCreation />
        </div>
      );

    case 'worldmap':
      return (
        <div className="gameplay-shell z-40 bg-background">
          <GameUI />
          <WorldMap />
        </div>
      );

    case 'gameover':
      return <GameOver />;

    case 'gameplay':
      return (
        <div className="gameplay-shell z-40 bg-background">
          <GameUI />
          {renderScene()}
        </div>
      );

    default:
      return (
        <div className="fixed inset-0 z-50 bg-background">
          <MainMenu />
        </div>
      );
  }
}

/** Debounced auto-save interval in milliseconds */
const AUTO_SAVE_DELAY_MS = 2000;

function GameWithSave() {
  const { state, dispatch } = useGame();

  // Bridge story flags to derived main quest path and companion state
  React.useEffect(() => {
    const { storyFlags, mainQuestPath, activeCompanions } = state;

    // Derive main quest path from high-level story flags
    let derivedPath = mainQuestPath;
    if (storyFlags.mainPathIndependent === true) {
      derivedPath = 'independent';
    } else if (storyFlags.soughtKnowledge === true) {
      derivedPath = 'scaledchoir';
    } else if (storyFlags.kaelJoined === true) {
      derivedPath = 'emberguard';
    }

    if (derivedPath !== mainQuestPath) {
      dispatch({ type: 'SET_MAIN_QUEST_PATH', path: derivedPath });
    }

    // Thornwall registration officially recruits Kael — he escorted the
    // courier to the gate and is seconded to the station. Mirror the flag
    // here so the recruit happens regardless of whether the player went
    // through the Ink hub or the React-rendered Thornwall scene.
    if (
      storyFlags.registeredAtThornwall === true &&
      storyFlags.kaelJoined !== true
    ) {
      dispatch({ type: 'SET_STORY_FLAG', flag: 'kaelJoined', value: true });
    }

    // Once the player has reached Thornwall and registered (or completed the
    // tutorial), formally unlock free travel via the world map. This makes
    // the map button appear in the HUD and exposes overland navigation.
    const shouldUnlockMap =
      storyFlags.registeredAtThornwall === true ||
      storyFlags.kaelJoined === true ||
      storyFlags.tutorialCompleted === true ||
      storyFlags['tutorial-completed'] === true ||
      storyFlags.n === true;
    if (shouldUnlockMap && storyFlags.worldMapUnlocked !== true) {
      dispatch({ type: 'SET_STORY_FLAG', flag: 'worldMapUnlocked', value: true });
    }

    // Ensure companions are in the active party on FIRST recruitment only.
    // Once the player has explicitly benched a companion (tracked via a
    // <id>Benched story flag), respect that decision across scene changes,
    // world-map travel, and save reloads — do not silently re-add them.
    if (activeCompanions.length < MAX_ACTIVE_COMPANIONS) {
      const kaelRecruited =
        storyFlags.kaelJoined === true ||
        storyFlags.registeredAtThornwall === true;
      if (
        kaelRecruited &&
        !activeCompanions.includes('kael') &&
        storyFlags.kaelBenched !== true
      ) {
        dispatch({ type: 'ADD_COMPANION', companion: 'kael' });
      }
      if (
        storyFlags.lyraJoined === true &&
        !activeCompanions.includes('lyra') &&
        storyFlags.lyraBenched !== true
      ) {
        dispatch({ type: 'ADD_COMPANION', companion: 'lyra' });
      }
      if (
        storyFlags.thornJoined === true &&
        !activeCompanions.includes('thorn') &&
        storyFlags.thornBenched !== true
      ) {
        dispatch({ type: 'ADD_COMPANION', companion: 'thorn' });
      }
    }
  }, [state, dispatch]);

  // Debounced auto-save: wait for state to settle before writing
  React.useEffect(() => {
    // Don't auto-save while on the menu, character creation, or the game-over screen.
    // This prevents overwriting the auto-save with a "dead" snapshot.
    if (
      state.gamePhase === 'menu' ||
      state.gamePhase === 'character-creation' ||
      state.gamePhase === 'gameover'
    ) {
      return;
    }

    const timeout = setTimeout(() => {
      const saveManager = new LocalStorageSaveManager();
      const save = createSaveGame(state, {
        slotId: 'auto',
        label: 'Auto Save',
      });
      void saveManager.saveSlot('auto', save);
    }, AUTO_SAVE_DELAY_MS);

    return () => clearTimeout(timeout);
  }, [state]);

  return (
    <>
      <GameNotifications />
      <GameRenderer />
    </>
  );
}

export function RPGGame() {
  return (
    <GameProvider>
      <UISettingsProvider>
        <GameWithSave />
      </UISettingsProvider>
    </GameProvider>
  );
}
