import React from 'react';
import { useGame } from '../GameProvider';
import { DialogueSystem } from '../DialogueSystem';
import { Card } from '@/components/ui/card';
import sceneTutorial from '@/assets/embervale-hero.jpg';

export function NorthGate() {
  const { state, dispatch } = useGame();

  const handleChoice = (choiceId: string) => {
    if (choiceId === 'return-thornwall') {
      dispatch({ type: 'SET_SCENE', scene: 'thornwall-village' });
    } else if (choiceId === 'open-map') {
      dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' });
    }
  };

  const hasCompletedTutorial =
    state.storyFlags['tutorial-completed'] === true ||
    state.storyFlags.tutorialCompleted === true;

  const text = hasCompletedTutorial
    ? `Beyond Thornwall's northern gate, the Royal Road stretches toward the capital—distant towers just visible through the mountain haze. For now, however, the way ahead is choked with makeshift barricades and patrols wary of bandits and wandering shard-touched beasts.

Captain Aldara's earlier reports come to mind: the valley is only one embattled corner of a much larger world. You've proven yourself here, but the wider road is not yet open to you in this chapter of your story.

Still, standing here at the edge of Thornwall Valley, you can feel the pull of what lies beyond. When the time comes, this will be your path into the greater realms of Embervale.`
    : `The northern gate stands half-shuttered, guards checking every wagon that dares the Royal Road. For now, their orders are clear: no one passes without good reason. Your part in Thornwall's story isn't finished yet, and the valley itself still needs your attention.`;

  const sceneContent = {
    speaker: 'Narrator',
    text,
    choices: [
      {
        id: 'return-thornwall',
        text: 'Return to Thornwall Village.',
        type: 'default' as const
      },
      ...(hasCompletedTutorial
        ? [
            {
              id: 'open-map',
              text: 'Study your map and consider where to travel next.',
              type: 'insight' as const
            } as const
          ]
        : [])
    ]
  };

  return (
    <div className="min-h-screen atmospheric-background floating-particles relative overflow-hidden">
      {/* North Gate Background */}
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

      {/* Header Card */}
      <div className="relative z-10 pt-24 pb-40 px-4">
        <div className="fantasy-border hover-mystical">
          <Card className="max-w-4xl mx-auto max-h-[calc(100vh-16rem)] overflow-y-auto bg-card/95 backdrop-blur-lg border-2 border-primary/30 shadow-deep">
            <div className="p-8 space-y-6">antasy-border hover-mystical">
          <Card className="max-w-3xl mx-auto bg-card/95 backdrop-blur-lg border-2 border-primary/30 shadow-deep mystical-glow">
            <div className="p-8 space-y-4 text-center">
              <h1 className="text-4xl font-decorative font-bold cinematic-text">
                Royal Road North
              </h1>
              <div className="w-48 h-1 bg-gradient-mystical mx-auto rounded-full" />
              <p className="text-sm font-fantasy text-accent/80 italic">
                “The path to the wider world begins at these gates.”
              </p>
            </div>
          </Card>
        </div>
      </div>

      {/* Dialogue System */}
      <DialogueSystem
        speaker={sceneContent.speaker}
        text={sceneContent.text}
        choices={sceneContent.choices}
        onChoice={handleChoice}
      />
    </div>
  );
}