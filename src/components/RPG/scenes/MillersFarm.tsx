import React from 'react';
import { useGame } from '../GameProvider';
import { DialogueSystem } from '../DialogueSystem';
import { Card } from '@/components/ui/card';
import sceneAwakening from '@/assets/scene-awakening.jpg';

export function MillersFarm() {
  const { state, dispatch } = useGame();

  const worldMapUnlocked =
    state.storyFlags.worldMapUnlocked === true ||
    state.storyFlags['tutorial-completed'] === true;

  const handleChoice = (choiceId: string) => {
    switch (choiceId) {
      case 'help-with-harvest': {
        dispatch({ type: 'ADJUST_MORALITY', value: 5 });
        dispatch({
          type: 'SET_STORY_FLAG',
          flag: 'millersFarmHelped',
          value: true
        });
        break;
      }
      case 'return-thornwall': {
        dispatch({ type: 'SET_SCENE', scene: 'thornwall-village' });
        return;
      }
      case 'open-map': {
        if (worldMapUnlocked) {
          dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' });
        }
        return;
      }
    }
  };

  const helpedBefore = state.storyFlags.millersFarmHelped === true;

  const sceneContent = {
    speaker: 'Narrator',
    text: helpedBefore
      ? `Miller's homestead is calmer than the last time you visited. The fields sway gently in the valley wind, and the family works with a steadier rhythm now that the worst of the recent troubles have passed.

They greet you with smiles and a few extra provisions, grateful for the help you've already given. Out here on the edge of Thornwall, quiet victories matter.`
      : `A small farming compound clings to the hillside above the creek. Weathered fences, stacked firewood, and a sagging barn tell of long years of barely keeping ahead of hard seasons.

The Miller family works the fields with practiced efficiency, but the strain of recent shard-creature activity shows in their tired faces. They pause as you approach, hope and worry mixing in their eyes.`,
    choices: [
      {
        id: 'help-with-harvest',
        text: helpedBefore
          ? 'Lend a hand again and share in a few quiet hours of work.'
          : 'Offer to help with the work and hear how the valley has treated them.',
        type: 'charm' as const
      },
      {
        id: 'return-thornwall',
        text: 'Head back along the creek road to Thornwall Village.',
        type: 'default' as const
      },
      ...(worldMapUnlocked
        ? [
            {
              id: 'open-map',
              text: 'Consult your map and choose your next destination.',
              type: 'insight' as const
            } as const
          ]
        : [])
    ]
  };

  return (
    <div className="min-h-screen atmospheric-background floating-particles relative overflow-hidden">
      {/* Farm Background */}
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-60 parallax-layer-1 pixel-perfect"
          style={{ backgroundImage: `url(${sceneAwakening})` }}
        />
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 parallax-layer-2"
          style={{
            backgroundImage: `url(${sceneAwakening})`,
            filter: 'blur(2px) contrast(1.15) saturate(1.05)'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-secondary/15 via-background/25 to-background/90" />
      </div>

      {/* Header / Location Card */}
      <div className="relative z-10 pt-24 pb-40 px-4">
        <div className="fantasy-border hover-mystical">
          <Card className="max-w-4xl mx-auto max-h-[calc(100vh-16rem)] overflow-y-auto bg-card/95 backdrop-blur-lg border-2 border-primary/30 shadow-deep">
            <div className="p-8 space-y-6">antasy-border hover-mystical">
          <Card className="max-w-3xl mx-auto bg-card/95 backdrop-blur-lg border-2 border-secondary/30 shadow-deep mystical-glow">
            <div className="p-8 space-y-4 text-center">
              <h1 className="text-4xl font-decorative font-bold cinematic-text text-secondary">
                Miller&apos;s Homestead
              </h1>
              <div className="w-40 h-1 bg-gradient-to-r from-secondary via-accent to-secondary mx-auto rounded-full" />
              <p className="text-sm font-fantasy text-secondary/80 italic">
                &quot;Where the valley&apos;s harvest stands between hardship and hope.&quot;
              </p>
            </div>
          </Card>
        </div>
      </div>

      {/* Dialogue */}
      <DialogueSystem
        speaker={sceneContent.speaker}
        text={sceneContent.text}
        choices={sceneContent.choices}
        onChoice={handleChoice}
      />
    </div>
  );
}