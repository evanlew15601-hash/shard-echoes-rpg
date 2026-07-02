import React, { useState } from 'react';
import { DialogueSystem } from '../DialogueSystem';
import { useGame } from '../GameProvider';
import { Card } from '@/components/ui/card';
import { SceneShell } from './SceneShell';
import sceneAwakening from '@/assets/scene-awakening.jpg';

export function PrologueAwakening() {
  const { state, dispatch } = useGame();
  const [scenePhase, setScenePhase] = useState<'awakening' | 'stranger' | 'choice' | 'departure'>('awakening');

  const handleChoice = (choiceId: string) => {
    switch (scenePhase) {
      case 'awakening':
        if (choiceId === 'investigate') {
          dispatch({ type: 'ADJUST_MORALITY', value: 5 });
          setScenePhase('stranger');
        } else if (choiceId === 'ignore') {
          dispatch({ type: 'ADJUST_MORALITY', value: -5 });
          setScenePhase('departure');
        }
        break;

      case 'stranger':
        if (choiceId === 'help') {
          dispatch({ type: 'ADJUST_MORALITY', value: 10 });
          dispatch({ type: 'ADJUST_FACTION', faction: 'emberguard', value: 5 });
          dispatch({ type: 'SET_STORY_FLAG', flag: 'helpedStranger', value: true });
        } else if (choiceId === 'suspicious') {
          dispatch({ type: 'ADJUST_MORALITY', value: -5 });
          dispatch({ type: 'ADJUST_FACTION', faction: 'voidwalkers', value: 5 });
        } else if (choiceId === 'demand-payment') {
          dispatch({ type: 'ADJUST_MORALITY', value: -15 });
          dispatch({ type: 'SET_STORY_FLAG', flag: 'demandedPayment', value: true });
        }
        setScenePhase('choice');
        break;

      case 'choice':
        if (choiceId === 'emberguard') {
          // Commit to traveling with Kael and the Emberguard path
          dispatch({ type: 'ADJUST_FACTION', faction: 'emberguard', value: 15 });
          dispatch({ type: 'SET_MAIN_QUEST_PATH', path: 'emberguard' });
          dispatch({ type: 'ADD_COMPANION', companion: 'kael' });
          dispatch({
            type: 'SET_STORY_FLAG',
            flag: 'kaelJoined',
            value: true
          });
        } else if (choiceId === 'explore') {
          // Independent path: you and Kael part ways for now
          dispatch({ type: 'SET_MAIN_QUEST_PATH', path: 'independent' });
        } else if (choiceId === 'information') {
          // Lean toward the Scaled Choir's discoveries
          dispatch({ type: 'ADJUST_FACTION', faction: 'scaledchoir', value: 10 });
          dispatch({ type: 'SET_STORY_FLAG', flag: 'soughtKnowledge', value: true });
          dispatch({ type: 'SET_MAIN_QUEST_PATH', path: 'scaledchoir' });
        }
        
        // Always travel directly to Thornwall — the world map is not yet
        // available during the prologue.
        dispatch({ type: 'UNLOCK_SCENE', scene: 'thornwall-village' });
        dispatch({ type: 'COMPLETE_SCENE', scene: 'prologue-awakening' });
        dispatch({ type: 'SET_SCENE', scene: 'thornwall-village' });
        dispatch({ type: 'SET_GAME_PHASE', phase: 'gameplay' });
        break;

      case 'departure':
        if (choiceId === 'head-to-village') {
          dispatch({ type: 'UNLOCK_SCENE', scene: 'thornwall-village' });
          dispatch({ type: 'COMPLETE_SCENE', scene: 'prologue-awakening' });
          dispatch({ type: 'SET_SCENE', scene: 'thornwall-village' });
          dispatch({ type: 'SET_GAME_PHASE', phase: 'gameplay' });
        }
        break;
    }
  };

  const getSceneContent = () => {
    // Helper to present the chosen background in a readable way
    const formattedBackground =
      state.background ? state.background.replace(/([A-Z])/g, ' $1').trim() : 'sharpened';

    switch (scenePhase) {
      case 'awakening':
        return {
          speaker: 'Narrator',
          text: `You awaken in a field of ash and broken stone. The last thing you remember is a brilliant purple light tearing across the sky—the Sundering Echo. Your ${formattedBackground} instincts tell you something has changed fundamentally in the world. In the distance, you hear someone crying for help.

In Embervale, your choices shape who you become. Some options are tied to skills or backgrounds, others to simple instinct. There is rarely only one "right" path.`,
          choices: [
            {
              id: 'investigate',
              text: 'Investigate the cries for help.',
              type: 'insight' as const
            },
            {
              id: 'ignore',
              text: 'Ignore the cries and focus on finding shelter.',
              type: 'default' as const
            }
          ]
        };

      case 'stranger':
        return {
          speaker: 'Wounded Stranger',
          background: 'Emberguard Scout',
          text: '"Please... the shard creatures... they came from nowhere after the Echo. My leg is trapped under this rubble. I carry urgent news for the Emberguard—the Scaled Choir has found something in the ruins of Shardspire Citadel."',
          choices: [
            {
              id: 'help',
              text: 'Help free the stranger immediately.',
              type: 'charm' as const
            },
            {
              id: 'suspicious',
              text: 'Question them about these "shard creatures" first.',
              type: 'insight' as const
            },
            {
              id: 'demand-payment',
              text: 'Offer to help, but only for payment.',
              type: 'default' as const,
              requirement: {
                type: 'background' as const,
                value: 'FallenNoble'
              }
            }
          ]
        };

      case 'choice':
        return {
          speaker: 'Kael',
          background: 'Emberguard Scout - Grateful',
          text: state.storyFlags.helpedStranger 
            ? '"Thank you for your aid. I am Kael of the Emberguard. The world has changed, and we need people like you. Where will you go now? The roads to Emberguard territories are open to you, or perhaps you wish to explore the changed lands on your own?"'
            : '"I understand your caution. The world has become dangerous. I am Kael of the Emberguard. Whatever your reasons, you should know that Embervale is no longer the realm it once was. What path calls to you?"',
          choices: [
            {
              id: 'emberguard',
              text: 'Join Kael and seek out the Emberguard.',
              type: 'default' as const
            },
            {
              id: 'explore',
              text: 'Explore the changed lands alone for a while before settling anywhere.',
              type: 'stealth' as const
            },
            {
              id: 'information',
              text: 'Ask about the Scaled Choir and their discovery.',
              type: 'insight' as const
            }
          ]
        };

      case 'departure':
        return {
          speaker: 'Narrator',
          text: 'You turn away from the cries and follow the broken road instead. The sky still glows faintly with the afterimage of the Sundering Echo, and the land bears its scars.\n\nYou recall talk of a frontier village in this valley—Thornwall—where travelers once stopped before heading deeper into Embervale. Whatever else you ignore today, you cannot ignore the need for shelter and answers.',
          choices: [
            {
              id: 'head-to-village',
              text: 'Head toward the distant lights of Thornwall Village.',
              type: 'default' as const
            }
          ]
        };

      default:
        return {
          speaker: 'Narrator',
          text: 'You set out into the transformed world of Embervale...',
          choices: []
        };
    }
  };

  const sceneContent = getSceneContent();

  return (
    <div className="game-screen atmospheric-background floating-particles mystical-orbs">
      
      {/* Cinematic Scene Background */}
      <div className="game-background">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-60 parallax-layer-1 pixel-perfect"
          style={{ backgroundImage: `url(${sceneAwakening})` }}
        />
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-30 parallax-layer-2"
          style={{ 
            backgroundImage: `url(${sceneAwakening})`,
            filter: 'blur(2px) contrast(1.3) saturate(1.2)'
          }}
        />
        {/* Atmospheric Overlays */}
        <div className="absolute inset-0 bg-gradient-to-b from-destructive/15 via-background/25 to-background/95" />
        <div className="mystical-mist" />
        <div className="ember-sparks" />
      </div>

      {/* Cinematic framing */}
      <div className="game-vignette" />
      <div className="game-letterbox" />
      
      {/* Enhanced Scene Description */}
      <div className="game-content pt-20 sm:pt-24 pb-4 px-3 sm:px-6">
        <div className="fantasy-border hover-mystical">
          <Card className="card-scene max-w-3xl mx-auto">
            <div className="p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-6">
              <div className="text-center space-y-3 sm:space-y-4">
                <h1 className="heading-scene cinematic-text animate-cinematic-pulse">
                  The Awakening
                </h1>
                <div className="w-32 sm:w-40 h-1 bg-gradient-mystical mx-auto rounded-full animate-glow-pulse" />
              </div>
              
              <div className="prose prose-invert max-w-none space-y-3 sm:space-y-4">
                <p className="body-dialogue text-muted-foreground">
                  The <span className="text-primary-glow font-semibold">Sundering Echo</span> has passed, leaving Embervale forever changed. 
                  Ancient shards of power lie scattered across the realm, their whispers calling to those who would claim their secrets.
                </p>
                <p className="body-dialogue text-accent/80 italic">
                  Your journey begins in the aftermath of transformation, where every choice will echo through eternity...
                </p>
              </div>
              
              {/* Atmospheric Status Indicators */}
              <div className="flex flex-row flex-wrap justify-center gap-x-4 gap-y-2 sm:gap-x-8 pt-3 sm:pt-4 border-t border-border/30">
                <div className="flex items-center space-x-2 text-sm font-fantasy">
                  <div className="w-3 h-3 bg-destructive rounded-full animate-ember-flicker" />
                  <span className="text-destructive/80">Realm: Sundered</span>
                </div>
                <div className="flex items-center space-x-2 text-sm font-fantasy">
                  <div className="w-3 h-3 bg-primary rounded-full animate-glow-pulse" />
                  <span className="text-primary/80">Shards: Active</span>
                </div>
                <div className="flex items-center space-x-2 text-sm font-fantasy">
                  <div className="w-3 h-3 bg-accent rounded-full animate-float-orb" />
                  <span className="text-accent/80">Destiny: Unwritten</span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Dialogue System */}
      <DialogueSystem
        speaker={sceneContent.speaker}
        text={sceneContent.text}
        choices={sceneContent.choices.length > 0 ? sceneContent.choices : [
          {
            id: '__fallback_menu',
            text: 'Return to the main menu.',
            type: 'default' as const,
          },
        ]}
        background={sceneContent.background}
        onChoice={(choiceId) => {
          if (choiceId === '__fallback_menu') {
            dispatch({ type: 'SET_GAME_PHASE', phase: 'menu' });
            return;
          }
          handleChoice(choiceId);
        }}
      />
    </div>
  );
}