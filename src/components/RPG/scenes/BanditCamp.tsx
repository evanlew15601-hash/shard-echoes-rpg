import React from 'react';
import { useGame } from '../GameProvider';
import { DialogueSystem } from '../DialogueSystem';
import { Card } from '@/components/ui/card';
import sceneEmberforge from '@/assets/scene-emberforge.jpg';

export function BanditCamp() {
  const { state, dispatch } = useGame();

  const worldMapUnlocked =
    state.storyFlags.worldMapUnlocked === true ||
    state.storyFlags['tutorial-completed'] === true;

  const handleChoice = (choiceId: string) => {
    switch (choiceId) {
      case 'raid-camp': {
        // A straightforward, slightly ruthless approach
        dispatch({ type: 'ADJUST_MORALITY', value: -5 });
        dispatch({ type: 'ADJUST_FACTION', faction: 'emberguard', value: 10 });
        dispatch({
          type: 'SET_STORY_FLAG',
          flag: 'banditCampRaided',
          value: true
        });
        break;
      }
      case 'observe-camp': {
        dispatch({ type: 'ADJUST_SKILL', skill: 'stealth', value: 5 });
        dispatch({
          type: 'SET_STORY_FLAG',
          flag: 'banditCampScouted',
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

  const raided = state.storyFlags.banditCampRaided === true;
  const scouted = state.storyFlags.banditCampScouted === true;

  const speaker = 'Narrator';
  const text = raided
    ? `The Thornbriar bandit camp lies in uneasy silence. Scavenged barricades and broken tents bear the marks of your previous assault. A few smoldering fire pits and abandoned gear are all that remain of the once-brazen raiders who choked the northern road.

With the camp broken, trade along the Royal Road will slowly begin to recover, and Thornwall's guards will have one fewer threat to watch.`
    : scouted
    ? `From your vantage point above the Thornbriar camp, you see wary lookouts pacing along crude palisades. The bandits have fortified their position, but their movements and routines are now familiar thanks to your earlier reconnaissance.

Every detail you observed could be the difference between a risky raid and a clean victory—if you choose to act.`
    : `A ring of rough-hewn palisades and tattered banners marks the Thornbriar bandit camp, perched on a rocky outcrop overlooking the Royal Road. Smoke curls from makeshift fire pits, and you catch glimpses of armored figures moving between tents.

This is the choke point Captain Aldara warned you about—the source of many of the caravan ambushes that have starved Thornwall of trade.`;

  const choices = [
    {
      id: 'raid-camp',
      text: raided
        ? 'Survey the aftermath of your raid and secure any remaining supplies.'
        : 'Lead a raid on the bandit camp to break their hold on the road.',
      type: 'combat' as const
    },
    {
      id: 'observe-camp',
      text: scouted
        ? 'Double-check patrol routes and weaknesses before deciding what to do next.'
        : 'Stay hidden and study patrol routes, defenses, and escape paths.',
      type: 'stealth' as const
    },
    {
      id: 'return-thornwall',
      text: 'Withdraw for now and return to Thornwall Village.',
      type: 'default' as const
    },
    ...(worldMapUnlocked
      ? [
          {
            id: 'open-map',
            text: 'Mark your observations on the map and plan your next move.',
            type: 'insight' as const
          } as const
        ]
      : [])
  ];

  return (
    <div className="min-h-screen atmospheric-background floating-particles relative overflow-hidden">
      {/* Bandit Camp Background */}
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-60 parallax-layer-1 pixel-perfect"
          style={{ backgroundImage: `url(${sceneEmberforge})` }}
        />
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 parallax-layer-2"
          style={{
            backgroundImage: `url(${sceneEmberforge})`,
            filter: 'blur(2px) contrast(1.25) saturate(1.1)'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-destructive/20 via-background/25 to-background/90" />
      </div>

      {/* Header Card */}
      <div className="relative z-10 pt-24 pb-40 px-4">
        <div className="fantasy-border hover-mystical">
          <Card className="max-w-4xl mx-auto max-h-[calc(100vh-16rem)] overflow-y-auto bg-card/95 backdrop-blur-lg border-2 border-primary/30 shadow-deep">
            <div className="p-8 space-y-6">antasy-border hover-mystical">
          <Card className="max-w-3xl mx-auto bg-card/95 backdrop-blur-lg border-2 border-destructive/40 shadow-deep mystical-glow">
            <div className="p-8 space-y-4 text-center">
              <h1 className="text-4xl font-decorative font-bold cinematic-text text-destructive-foreground">
                Thornbriar Bandits
              </h1>
              <div className="w-48 h-1 bg-gradient-to-r from-destructive via-secondary to-destructive mx-auto rounded-full" />
              <p className="text-sm font-fantasy text-destructive/80 italic">
                &quot;Break the roadblock, and the valley can breathe again.&quot;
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