import React, { useState } from 'react';
import { DialogueSystem } from '../DialogueSystem';
import { useGame } from '../GameProvider';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

export function VillageQuest() {
  const { state, dispatch } = useGame();
  const [questPhase, setQuestPhase] = useState<'briefing' | 'investigation' | 'discovery' | 'choice' | 'resolution'>('briefing');
  const [evidenceGathered, setEvidenceGathered] = useState({
    banditWitness: false,
    mysteriousFootprints: false,
    corruptedCrystal: false
  });

  const handleChoice = (choiceId: string) => {
    const currentPhase = questPhase;
    
    switch (currentPhase) {
      case 'briefing':
        if (choiceId === 'accept-quest') {
          dispatch({ type: 'SET_STORY_FLAG', flag: 'acceptedVillageQuest', value: true });
          dispatch({ type: 'ADJUST_FACTION', faction: 'emberguard', value: 10 });
          setQuestPhase('investigation');
        } else if (choiceId === 'negotiate-payment') {
          dispatch({ type: 'ADJUST_SKILL', skill: 'charm', value: 5 });
          dispatch({ type: 'SET_STORY_FLAG', flag: 'negotiatedPayment', value: true });
          setQuestPhase('investigation');
        } else if (choiceId === 'decline-quest') {
          dispatch({ type: 'ADJUST_MORALITY', value: -5 });
          dispatch({ type: 'SET_SCENE', scene: 'thornwall-village' });
          return;
        }
        break;

      case 'investigation':
        if (choiceId === 'interview-witnesses') {
          dispatch({ type: 'ADJUST_SKILL', skill: 'charm', value: 5 });
          setEvidenceGathered(prev => ({ ...prev, banditWitness: true }));
        } else if (choiceId === 'examine-tracks') {
          dispatch({ type: 'ADJUST_SKILL', skill: 'insight', value: 5 });
          setEvidenceGathered(prev => ({ ...prev, mysteriousFootprints: true }));
        } else if (choiceId === 'investigate-corruption') {
          dispatch({ type: 'ADJUST_SKILL', skill: 'arcana', value: 10 });
          setEvidenceGathered(prev => ({ ...prev, corruptedCrystal: true }));
        }
        
        // After the first investigation choice, mark that we've shown the tutorial
        if (!state.storyFlags['seenInvestigationTutorial']) {
          dispatch({
            type: 'SET_STORY_FLAG',
            flag: 'seenInvestigationTutorial',
            value: true
          });
        }
        
        // Check if enough evidence gathered
        const newEvidence = { ...evidenceGathered };
        if (choiceId === 'interview-witnesses') newEvidence.banditWitness = true;
        if (choiceId === 'examine-tracks') newEvidence.mysteriousFootprints = true;
        if (choiceId === 'investigate-corruption') newEvidence.corruptedCrystal = true;
        
        const evidenceCount = Object.values(newEvidence).filter(Boolean).length;
        if (evidenceCount >= 2) {
          setQuestPhase('discovery');
        }
        break;

      case 'discovery':
        if (choiceId === 'confront-directly') {
          dispatch({ type: 'ADJUST_MORALITY', value: 5 });
          dispatch({ type: 'SET_STORY_FLAG', flag: 'confrontedDirectly', value: true });
        } else if (choiceId === 'gather-more-evidence') {
          dispatch({ type: 'ADJUST_SKILL', skill: 'stealth', value: 10 });
          dispatch({ type: 'SET_STORY_FLAG', flag: 'gatheredSecretEvidence', value: true });
        } else if (choiceId === 'negotiate-peaceful') {
          dispatch({ type: 'ADJUST_SKILL', skill: 'charm', value: 10 });
          dispatch({ type: 'ADJUST_MORALITY', value: 15 });
          dispatch({ type: 'SET_STORY_FLAG', flag: 'negotiatedPeacefully', value: true });
        }
        setQuestPhase('choice');
        break;

      case 'choice':
        if (choiceId === 'expose-corruption') {
          dispatch({ type: 'ADJUST_FACTION', faction: 'emberguard', value: 20 });
          dispatch({ type: 'ADJUST_MORALITY', value: 20 });
          dispatch({ type: 'SET_STORY_FLAG', flag: 'exposedCorruption', value: true });
        } else if (choiceId === 'offer-redemption') {
          dispatch({ type: 'ADJUST_MORALITY', value: 15 });
          dispatch({ type: 'SET_STORY_FLAG', flag: 'offeredRedemption', value: true });
        } else if (choiceId === 'demand-compensation') {
          dispatch({ type: 'ADJUST_MORALITY', value: -10 });
          dispatch({ type: 'ADD_EQUIPMENT', equipment: {
            id: 'village-reward-gold',
            name: 'Village Treasury',
            type: 'accessory',
            stats: { charm: 5 },
            description: 'Gold coins from the village treasury.'
          }});
        }
        setQuestPhase('resolution');
        break;

      case 'resolution':
        // Complete the quest and unlock next areas
        dispatch({ type: 'SET_STORY_FLAG', flag: 'villageQuestComplete', value: true });
        dispatch({ type: 'UNLOCK_SCENE', scene: 'the-woundroot' });
        dispatch({ type: 'COMPLETE_SCENE', scene: 'village-quest' });
        // Reward the player with a few skill points for completing their first major investigation
        dispatch({ type: 'ADJUST_SKILL_POINTS', value: 3 });
        
        // Return to village or move toward the wider world
        if (choiceId === 'prepare-departure') {
          dispatch({ type: 'SET_STORY_FLAG', flag: 'village-quest-completed', value: true });
          dispatch({ type: 'UNLOCK_SCENE', scene: 'tutorial-ending' });
          dispatch({ type: 'SET_SCENE', scene: 'tutorial-ending' });
        }
        break;
    }
  };

  const getSceneContent = () => {
    const hasKael = state.activeCompanions.includes('kael');
    const evidenceCount = Object.values(evidenceGathered).filter(Boolean).length;
    
    switch (questPhase) {
      case 'briefing':
        return {
          speaker: 'Captain Aldara',
          background: 'Village Guard Captain',
          text: `"I'm glad you came. We have a situation that requires someone with your... unique abilities. Merchant caravans have been reporting strange incidents on the northern road—not just bandits, but signs of magical corruption. The attacks follow no pattern, and witnesses speak of figures that seem to shimmer like mirages. This is beyond normal banditry."`,
          choices: [
            {
              id: 'accept-quest',
              text: 'Accept the investigation quest.',
              type: 'default' as const
            },
            {
              id: 'negotiate-payment',
              text: 'Ask about compensation for the dangerous work.',
              type: 'charm' as const
            },
            {
              id: 'decline-quest',
              text: 'Decline to get involved in village politics.',
              type: 'default' as const
            }
          ]
        };

      case 'investigation':
        return {
          speaker: hasKael ? 'Kael' : 'Narrator',
          text: hasKael 
            ? `"The corruption patterns here remind me of the Woundroot, but smaller. Someone—or something—is deliberately spreading shard energy to destabilize trade routes. We need evidence before we can act. What approach do you favor?"`
            : `You begin investigating the mysterious attacks. The village offers multiple leads: traumatized merchants willing to share their stories, strange tracks leading into the forest, and reports of crystalline growths appearing overnight. Each investigation method will teach you different skills.`,
          choices: [
            ...(!evidenceGathered.banditWitness ? [{
              id: 'interview-witnesses',
              text: 'Interview merchant witnesses (Charm Training)',
              type: 'charm' as const
            }] : []),
            ...(!evidenceGathered.mysteriousFootprints ? [{
              id: 'examine-tracks',
              text: 'Examine mysterious tracks (Insight Training)',
              type: 'insight' as const
            }] : []),
            ...(!evidenceGathered.corruptedCrystal ? [{
              id: 'investigate-corruption',
              text: 'Study corruption sites (Arcana Training)',
              type: 'shard' as const
            }] : [])
          ]
        };

      case 'discovery':
        return {
          speaker: 'Narrator',
          text: `Your investigation reveals disturbing truths: the attacks are coordinated by someone within the village itself, using stolen shard fragments to create chaos and profit from the resulting trade disruptions. The evidence points to a conspiracy that reaches into the merchant guild itself. How you handle this revelation will determine the quest's outcome.`,
          choices: [
            {
              id: 'confront-directly',
              text: 'Confront the conspirators publicly.',
              type: 'combat' as const
            },
            {
              id: 'gather-more-evidence',
              text: 'Gather irrefutable proof first.',
              type: 'stealth' as const
            },
            {
              id: 'negotiate-peaceful',
              text: 'Attempt to resolve this peacefully.',
              type: 'charm' as const
            }
          ]
        };

      case 'choice':
        return {
          speaker: 'Village Elder',
          background: 'Thornwall Council',
          text: state.storyFlags.negotiatedPeacefully 
            ? `"Your peaceful approach has given us options. The conspirators are willing to make amends, but the village demands justice. The choice of their fate rests with you—the one who uncovered the truth."`
            : `"The evidence you've gathered is damning. These people have betrayed our trust and endangered innocent lives. What would you have us do with them?"`,
          choices: [
            {
              id: 'expose-corruption',
              text: 'Expose the corruption and demand justice.',
              type: 'default' as const
            },
            {
              id: 'offer-redemption',
              text: 'Offer the conspirators a chance to make amends.',
              type: 'charm' as const
            },
            {
              id: 'demand-compensation',
              text: 'Demand payment from the guilty parties.',
              type: 'default' as const
            }
          ]
        };

      case 'resolution':
        return {
          speaker: 'Captain Aldara',
          background: 'Grateful Village Guard',
          text: state.storyFlags.exposedCorruption 
            ? `"Justice has been served, and the village is safer for your actions. The Emberguard has taken note of your dedication to protecting the innocent. Your next path awaits—perhaps it's time to investigate the source of these shard corruptions."`
            : state.storyFlags.offeredRedemption 
            ? `"Your mercy has given these people a second chance, and sometimes that's more powerful than punishment. The village is healing, and your reputation for wisdom precedes you. The path ahead offers new challenges."`
            : `"The matter is resolved, though some question your methods. Still, the village is secure, and that's what matters. Your investigation has opened new paths for exploration."`,
          choices: [
            {
              id: 'prepare-departure',
              text: 'Prepare to leave Thornwall Village and explore the wider world.',
              type: 'default' as const
            }
          ]
        };

      default:
        return {
          speaker: 'Narrator',
          text: 'The village quest concludes...',
          choices: []
        };
    }
  };

  const sceneContent = getSceneContent();

  return (
    <div className="min-h-screen atmospheric-background floating-particles relative overflow-hidden">
      
      {/* Quest Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-secondary/20 via-background/20 to-background/90" />
      
      {/* Quest Progress Indicator */}
      <div className="fixed top-20 left-4 z-30">
        <Card className="bg-card/90 backdrop-blur-sm border-primary/20 p-4 min-w-[200px]">
          <h3 className="font-decorative font-semibold text-sm mb-3">Village Investigation</h3>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span>Progress</span>
              <span>{Math.round((Object.values(evidenceGathered).filter(Boolean).length / 3) * 100)}%</span>
            </div>
            <Progress value={(Object.values(evidenceGathered).filter(Boolean).length / 3) * 100} className="h-2" />
          </div>

          <div className="mt-3 space-y-1">
            <h4 className="text-xs font-medium text-muted-foreground">Evidence Collected:</h4>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${evidenceGathered.banditWitness ? 'bg-primary' : 'bg-muted'}`} />
                <span className="text-xs">Witness Testimony</span>
              </div>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${evidenceGathered.mysteriousFootprints ? 'bg-primary' : 'bg-muted'}`} />
                <span className="text-xs">Physical Evidence</span>
              </div>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${evidenceGathered.corruptedCrystal ? 'bg-primary' : 'bg-muted'}`} />
                <span className="text-xs">Magical Analysis</span>
              </div>
            </div>
          </div>
        </Card>
      </div>
      
      {/* Scene Description */}
      <div className="relative z-10 pt-24 px-4">
        <div className="fantasy-border">
          <Card className="max-w-4xl mx-auto bg-card/95 backdrop-blur-lg border-2 border-secondary/30 shadow-deep">
            <div className="p-8 space-y-6">
              <div className="text-center space-y-4">
                <h1 className="text-4xl font-decorative font-bold cinematic-text text-secondary">
                  Village Investigation
                </h1>
                <div className="w-40 h-1 bg-gradient-to-r from-secondary via-primary to-secondary mx-auto rounded-full" />
                <p className="text-sm font-fantasy text-secondary/80 italic">
                  "Uncover the truth behind the attacks"
                </p>
              </div>

              {questPhase === 'investigation' && !state.storyFlags['seenInvestigationTutorial'] && (
                <div className="bg-secondary/10 rounded-lg p-4 border border-secondary/20">
                  <h3 className="font-decorative font-semibold text-secondary mb-2">Tutorial: Investigation Skills</h3>
                  <p className="text-sm text-muted-foreground">
                    Each investigation choice trains different skills that will be useful throughout your journey. 
                    <strong className="text-secondary"> Charm</strong> helps with social interactions, 
                    <strong className="text-primary"> Insight</strong> reveals hidden information, and 
                    <strong className="text-accent"> Arcana</strong> unlocks shard-related abilities.
                  </p>
                </div>
              )}
            </div>
          </Card>
        </div>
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