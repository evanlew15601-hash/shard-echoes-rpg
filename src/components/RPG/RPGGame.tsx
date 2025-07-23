import React from 'react';
import { GameProvider, useGame } from './GameProvider';
import { MainMenu } from './MainMenu';
import { CharacterCreation } from './CharacterCreation';
import { GameUI } from './GameUI';
import { WorldMap } from './WorldMap';
import { PrologueAwakening } from './scenes/PrologueAwakening';
import { HollowrootGrove } from './scenes/HollowrootGrove';
import { EmberforgeRuins } from './scenes/EmberforgeRuins';

function GameRenderer() {
  const { state } = useGame();

  // Render current scene
  const renderScene = () => {
    switch (state.currentScene) {
      case 'prologue-awakening':
        return <PrologueAwakening />;
      case 'hollowroot-grove':
        return <HollowrootGrove />;
      case 'emberforge-ruins':
        return <EmberforgeRuins />;
      default:
        return (
          <div className="min-h-screen atmospheric-background floating-particles flex items-center justify-center">
            <div className="text-center space-y-4">
              <h2 className="text-2xl font-bold text-primary">Scene Not Found</h2>
              <p className="text-muted-foreground">The scene "{state.currentScene}" is not yet implemented.</p>
            </div>
          </div>
        );
    }
  };

  // Main game flow
  switch (state.gamePhase) {
    case 'menu':
      return <MainMenu />;
    
    case 'character-creation':
      return <CharacterCreation />;
    
    case 'worldmap':
      return (
        <>
          <GameUI />
          <WorldMap />
        </>
      );
    
    case 'gameplay':
      return (
        <>
          <GameUI />
          {renderScene()}
        </>
      );
    
    default:
      return <MainMenu />;
  }
}

export function RPGGame() {
  return (
    <GameProvider>
      <div className="min-h-screen bg-background text-foreground font-pixel">
        <GameRenderer />
      </div>
    </GameProvider>
  );
}