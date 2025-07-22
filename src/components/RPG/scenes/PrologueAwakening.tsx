import React, { useState } from 'react';
import { DialogueSystem } from '../DialogueSystem';
import { useGame } from '../GameProvider';
import { Card } from '@/components/ui/card';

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
          dispatch({ type: 'SET_FLAG', flag: 'helpedStranger', value: true });
        } else if (choiceId === 'suspicious') {
          dispatch({ type: 'ADJUST_MORALITY', value: -5 });
          dispatch({ type: 'ADJUST_FACTION', faction: 'voidwalkers', value: 5 });
        } else if (choiceId === 'demand-payment') {
          dispatch({ type: 'ADJUST_MORALITY', value: -15 });
          dispatch({ type: 'SET_FLAG', flag: 'demandedPayment', value: true });
        }
        setScenePhase('choice');
        break;

      case 'choice':
        if (choiceId === 'emberguard') {
          dispatch({ type: 'ADJUST_FACTION', faction: 'emberguard', value: 15 });
          dispatch({ type: 'UNLOCK_SCENE', scene: 'ember-sanctum' });
        } else if (choiceId === 'explore') {
          dispatch({ type: 'UNLOCK_SCENE', scene: 'hollowroot-grove' });
        } else if (choiceId === 'information') {
          dispatch({ type: 'ADJUST_FACTION', faction: 'scaledchoir', value: 10 });
          dispatch({ type: 'SET_FLAG', flag: 'soughtKnowledge', value: true });
        }
        
        // Always unlock the next main area
        dispatch({ type: 'UNLOCK_SCENE', scene: 'hollowroot-grove' });
        dispatch({ type: 'SET_SCENE', scene: 'hollowroot-grove' });
        break;
    }
  };

  const getSceneContent = () => {
    switch (scenePhase) {
      case 'awakening':
        return {
          speaker: 'Narrator',
          text: `You awaken in a field of ash and broken stone. The last thing you remember is a brilliant purple light tearing across the sky—the Sundering Echo. Your ${state.background?.toLowerCase().replace(/([A-Z])/g, ' $1').trim()} instincts tell you something has changed fundamentally in the world. In the distance, you hear someone crying for help.`,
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
          text: state.rescuedVillagers 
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
              text: 'Explore the changed lands alone.',
              type: 'stealth' as const
            },
            {
              id: 'information',
              text: 'Ask about the Scaled Choir and their discovery.',
              type: 'insight' as const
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
    <div className="min-h-screen atmospheric-background floating-particles relative">
      
      {/* Scene Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-destructive/5 via-background/40 to-background/80" />
      
      {/* Scene Description */}
      <div className="relative z-10 pt-20 px-4">
        <Card className="max-w-2xl mx-auto bg-card/80 backdrop-blur-sm border-primary/20 shadow-deep">
          <div className="p-6">
            <h1 className="text-2xl font-bold text-primary mb-4">The Awakening</h1>
            <div className="prose prose-invert max-w-none">
              <p className="text-muted-foreground leading-relaxed">
                The Sundering Echo has passed, leaving Embervale forever changed. Ancient shards of power 
                lie scattered across the realm, their whispers calling to those who would claim their secrets. 
                Your journey begins in the aftermath of transformation.
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Dialogue System */}
      {sceneContent.choices.length > 0 && (
        <DialogueSystem
          speaker={sceneContent.speaker}
          text={sceneContent.text}
          choices={sceneContent.choices}
          background={sceneContent.background}
          onChoice={handleChoice}
        />
      )}
    </div>
  );
}