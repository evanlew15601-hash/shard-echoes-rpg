import React from 'react';
import { useGame } from '../GameProvider';
import { DialogueSystem } from '../DialogueSystem';
import sceneTutorial from '@/assets/embervale-hero.jpg';

export function TutorialEnding() {
  const { state, dispatch } = useGame();
  const scenePhase = state.storyFlags['tutorial-ending-phase'] || 'departure';

  const handleChoice = (choiceId: string) => {
    switch (scenePhase) {
      case 'departure':
        if (choiceId === 'continue-journey') {
          dispatch({ type: 'SET_STORY_FLAG', flag: 'tutorial-ending-phase', value: 'farewell' });
        }
        break;

      case 'farewell':
        if (choiceId === 'leave-thornwall') {
          // Mark the tutorial as complete and unlock the world map for free exploration
          dispatch({ type: 'SET_STORY_FLAG', flag: 'tutorial-completed', value: true });
          dispatch({ type: 'SET_STORY_FLAG', flag: 'worldMapUnlocked', value: true });
          // Optionally unlock the northern gate as the symbolic exit from the valley
          dispatch({ type: 'UNLOCK_SCENE', scene: 'north-gate' });
          dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' });
        }
        break;
    }
  };

  const getSceneData = () => {
    const hasKael = state.activeCompanions.includes('kael');

    switch (scenePhase) {
      case 'departure':
        return {
          title: "The Road Ahead",
          text: `The morning sun rises over Thornwall Village as you stand at the village gates, your newly acquired knowledge and companions at your side. Elder Meren approaches with a weathered map and a knowing smile.

"You have proven yourself capable, young one. The corruption at the Woundroot has been contained, and the village is safer for your efforts. But this is only the beginning of your journey."

${hasKael ? 'Kael adjusts his pack beside you, ready for whatever lies ahead.' : ''}

The elder unfurls an ancient map showing the broader realm of Embervale. "Greater challenges await beyond our borders. Ancient ruins hold forgotten secrets, and the corruption you\'ve witnessed here spreads from a deeper source."`,
          choices: [
            { id: 'continue-journey', text: 'Accept the map and prepare to leave' }
          ]
        };

      case 'farewell':
        const companionText = hasKael 
          ? '"Where you go, I follow," Kael says with determination. "We make a good team."'
          : 'You may be traveling alone, but the skills you\'ve learned will serve you well.';

        return {
          title: "Beyond the Village",
          text: `Elder Meren hands you the map along with a small pouch of provisions. "May the ancient spirits guide your path. Remember what you've learned here - courage, wisdom, and compassion will be your greatest tools."

${companionText}

The village gates open before you, revealing winding paths that lead to distant mountains, mysterious forests, and ruins that predate memory itself. Your tutorial in this quiet village has ended, but your true adventure is just beginning.`,
          choices: [
            { id: 'leave-thornwall', text: 'Step beyond the gates into the wider world' }
          ]
        };

      default:
        return { title: "Unknown", text: "Error", choices: [] };
    }
  };

  const sceneData = getSceneData();

  return (
    <div className="min-h-screen atmospheric-background floating-particles relative overflow-hidden">
      {/* Cinematic farewell background */}
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-60 parallax-layer-1 pixel-perfect"
          style={{ backgroundImage: `url(${sceneTutorial})` }}
        />
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 parallax-layer-2"
          style={{
            backgroundImage: `url(${sceneTutorial})`,
            filter: 'blur(2px) contrast(1.25) saturate(1.1)'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-primary/15 via-background/25 to-background/90" />
      </div>

      <DialogueSystem
        speaker="Elder Meren"
        text={sceneData.text}
        choices={sceneData.choices}
        onChoice={handleChoice}
        background="Village Elder of Thornwall"
      />
    </div>
  );
}