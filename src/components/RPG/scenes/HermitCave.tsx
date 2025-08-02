import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useGame } from '../GameProvider';
import { Eye, Book, Sparkles, ArrowLeft } from 'lucide-react';

export function HermitCave() {
  const { state, dispatch } = useGame();
  const [scenePhase, setScenePhase] = useState<'approach' | 'meeting' | 'teaching' | 'departure'>('approach');
  const [learnedWisdom, setLearnedWisdom] = useState(false);

  const handleChoice = (choiceId: string) => {
    switch (scenePhase) {
      case 'approach':
        if (choiceId === 'enter-cave') {
          setScenePhase('meeting');
        } else if (choiceId === 'return-village') {
          dispatch({ type: 'SET_SCENE', scene: 'thornwall-village' });
        }
        break;
        
      case 'meeting':
        if (choiceId === 'ask-about-corruption') {
          setScenePhase('teaching');
        } else if (choiceId === 'offer-help') {
          dispatch({ type: 'ADJUST_MORALITY', value: 10 });
          setScenePhase('teaching');
        } else if (choiceId === 'leave-hermit') {
          setScenePhase('departure');
        }
        break;
        
      case 'teaching':
        if (choiceId === 'accept-wisdom') {
          dispatch({ type: 'ADJUST_MORALITY', value: 15 });
          dispatch({ type: 'ADD_EQUIPMENT', equipment: {
            id: 'hermit-wisdom',
            name: 'Hermit\'s Wisdom',
            type: 'accessory',
            stats: { insight: 5 },
            description: 'Ancient knowledge that grants clarity of thought'
          }});
          setLearnedWisdom(true);
          setScenePhase('departure');
        } else if (choiceId === 'decline-wisdom') {
          dispatch({ type: 'ADJUST_MORALITY', value: -5 });
          setScenePhase('departure');
        }
        break;
        
      case 'departure':
        dispatch({ type: 'SET_STORY_FLAG', flag: 'met-hermit', value: true });
        if (learnedWisdom) {
          dispatch({ type: 'SET_STORY_FLAG', flag: 'learned-hermit-wisdom', value: true });
        }
        dispatch({ type: 'SET_SCENE', scene: 'thornwall-village' });
        break;
    }
  };

  const getContent = () => {
    switch (scenePhase) {
      case 'approach':
        return {
          title: '🏔️ The Hermit\'s Cave',
          description: `High in the mountain slopes beyond Thornwall Village, you find a humble cave entrance partially hidden by hanging moss and twisted vines. Soft candlelight flickers from within, and the scent of burning herbs drifts on the wind.

This must be the dwelling of the hermit the villagers spoke of—the one who knows the old ways and the secrets of the valley.`,
          choices: [
            { id: 'enter-cave', text: '🚪 Enter the cave', consequences: 'Meet the hermit' },
            { id: 'return-village', text: '↩️ Return to the village', consequences: 'Leave the hermit alone' }
          ]
        };
        
      case 'meeting':
        return {
          title: '👴 The Wise Hermit',
          description: `Inside the cave, an elderly figure sits cross-legged before a small fire. His eyes are clouded with age, but his gaze seems to see far more than most. Ancient texts and curious artifacts line the cave walls.

"I have been expecting you, young one," he says in a voice like rustling leaves. "The corruption spreads, and the valley calls for heroes. What brings you to my humble dwelling?"`,
          choices: [
            { id: 'ask-about-corruption', text: '❓ Ask about the corruption', consequences: 'Learn ancient wisdom' },
            { id: 'offer-help', text: '🤝 Offer to help him', consequences: '+10 Morality, learn wisdom' },
            { id: 'leave-hermit', text: '🚪 Leave quietly', consequences: 'Respect his solitude' }
          ]
        };
        
      case 'teaching':
        return {
          title: '📚 Ancient Wisdom',
          description: `The hermit nods thoughtfully and reaches for an ancient tome bound in weathered leather. "The corruption you see is but a symptom," he explains. "Long ago, three powers held the valley in balance—the Ember Guard who protected, the Scaled Choir who preserved knowledge, and the Voidwalkers who... well, they sought to understand the spaces between.

When that balance broke, the land itself began to suffer. Only by understanding all three paths can one hope to heal what has been broken."

He offers you a small, glowing stone. "This contains a fragment of the old wisdom. Will you accept this burden?"`,
          choices: [
            { id: 'accept-wisdom', text: '✨ Accept the wisdom', consequences: '+15 Morality, +Hermit\'s Wisdom' },
            { id: 'decline-wisdom', text: '❌ Decline respectfully', consequences: '-5 Morality, avoid responsibility' }
          ]
        };
        
      case 'departure':
        return {
          title: '🌅 Leaving the Cave',
          description: `${learnedWisdom 
            ? 'The hermit\'s wisdom weighs heavily in your mind as you prepare to leave. The glowing stone pulses gently in your pack, a reminder of the greater purpose that now guides your steps. "Use this knowledge well," the hermit calls after you. "The valley\'s fate may depend on it."'
            : 'The hermit watches you with understanding eyes as you take your leave. "Not all are ready for such burdens," he says gently. "Perhaps our paths will cross again when the time is right."'
          }

The mountain path stretches before you, leading back to the village below.`,
          choices: [
            { id: 'continue', text: '🏘️ Return to Thornwall Village', consequences: 'Continue your journey' }
          ]
        };
    }
  };

  const content = getContent();

  return (
    <div className="min-h-screen atmospheric-background floating-particles">
      <div className="max-w-4xl mx-auto space-y-6 p-4 pt-20">
        
        {/* Scene Header */}
        <Card className="bg-card/90 backdrop-blur-sm border-primary/20">
          <div className="p-6">
            <h1 className="text-2xl md:text-3xl font-decorative font-bold text-primary mb-2">
              {content.title}
            </h1>
          </div>
        </Card>

        {/* Scene Content */}
        <Card className="bg-card/90 backdrop-blur-sm border-primary/20">
          <div className="p-6 space-y-6">
            
            {/* Description */}
            <div className="prose prose-invert max-w-none">
              <p className="text-foreground leading-relaxed whitespace-pre-line">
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
                    className="bg-background/50 border-border/30 hover:border-primary/40 transition-all duration-200 cursor-pointer hover:bg-background/70"
                    onClick={() => handleChoice(choice.id)}
                  >
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <p className="text-foreground font-medium mb-1">
                            {choice.text}
                          </p>
                          <p className="text-xs text-muted-foreground">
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