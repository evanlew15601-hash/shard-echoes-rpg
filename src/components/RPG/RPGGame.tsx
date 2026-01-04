import React from 'react';
import { GameProvider, useGame } from './GameProvider';
import { MainMenu } from './MainMenu';
import { CharacterCreation } from './CharacterCreation';
import { GameUI } from './GameUI';
import { WorldMap } from './WorldMap';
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
import { createSaveGame } from '@/engine/save/saveManager';
import { LocalStorageSaveManager } from '@/save/localStorageSaveManager';
import { getEmbervaleSceneComponent } from '@/game-content/embervale/scenes/registry';

function GameRenderer() {
  const { state } = useGame();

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
      default:
        return (
          <div className="game-screen atmospheric-background floating-particles flex items-center justify-center">
            <div className="game-content">
              <div className="text-center space-y-4">
                <h2 className="heading-scene text-primary">Scene Not Found</h2>
                <p className="body-dialogue text-muted-foreground">
                  The scene "{state.currentScene}" is not yet implemented.
                </p>
              </div>
            </div>
          </div>
        );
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
        <div className="fixed inset-0 z-40 bg-background">
          <GameUI />
          <WorldMap />
        </div>
      );
    
    case 'gameplay':
      return (
        <div className="fixed inset-0 z-40 bg-background">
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

function GameWithSave() {
  const { state, dispatch } = useGame();

  // Derive main quest path and core companions from story flags when needed.
  React.useEffect(() => {
    if (!state.mainQuestPath) {
      if (state.storyFlags.kaelJoined === true) {
        dispatch({ type: 'SET_MAIN_QUEST_PATH', path: 'emberguard' });
      } else if (state.storyFlags.soughtKnowledge === true) {
        dispatch({ type: 'SET_MAIN_QUEST_PATH', path: 'scaledchoir' });
      } else if (state.storyFlags.mainPathIndependent === true) {
        dispatch({ type: 'SET_MAIN_QUEST_PATH', path: 'independent' });
      }
    }
  }, [state.mainQuestPath, state.storyFlags, dispatch]);

  React.useEffect(() => {
    if (
      state.storyFlags.kaelJoined === true &&
      !state.activeCompanions.includes('kael')
    ) {
      dispatch({ type: 'ADD_COMPANION', companion: 'kael' });
    }
  }, [state.storyFlags.kaelJoined, state.activeCompanions, dispatch]);

  // Auto-save on any state change using the structured save system
  React.useEffect(() => {
    const saveManager = new LocalStorageSaveManager();
    const save = createSaveGame(state, {
      slotId: 'auto',
      label: 'Auto Save',
    });
    void saveManager.saveSlot('auto', save);
  }, [state]);

  return <GameRenderer />;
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