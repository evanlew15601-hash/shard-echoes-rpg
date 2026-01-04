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
import { MillersFarm } from './scenes/MillersFarm';
import { CompanionKaelScene } from './scenes/CompanionKael';
import { CompanionLyraScene } from './scenes/CompanionLyra';
import { BanditCamp } from './scenes/BanditCamp';
import { CrystalCaverns } from './scenes/CrystalCaverns';
import { UISettingsProvider } from './UISettingsContext';

// Single source of truth for implemented scenes in the core renderer.
const IMPLEMENTED_SCENES = new Set<string>([
  'prologue-awakening',
  'the-woundroot',
  'thornwall-village',
  'village-quest',
  'skill-training',
  'tutorial-ending',
  'emberforge-ruins',
  'hermit-cave',
  'north-gate',
  'millers-farm',
  'companion-kael',
  'companion-lyra',
  'bandit-camp',
  'crystal-caverns'
]);

function GameRenderer() {
  const { state, dispatch } = useGame();

  // If we ever end up with an unknown scene id during gameplay, recover
  // gracefully by sending the player back to Thornwall instead of rendering
  // a broken screen.
  React.useEffect(() => {
    if (state.gamePhase === 'gameplay' && !IMPLEMENTED_SCENES.has(state.currentScene)) {
      dispatch({ type: 'SET_SCENE', scene: 'thornwall-village' });
    }
  }, [state.gamePhase, state.currentScene, dispatch]);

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
      case 'millers-farm':
        return <MillersFarm />;
      case 'companion-kael':
        return <CompanionKaelScene />;
      case 'companion-lyra':
        return <CompanionLyraScene />;
      case 'bandit-camp':
        return <BanditCamp />;
      case 'crystal-caverns':
        return <CrystalCaverns />;
      default:
        return (
          <div className="min-h-screen atmospheric-background floating-particles flex items-center justify-center">
            <div className="text-center space-y-4">
              <h2 className="text-2xl font-bold text-primary">Scene Not Found</h2>
              <p className="text-muted-foreground">
                The scene "{state.currentScene}" is not yet implemented. Returning to Thornwall Village.
              </p>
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

    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem('embervale_pending_load');
    } catch {
      // If storage is blocked (e.g. Safari private mode or sandboxed iframe),
      // bail out silently instead of crashing the app.
      return;
    }

    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      dispatch({ type: 'LOAD_GAME', state: parsed });
      window.localStorage.removeItem('embervale_pending_load');
    } catch {
      // Ignore malformed data or storage errors
      try {
        window.localStorage.removeItem('embervale_pending_load');
      } catch {
        // Ignore if removal also fails
      }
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