import React from 'react';
import { useGame } from '../GameProvider';
import { DialogueSystem } from '../DialogueSystem';
import { Card } from '@/components/ui/card';
import sceneHollowroot from '@/assets/scene-hollowroot.jpg';

export function CompanionLyraScene() {
  const { state, dispatch } = useGame();

  const hasLyra =
    state.activeCompanions.includes('lyra') ||
    state.storyFlags.lyraJoined === true;
  const worldMapUnlocked =
    state.storyFlags.worldMapUnlocked === true ||
    state.storyFlags['tutorial-completed'] === true;

  const handleChoice = (choiceId: string) => {
    switch (choiceId) {
      case 'recruit-lyra': {
        if (!hasLyra) {
          dispatch({ type: 'ADD_COMPANION', companion: 'lyra' });
          dispatch({
            type: 'ADJUST_COMPANION_LOYALTY',
            companion: 'lyra',
            value: 20
          });
          dispatch({
            type: 'SET_STORY_FLAG',
            flag: 'lyraJoined',
            value: true
          });
        }
        break;
      }
      case 'ask-groves': {
        dispatch({
          type: 'ADJUST_SKILL',
          skill: 'insight',
          value: 5
        });
        dispatch({
          type: 'SET_STORY_FLAG',
          flag: 'heardLyraGroveLore',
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

  const speaker = 'Lyra the Grove Keeper';
  const background = 'Watcher of the Sacred Grove';

  const baseIntro = hasLyra
    ? `You find Lyra near the edge of the sacred grove, where the trees thin just enough to see the valley below. She stands with bow unstrung, one hand resting on the bark of an ancient oak.

\"The roots are calmer where you've walked,\" she says quietly. \"Whatever choices you made at Woundroot and in Thornwall, the land has noticed.\"`
    : `In a clearing ringed by luminous mushrooms and twisted roots, a young woman in leathers watches you approach with wary curiosity. Her bow rests nearby, but you doubt she is ever truly unarmed here.

\"Most who find this place leave footprints that never blend back into the moss,\" she says. \"Yours... might. That makes you interesting.\"`;

  const choiceList = [
    {
      id: 'ask-groves',
      text: hasLyra
        ? 'Ask what the groves have whispered since you began changing the valley.'
        : 'Ask why the groves chose her as their watcher.',
      type: 'insight' as const
    },
    {
      id: 'recruit-lyra',
      text: hasLyra
        ? 'Confirm that she will keep traveling with you beyond the valley.'
        : 'Invite Lyra to walk the wider roads of Embervale at your side.',
      type: 'charm' as const
    },
    {
      id: 'return-thornwall',
      text: 'Follow the forest trail back toward Thornwall.',
      type: 'default' as const
    },
    ...(worldMapUnlocked
      ? [
          {
            id: 'open-map',
            text: 'Mark the grove on your map and choose your next path.',
            type: 'insight' as const
          } as const
        ]
      : [])
  ];

  return (
    <div className="min-h-screen atmospheric-background floating-particles relative overflow-hidden">
      {/* Grove Background */}
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-60 parallax-layer-1 pixel-perfect"
          style={{ backgroundImage: `url(${sceneHollowroot})` }}
        />
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 parallax-layer-2"
          style={{
            backgroundImage: `url(${sceneHollowroot})`,
            filter: 'blur(2px) hue-rotate(-10deg) saturate(1.2)'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-primary/15 via-background/20 to-background/90" />
      </div>

      {/* Header Card */}
      <div className="relative z-10 pt-24 pb-40 px-4">
        <div className="fantasy-border hover-mystical">
          <Card className="max-w-4xl mx-auto max-h-[calc(100vh-16rem)] overflow-y-auto bg-card/95 backdrop-blur-lg border-2 border-primary/30 shadow-deep">
            <div className="p-8 space-y-6">antasy-border hover-mystical">
          <Card className="max-w-3xl mx-auto bg-card/95 backdrop-blur-lg border-2 border-accent/30 shadow-deep mystical-glow">
            <div className="p-8 space-y-4 text-center">
              <h1 className="text-4xl font-decorative font-bold cinematic-text text-accent">
                Grove Watcher
              </h1>
              <div className="w-48 h-1 bg-gradient-to-r from-accent via-primary to-accent mx-auto rounded-full" />
              <p className="text-sm font-fantasy text-accent/80 italic">
                &quot;The valley listens. Few remember how to hear it answer.&quot;
              </p>
            </div>
          </Card>
        </div>
      </div>

      {/* Dialogue */}
      <DialogueSystem
        speaker={speaker}
        text={baseIntro}
        choices={choiceList}
        background={background}
        onChoice={handleChoice}
      />
    </div>
  );
}