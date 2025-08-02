import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useGame } from '../GameProvider';
import { Flame, Shield, Search, ArrowLeft } from 'lucide-react';
import sceneImage from '@/assets/scene-emberforge.jpg';

export function EmberforgeRuins() {
  const { state, dispatch } = useGame();
  const [scenePhase, setScenePhase] = useState<'exploration' | 'artifact' | 'guardian' | 'completion'>('exploration');

  const handleChoice = (choiceId: string) => {
    switch (scenePhase) {
      case 'exploration':
        if (choiceId === 'search-ruins') {
          setScenePhase('artifact');
        } else if (choiceId === 'return-to-map') {
          dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' });
        }
        break;
        
      case 'artifact':
        if (choiceId === 'take-ember-shard') {
          dispatch({ type: 'ADD_EQUIPMENT', equipment: {
            id: 'ember-shard',
            name: 'Ember Shard',
            type: 'accessory',
            stats: { attack: 10, insight: 5 },
            description: 'A fragment of pure fire magic that pulses with ancient power'
          }});
          dispatch({ type: 'ADJUST_FACTION', faction: 'emberguard', value: 15 });
          setScenePhase('guardian');
        } else if (choiceId === 'leave-shard') {
          dispatch({ type: 'ADJUST_MORALITY', value: 10 });
          setScenePhase('completion');
        }
        break;
        
      case 'guardian':
        if (choiceId === 'fight-guardian') {
          dispatch({ type: 'ADJUST_HP', value: -20 });
          dispatch({ type: 'ADD_EQUIPMENT', equipment: {
            id: 'guardian-blessing',
            name: 'Guardian\'s Blessing',
            type: 'accessory',
            stats: { defense: 15, attack: 5 },
            description: 'The blessing of an ancient fire guardian, granting protection and strength'
          }});
          setScenePhase('completion');
        } else if (choiceId === 'negotiate') {
          dispatch({ type: 'ADJUST_MORALITY', value: 15 });
          dispatch({ type: 'ADD_EQUIPMENT', equipment: {
            id: 'ancient-knowledge',
            name: 'Ancient Knowledge',
            type: 'tool',
            stats: { insight: 10, charm: 5 },
            description: 'Deep understanding of the ancient arts and forgotten lore'
          }});
          setScenePhase('completion');
        }
        break;
        
      case 'completion':
        dispatch({ type: 'SET_STORY_FLAG', flag: 'emberforge-explored', value: true });
        dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' });
        break;
    }
  };

  const getContent = () => {
    switch (scenePhase) {
      case 'exploration':
        return {
          title: '🔥 The Emberforge Ruins',
          description: `Ancient stone pillars rise from ashen ground, their surfaces still warm to the touch. This was once a great forge where the first Ember Shards were crafted. Now only whispers of flame dance between the crumbling stones.

The air hums with residual magic, and you sense something powerful still lies hidden among the ruins.`,
          choices: [
            { id: 'search-ruins', text: '🔍 Search the ruins thoroughly', consequences: 'Might find powerful artifacts' },
            { id: 'return-to-map', text: '↩️ Return to world map', consequences: 'Leave the ruins unexplored' }
          ]
        };
        
      case 'artifact':
        return {
          title: '✨ The Ember Shard',
          description: `Deep within the central forge, you discover a pulsing Ember Shard—a fragment of pure fire magic that radiates warmth and power. The shard calls to you, promising great strength to those who wield it.

But ancient warnings carved into the stone speak of guardians who protect such treasures.`,
          choices: [
            { id: 'take-ember-shard', text: '⚡ Take the Ember Shard', consequences: '+Ember Shard, +15 Emberguard faction, awaken guardian' },
            { id: 'leave-shard', text: '🙏 Leave the shard undisturbed', consequences: '+10 Morality, respect ancient laws' }
          ]
        };
        
      case 'guardian':
        return {
          title: '⚔️ The Flame Guardian',
          description: `A towering figure of living flame and molten stone emerges from the forge's heart. The Guardian's eyes burn with ancient wisdom and protective fury. It speaks in a voice like crackling fire:

"Mortal, you have claimed what was not yours to take. Face my trial or return what you have stolen."`,
          choices: [
            { id: 'fight-guardian', text: '⚔️ Fight the Guardian', consequences: '-20 HP, +Guardian\'s Blessing if victorious' },
            { id: 'negotiate', text: '🤝 Seek to negotiate', consequences: '+15 Morality, +Ancient Knowledge' }
          ]
        };
        
      case 'completion':
        return {
          title: '🏛️ Ruins Explored',
          description: `The Emberforge Ruins have revealed their secrets to you. Whether through combat or wisdom, you have proven yourself worthy of the ancient powers that still linger here.

The flames seem to burn brighter as you prepare to leave, as if acknowledging your presence.`,
          choices: [
            { id: 'continue', text: '🗺️ Return to the world map', consequences: 'Continue your journey' }
          ]
        };
    }
  };

  const content = getContent();

  return (
    <div className="min-h-screen atmospheric-background floating-particles">
      <div className="max-w-4xl mx-auto space-y-6 p-4 pt-20">
        
        {/* Scene Image */}
        <Card className="overflow-hidden border-primary/20">
          <div className="aspect-[16/9] relative">
            <div 
              className="w-full h-full bg-cover bg-center"
              style={{ backgroundImage: `url(${sceneImage})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent" />
            
            <div className="absolute bottom-4 left-4 right-4">
              <h1 className="text-2xl md:text-3xl font-decorative font-bold text-primary mb-2 drop-shadow-lg">
                {content.title}
              </h1>
            </div>
          </div>
        </Card>

        {/* Scene Content */}
        <Card className="bg-card/95 backdrop-blur-sm border-primary/20">
          <div className="p-6 space-y-6">
            
            {/* Description */}
            <div className="prose prose-invert max-w-none">
              <p className="text-foreground text-base leading-relaxed whitespace-pre-line">
                {content.description}
              </p>
            </div>

            <Separator className="bg-border/30" />

            {/* Choices */}
            <div className="space-y-4">
              <h3 className="text-lg font-decorative font-semibold text-primary">Choose Your Action</h3>
              
              <div className="grid gap-3">
                {content.choices.map((choice) => (
                  <Card 
                    key={choice.id}
                    className="bg-background/60 border-border/40 hover:border-primary/50 transition-all duration-200 cursor-pointer hover:bg-background/80"
                    onClick={() => handleChoice(choice.id)}
                  >
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <p className="text-foreground font-medium mb-1 text-base">
                            {choice.text}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {choice.consequences}
                          </p>
                        </div>
                        <Button variant="outline" size="sm">
                          Choose
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}