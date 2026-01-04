import React from 'react';
import { useGame } from '../GameProvider';
import { DialogueSystem } from '../DialogueSystem';
import { Card } from '@/components/ui/card';
import sceneAwakening from '@/assets/scene-awakening.jpg';

export function CompanionKaelScene() {
  const { state, dispatch } = useGame();

  const hasKael =
    state.activeCompanions.includes('kael') ||
    state.storyFlags.kaelJoined === true;
  const worldMapUnlocked =
    state.storyFlags.worldMapUnlocked === true ||
    state.storyFlags['tutorial-completed'] === true;

  const handleChoice = (choiceId: string) => {
    switch (choiceId) {
      case 'recruit-kael': {
        if (!hasKael) {
          dispatch({ type: 'ADD_COMPANION', companion: 'kael' });
          dispatch({
            type: 'ADJUST_COMPANION_LOYALTY',
            companion: 'kael',
            value: 20
          });
          dispatch({
            type: 'SET_STORY_FLAG',
            flag: 'kaelJoined',
            value: true
          });
          dispatch({
            type: 'SET_STORY_FLAG',
            flag: 'kaelTrustsPlayer',
            value: true
          });
        }
        break;
      }
      case 'talk-duty': {
        dispatch({
          type: 'ADJUST_COMPANION_LOYALTY',
          companion: 'kael',
          value: 5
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

  const speaker = 'Kael';
  const background = 'Wounded Knight of the Fallen Order';

  const baseIntro = hasKael
    ? `You find Kael at a quiet corner table in the Weathered Stag, armor set aside but never far from reach. The inn's low light softens the hard lines etched into his features by years of service.

\"Every time I close my eyes, I see that fortress,\" he admits, fingers tracing the rim of his cup. \"But walking the valley with you... it feels like we might actually change how this story ends.\"`
    : `A wounded knight rests at a corner table in the Weathered Stag, bandaged arm cradled in a sling. His armor bears the faded sigil of a fallen order, and his eyes track every movement in the room with trained caution.

When you approach, he studies you for a long moment. \"You were at the crash site,\" he says quietly. \"The wards at Woundroot recognize you too. Whatever's happening in this valley, it seems determined to drag us both into the center of it.\"`;

  const choiceList = [
    {
      id: 'talk-duty',
      text: hasKael
        ? 'Ask Kael how he sees your role in the valley now.'
        : 'Ask about his order and why he stayed to guard the Woundroot.',
      type: 'insight' as const
    },
    {
      id: 'recruit-kael',
      text: hasKael
        ? 'Confirm that he is still with you for whatever comes next.'
        : 'Invite Kael to travel with you as a companion.',
      type: 'charm' as const
    },
    {
      id: 'return-thornwall',
      text: 'Leave the inn and return to the village streets.',
      type: 'default' as const
    },
    ...(worldMapUnlocked
      ? [
          {
            id: 'open-map',
            text: 'Plan your next move using the valley map.',
            type: 'insight' as const
          } as const
        ]
      : [])
  ];

  return (
    <div className="min-h-screen atmospheric-background floating-particles relative overflow-hidden">
      {/* Inn Background */}
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-60 parallax-layer-1 pixel-perfect"
          style={{ backgroundImage: `url(${sceneAwakening})` }}
        />
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 parallax-layer-2"
          style={{
            backgroundImage: `url(${sceneAwakening})`,
            filter: 'blur(2px) contrast(1.2) saturate(1.1)'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-primary/20 via-background/25 to-background/90" />
      </div>

      {/* Header Card */}
      <div className="relative z-10 pt-24 pb-40 px-4">
        <div className="fantasy-border hover-mystical">
          <Card className="max-w-4xl mx-auto max-h-[calc(100vh-16rem)] overflow-y-auto bg-card/95 backdrop-blur-lg border-2 border-primary/30 shadow-deep">
            <div className="p-8 space-y-6">antasy-border hover-mystical">
          <Card className="max-w-3xl mx-auto bg-card/95 backdrop-blur-lg border-2 border-primary/30 shadow-deep mystical-glow">
            <div className="p-8 space-y-4 text-center">
              <h1 className="text-4xl font-decorative font-bold cinematic-text">
                The Wounded Knight
              </h1>
              <div className="w-48 h-1 bg-gradient-mystical mx-auto rounded-full" />
              <p className="text-sm font-fantasy text-accent/80 italic">
                &quot;Some oaths survive long after the banners that forged them.&quot;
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