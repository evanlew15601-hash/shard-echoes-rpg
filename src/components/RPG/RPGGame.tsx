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

function GameRenderer() {
  const { state } = useGame();

  // Render current scene
  const renderScene = () => {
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

  // Load saved game on first mount if we are still in the menu and a save exists
  React.useEffect(() => {
    if (state.gamePhase !== 'menu') return;
    if (typeof window === 'undefined') return;
    const raw = window.localStorage.getItem('embervale_pending_load');
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      dispatch({ type: 'LOAD_GAME', state: parsed });
      window.localStorage.removeItem('embervale_pending_load');
    } catch {
      // Ignore malformed data
      window.localStorage.removeItem('embervale_pending_load');
    }
  }, [state.gamePhase, dispatch]);

  // Auto-save on any state change
  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem('embervale_save', JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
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