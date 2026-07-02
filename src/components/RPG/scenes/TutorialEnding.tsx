import React from 'react';
import { useGame } from '../GameProvider';
import { DialogueSystem } from '../DialogueSystem';
import { SceneShell } from './SceneShell';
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
    const woundrootSealed = state.storyFlags.woundrootSealed === true;
    const woundrootHarnessed = state.storyFlags.woundrootHarnessed === true;
    const woundrootUntouched = state.storyFlags.woundrootUntouched === true;
    const learnedHermitWisdom = state.storyFlags['learned-hermit-wisdom'] === true;
    const declinedHermitWisdom =
      state.storyFlags['declined-hermit-wisdom'] === true;
    const exposedCorruption = state.storyFlags.exposedCorruption === true;
    const offeredRedemption = state.storyFlags.offeredRedemption === true;
    const demandedCompensation =
      state.storyFlags.villageQuestCompensationSuccess !== undefined;

    switch (scenePhase) {
      case 'departure': {
        let woundrootLine: string;

        if (woundrootSealed) {
          woundrootLine =
            '"You have proven yourself capable, young one. The wound at the fortress has been sealed, and the village is safer for your efforts. But this is only the beginning of your journey."';
        } else if (woundrootHarnessed) {
          woundrootLine =
            '"You have proven yourself capable, young one. The wound at the fortress no longer bleeds as it did, though the power you drew from it leaves some here both grateful and uneasy. This, too, is only the beginning of your journey."';
        } else if (woundrootUntouched) {
          woundrootLine =
            '"You have proven yourself capable, young one. You chose to leave the wound at the fortress untouched—for now. Vigilance can be as powerful as any blade. And this is only the beginning of your journey."';
        } else {
          woundrootLine =
            '"You have proven yourself capable, young one. The corruption at the Woundroot has been contained, and the village is safer for your efforts. But this is only the beginning of your journey."';
        }

        const companionLine = hasKael
          ? 'Kael adjusts his pack beside you, ready for whatever lies ahead.'
          : '';

        let hermitLine = '';

        if (learnedHermitWisdom) {
          hermitLine =
            'The small stone the mountain hermit gave you warms faintly at the mention of corruption, a quiet reminder that knowledge can cut as sharply as any sword.';
        } else if (declinedHermitWisdom) {
          hermitLine =
            'You think of the hermit on the mountain and the burden you refused; even without his stone, his warning about the valley lingers in the back of your mind.';
        }

        let villageQuestLine = '';

        if (exposedCorruption) {
          villageQuestLine =
            'Some merchants still glance nervously at the council hall where you exposed the conspiracy, but most villagers meet your gaze with open gratitude.';
        } else if (offeredRedemption) {
          villageQuestLine =
            'You catch sight of a few former conspirators working alongside their neighbors; your choice to offer redemption has begun to reshape Thornwall in quiet ways.';
        } else if (demandedCompensation) {
          villageQuestLine =
            'You notice a few sidelong looks from the market stalls—respect mixed with wariness. Securing compensation solved the crisis, even if not everyone agrees with how you did it.';
        }

        return {
          title: "The Road Ahead",
          text: `The morning sun rises over Thornwall Village as you stand at the village gates, your newly acquired knowledge and companions at your side. Elder Meren approaches with a weathered map and a knowing smile.

${woundrootLine}

${companionLine}

${hermitLine}

${villageQuestLine}

The elder unfurls an ancient map showing the broader realm of Embervale. "Greater challenges await beyond our borders. Ancient ruins hold forgotten secrets, and the corruption you've witnessed here spreads from a deeper source."`,
          choices: [
            { id: 'continue-journey', text: 'Accept the map and prepare to leave' }
          ]
        };
      }

      case 'farewell': {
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
      }

      default:
        return { title: "Unknown", text: "Error", choices: [] };
    }
  };

  const sceneData = getSceneData();

  return (
    <div className="game-screen atmospheric-background floating-particles">
      {/* Cinematic farewell background */}
      <div className="game-background">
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

      {/* Cinematic framing */}
      <div className="game-vignette" />
      <div className="game-letterbox" />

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