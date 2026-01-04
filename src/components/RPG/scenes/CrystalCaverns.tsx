import React from 'react';
import { useGame } from '../GameProvider';
import { DialogueSystem } from '../DialogueSystem';
import { Card } from '@/components/ui/card';
import sceneHollowroot from '@/assets/scene-hollowroot.jpg';

export function CrystalCaverns() {
  const { state, dispatch } = useGame();

  const worldMapUnlocked =
    state.storyFlags.worldMapUnlocked === true ||
    state.storyFlags['tutorial-completed'] === true;

  const handleChoice = (choiceId: string) => {
    switch (choiceId) {
      case 'study-crystals': {
        dispatch({ type: 'ADJUST_SKILL', skill: 'arcana', value: 8 });
        dispatch({
          type: 'SET_STORY_FLAG',
          flag: 'crystalCavernsStudied',
          value: true
        });
        break;
      }
      case 'harvest-shards': {
        dispatch({ type: 'ADJUST_MORALITY', value: -3 });
        dispatch({
          type: 'ADD_EQUIPMENT',
          equipment: {
            id: 'wild-shard-cluster',
            name: 'Wild Shard Cluster',
            type: 'accessory',
            stats: { arcana: 5 },
            description:
              'Unstable shard fragments harvested from the Whispering Caverns.'
          }
        });
        dispatch({
          type: 'SET_STORY_FLAG',
          flag: 'crystalCavernsHarvested',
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

  const studied = state.storyFlags.crystalCavernsStudied === true;
  const harvested = state.storyFlags.crystalCavernsHarvested === true;

  const speaker = 'Narrator';
  let text: string;

  if (studied || harvested) {
    text = `You tread carefully back into the Whispering Caverns, the crystalline formations singing softly as you pass. The air hums with shard energy, less wild than before now that you understand its patterns.

Every gleam of light on the cavern walls reminds you that the Sundering Echo did not just wound the valley—it changed the bones of the world itself.`;
  } else {
    text = `The Whispering Caverns descend beneath the valley like a lattice of frozen lightning. Shard-crystals jut from the stone in impossible angles, their facets catching dim light and bending it into dancing patterns along the walls.

As you listen, you realize the faint ringing in your ears is not imagination at all—it is the shards themselves, resonating with echoes of the great catastrophe that birthed them.`;
  }

  const choices = [
    {
      id: 'study-crystals',
      text: studied
        ? 'Continue your careful study of the shard formations.'
        : 'Study the crystal formations and their strange resonance.',
      type: 'insight' as const
    },
    {
      id: 'harvest-shards',
      text: harvested
        ? 'Gather a few more shard fragments, knowing the risks.'
        : 'Harvest a cluster of shards for later use, despite the danger.',
      type: 'shard' as const
    },
    {
      id: 'return-thornwall',
      text: 'Leave the caverns and return to the surface roads toward Thornwall.',
      type: 'default' as const
    },
    ...(worldMapUnlocked
      ? [
          {
            id: 'open-map',
            text: 'Mark the caverns on your map and choose where to go next.',
            type: 'insight' as const
          } as const
        ]
      : [])
  ];

  return (
    <div className="min-h-screen atmospheric-background floating-particles relative overflow-hidden">
      {/* Cavern Background */}
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-60 parallax-layer-1 pixel-perfect"
          style={{ backgroundImage: `url(${sceneHollowroot})` }}
        />
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 parallax-layer-2"
          style={{
            backgroundImage: `url(${sceneHollowroot})`,
            filter: 'blur(2px) hue-rotate(30deg) saturate(1.3)'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-primary/20 via-background/25 to-background/90" />
      </div>

      {/* Header Card */}
      <div className="relative z-10 pt-24 pb-40 px-4">
        <div className="fantasy-border hover-mystical">
          <Card className="max-w-4xl mx-auto max-h-[calc(100vh-16rem)] overflow-y-auto bg-card/95 backdrop-blur-lg border-2 border-primary/30 shadow-deep">
            <div className="p-8 space-y-6">antasy-border hover-mystical">
          <Card className="max-w-3xl mx-auto bg-card/95 backdrop-blur-lg border-2 border-primary/40 shadow-deep mystical-glow">
            <div className="p-8 space-y-4 text-center">
              <h1 className="text-4xl font-decorative font-bold cinematic-text text-primary">
                Whispering Caverns
              </h1>
              <div className="w-48 h-1 bg-gradient-to-r from-primary via-accent to-primary mx-auto rounded-full" />
              <p className="text-sm font-fantasy text-primary/80 italic">
                &quot;Where the shards remember what the world has forgotten.&quot;
              </p>
            </div>
          </Card>
        </div>
      </div>

      {/* Dialogue */}
      <DialogueSystem
        speaker={speaker}
        text={text}
        choices={choices}
        onChoice={handleChoice}
      />
    </div>
  );
}