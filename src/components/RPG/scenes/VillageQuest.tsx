import React, { useState } from 'react';
import { DialogueSystem } from '../DialogueSystem';
import { useGame } from '../GameProvider';
import { ChoiceEngine } from '../ChoiceEngine';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { SceneShell } from './SceneShell';
import sceneVillageQuest from '@/assets/scene-awakening.jpg';
import { questIds } from '@/game-content/embervale/quests/questIds';
import { formatCheck, rollSkillCheck } from '@/engine/rules/checks';
import { toast } from '@/components/ui/sonner';

export function VillageQuest() {
  const { state, dispatch } = useGame();
  const [questPhase, setQuestPhase] = useState<'briefing' | 'investigation' | 'discovery' | 'choice' | 'resolution'>('briefing');
  const [evidenceGathered, setEvidenceGathered] = useState({
    banditWitness: false,
    mysteriousFootprints: false,
    corruptedCrystal: false
  });

  const runSkillCheck = (skill: keyof typeof state.skills, difficulty: number) => {
    const skillValue = ChoiceEngine.getSkillBonus(skill, state);
    const result = rollSkillCheck(skillValue, difficulty);

    toast(result.success ? 'Check succeeded' : 'Check failed', {
      description: formatCheck(result),
    });

    return {
      success: result.success,
      skillValue,
      roll: result.roll,
      total: result.total,
    };
  };

  const handleChoice = (choiceId: string) => {
    const currentPhase = questPhase;
    
    switch (currentPhase) {
      case 'briefing':
        if (choiceId === 'accept-quest') {
          dispatch({ type: 'SET_STORY_FLAG', flag: 'acceptedVillageQuest', value: true });
          dispatch({ type: 'ADJUST_FACTION', faction: 'emberguard', value: 10 });
          // Start quest tracking in engine
          dispatch({
            type: 'START_QUEST',
            questId: questIds.VILLAGE_INVESTIGATION,
            initialStageId: 'investigation',
          });
          setQuestPhase('investigation');
        } else if (choiceId === 'negotiate-payment') {
          dispatch({ type: 'ADJUST_SKILL', skill: 'charm', value: 5 });
          dispatch({ type: 'SET_STORY_FLAG', flag: 'negotiatedPayment', value: true });
          dispatch({
            type: 'START_QUEST',
            questId: questIds.VILLAGE_INVESTIGATION,
            initialStageId: 'investigation',
          });
          setQuestPhase('investigation');
        } else if (choiceId === 'decline-quest') {
          dispatch({ type: 'ADJUST_MORALITY', value: -5 });
          dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' });
          return;
        }
        break;

      case 'investigation': {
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
          dispatch({
            type: 'ADVANCE_QUEST_STAGE',
            questId: questIds.VILLAGE_INVESTIGATION,
            stageId: 'discovery',
          });
          setQuestPhase('discovery');
        }
        break;
      }

      case 'discovery': {
        if (choiceId === 'confront-directly') {
          const result = runSkillCheck('combat', 65);
          if (result.success) {
            dispatch({ type: 'ADJUST_MORALITY', value: 8 });
            dispatch({ type: 'ADJUST_FACTION', faction: 'emberguard', value: 10 });
            dispatch({ type: 'SET_STORY_FLAG', flag: 'villageQuestConfrontSuccess', value: true });
          } else {
            dispatch({ type: 'ADJUST_MORALITY', value: 2 });
            dispatch({ type: 'ADJUST_HP', value: -10 });
            dispatch({ type: 'SET_STORY_FLAG', flag: 'villageQuestConfrontSuccess', value: false });
          }
          dispatch({ type: 'SET_STORY_FLAG', flag: 'confrontedDirectly', value: true });
        } else if (choiceId === 'gather-more-evidence') {
          const result = runSkillCheck('stealth', 55);
          dispatch({ type: 'SET_STORY_FLAG', flag: 'gatheredSecretEvidence', value: true });
          if (result.success) {
            dispatch({ type: 'ADJUST_SKILL', skill: 'stealth', value: 10 });
            dispatch({ type: 'SET_STORY_FLAG', flag: 'villageQuestStealthSuccess', value: true });
          } else {
            dispatch({ type: 'ADJUST_SKILL', skill: 'stealth', value: 5 });
            dispatch({ type: 'SET_STORY_FLAG', flag: 'villageQuestStealthSuccess', value: false });
          }
        } else if (choiceId === 'negotiate-peaceful') {
          const result = runSkillCheck('charm', 65);
          if (result.success) {
            dispatch({ type: 'ADJUST_SKILL', skill: 'charm', value: 10 });
            dispatch({ type: 'ADJUST_MORALITY', value: 20 });
            dispatch({ type: 'SET_STORY_FLAG', flag: 'negotiatedPeacefully', value: true });
            dispatch({ type: 'SET_STORY_FLAG', flag: 'villageQuestNegotiationSuccess', value: true });
          } else {
            dispatch({ type: 'ADJUST_SKILL', skill: 'charm', value: 5 });
            dispatch({ type: 'ADJUST_MORALITY', value: 8 });
            dispatch({ type: 'SET_STORY_FLAG', flag: 'negotiatedPeacefully', value: true });
            dispatch({ type: 'SET_STORY_FLAG', flag: 'villageQuestNegotiationSuccess', value: false });
          }
        }
        dispatch({ type: 'SET_STORY_FLAG', flag: 'discoveredConspiracy', value: true });
        dispatch({
          type: 'ADVANCE_QUEST_STAGE',
          questId: questIds.VILLAGE_INVESTIGATION,
          stageId: 'choice',
        });
        setQuestPhase('choice');
        break;
      }

      case 'choice': {
        if (choiceId === 'expose-corruption') {
          const result = runSkillCheck('insight', 70);
          if (result.success) {
            dispatch({ type: 'ADJUST_FACTION', faction: 'emberguard', value: 25 });
            dispatch({ type: 'ADJUST_MORALITY', value: 20 });
            dispatch({ type: 'SET_STORY_FLAG', flag: 'villageQuestExposeSuccess', value: true });
          } else {
            dispatch({ type: 'ADJUST_FACTION', faction: 'emberguard', value: 15 });
            dispatch({ type: 'ADJUST_MORALITY', value: 10 });
            dispatch({ type: 'SET_STORY_FLAG', flag: 'villageQuestExposeSuccess', value: false });
          }
          dispatch({ type: 'SET_STORY_FLAG', flag: 'exposedCorruption', value: true });
        } else if (choiceId === 'offer-redemption') {
          const result = runSkillCheck('charm', 60);
          if (result.success) {
            dispatch({ type: 'ADJUST_MORALITY', value: 18 });
            dispatch({ type: 'SET_STORY_FLAG', flag: 'villageQuestRedemptionSuccess', value: true });
          } else {
            dispatch({ type: 'ADJUST_MORALITY', value: 10 });
            dispatch({ type: 'SET_STORY_FLAG', flag: 'villageQuestRedemptionSuccess', value: false });
          }
          dispatch({ type: 'SET_STORY_FLAG', flag: 'offeredRedemption', value: true });
        } else if (choiceId === 'demand-compensation') {
          const result = runSkillCheck('charm', 55);
          if (result.success) {
            dispatch({ type: 'ADJUST_MORALITY', value: -8 });
            dispatch({ type: 'ADD_EQUIPMENT', equipment: {
              id: 'village-reward-gold',
              name: 'Village Treasury',
              type: 'accessory',
              stats: { charm: 5 },
              description: 'Gold coins from the village treasury.'
            }});
            dispatch({ type: 'SET_STORY_FLAG', flag: 'villageQuestCompensationSuccess', value: true });
          } else {
            dispatch({ type: 'ADJUST_MORALITY', value: -12 });
            dispatch({ type: 'ADD_EQUIPMENT', equipment: {
              id: 'village-reward-gold',
              name: 'Partial Village Treasury',
              type: 'accessory',
              stats: { charm: 3 },
              description: 'A smaller purse of coins begrudgingly handed over.'
            }});
            dispatch({ type: 'SET_STORY_FLAG', flag: 'villageQuestCompensationSuccess', value: false });
          }
        }
        setQuestPhase('resolution');
        break;
      }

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
          dispatch({
            type: 'COMPLETE_QUEST',
            questId: questIds.VILLAGE_INVESTIGATION,
          });
        }
        break;
    }
  };

  const getSceneContent = () => {
    const hasKael = state.activeCompanions.includes('kael');
    const evidenceCount = Object.values(evidenceGathered).filter(Boolean).length;
    const exposeSuccess = state.storyFlags.villageQuestExposeSuccess === true;
    const redemptionSuccess = state.storyFlags.villageQuestRedemptionSuccess === true;
    const compensationSuccess = state.storyFlags.villageQuestCompensationSuccess === true;
    const helpedGuards = state.storyFlags.guardHelpOffered === true;
    const heardBanditRumors =
      state.storyFlags.heardBanditRumors === true ||
      state.storyFlags.guardAskedAboutDangers === true;
    
    switch (questPhase) {
      case 'briefing': {
        const intro = `"I'm glad you came. We have a situation that requires someone with your... unique abilities. Merchant caravans have been reporting strange incidents on the northern road—not just bandits, but signs of magical corruption. The attacks follow no pattern, and witnesses speak of figures that seem to shimmer like mirages. This is beyond normal banditry."`;

        let extra = '';

        if (helpedGuards) {
          extra += `\n\n"You meant it when you offered to help defend Thornwall," Aldara adds with a faint, tired smile. "I'm calling in that promise now."`;
        }

        if (heardBanditRumors) {
          extra += `\n\nWhat you learned at the guard post about bandit activity and strange sightings now aligns with her report, forming a clearer picture of the threat along the northern road.`;
        }

        return {
          speaker: 'Captain Aldara',
          background: 'Village Guard Captain',
          text: `${intro}${extra}`,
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
      }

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
              type: 'combat' as const,
              description: ChoiceEngine.getChoiceDescription('combat', state)
            },
            {
              id: 'gather-more-evidence',
              text: 'Gather irrefutable proof first.',
              type: 'stealth' as const,
              description: ChoiceEngine.getChoiceDescription('stealth', state)
            },
            {
              id: 'negotiate-peaceful',
              text: 'Attempt to resolve this peacefully.',
              type: 'charm' as const,
              description: ChoiceEngine.getChoiceDescription('charm', state)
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
              type: 'insight' as const,
              description: ChoiceEngine.getChoiceDescription('insight', state)
            },
            {
              id: 'offer-redemption',
              text: 'Offer the conspirators a chance to make amends.',
              type: 'charm' as const,
              description: ChoiceEngine.getChoiceDescription('charm', state)
            },
            {
              id: 'demand-compensation',
              text: 'Demand payment from the guilty parties.',
              type: 'charm' as const,
              description: ChoiceEngine.getChoiceDescription('charm', state)
            }
          ]
        };

      case 'resolution': {
        const hasKael = state.activeCompanions.includes('kael');
        const baseText = state.storyFlags.exposedCorruption 
          ? (exposeSuccess
            ? `"Justice has been served cleanly, and the village is safer for your actions. The Emberguard has taken note of your keen eye and steady resolve. Your next path awaits—perhaps it's time to investigate the source of these shard corruptions."`
            : `"The corruption has been dragged into the light, though not without turmoil. Some whisper about how harshly events unfolded, but the village is safer for your efforts. The Emberguard will remember that you acted when others hesitated."`)
          : state.storyFlags.offeredRedemption 
          ? (redemptionSuccess
            ? `"Your mercy has given these people a genuine chance to make amends. The village is healing, and your reputation for wisdom precedes you. The path ahead offers new challenges."`
            : `"You offered redemption, though not all were ready to accept it. Still, your attempt to temper justice with mercy has not gone unnoticed. The valley will test that compassion again."`)
          : (compensationSuccess
            ? `"The matter is resolved, and the coffers are heavier for it. Some may question your priorities, but no one can deny that you secured tangible aid for the village's recovery."`
            : `"The matter is resolved, though some question your methods. Still, the village is secure, and that's what matters. Your investigation has opened new paths for exploration."`);

        const kaelLine = hasKael
          ? `\n\nKael clasps your forearm as the council disperses. "You handled that better than some captains I served under," he says quietly. "If this is just the beginning, I'm glad I'm not facing it alone."`
          : '';

        return {
          speaker: 'Captain Aldara',
          background: 'Grateful Village Guard',
          text: `${baseText}${kaelLine}`,
          choices: [
            {
              id: 'prepare-departure',
              text: 'Prepare to leave Thornwall Village and explore the wider world.',
              type: 'default' as const
            }
          ]
        };
      }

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
    <div className="game-screen atmospheric-background floating-particles">
      
      {/* Quest Background */}
      <div className="game-background">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-55 parallax-layer-1 pixel-perfect"
          style={{ backgroundImage: `url(${sceneVillageQuest})` }}
        />
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 parallax-layer-2"
          style={{
            backgroundImage: `url(${sceneVillageQuest})`,
            filter: 'blur(2px) contrast(1.2) saturate(1.1)'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-secondary/20 via-background/25 to-background/90" />
      </div>
      
      {/* Cinematic framing */}
      <div className="game-vignette" />
      <div className="game-letterbox" />

      {/* Quest Progress Indicator */}
      <div className="fixed top-20 left-4 z-30">
        <Card className="bg-card/90 backdrop-blur-sm border-primary/20 p-4 min-w-[200px]">
          <h3 className="heading-ui mb-3">Village Investigation</h3>
          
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
      <div className="game-content pt-20 sm:pt-24 pb-4 px-3 sm:px-6">
        <div className="fantasy-border">
          <Card className="card-scene max-w-4xl mx-auto border-secondary/30">
            <div className="p-8 space-y-6">
              <div className="text-center space-y-4">
                <h1 className="heading-scene cinematic-text text-secondary">
                  Village Investigation
                </h1>
                <div className="w-40 h-1 bg-gradient-to-r from-secondary via-primary to-secondary mx-auto rounded-full" />
                <p className="text-sm font-fantasy text-secondary/80 italic">
                  "Uncover the truth behind the attacks"
                </p>
              </div>

              {questPhase === 'investigation' && !state.storyFlags['seenInvestigationTutorial'] && (
                <div className="bg-secondary/10 rounded-lg p-4 border border-secondary/20">
                  <h3 className="heading-ui text-secondary mb-2">Tutorial: Investigation Skills</h3>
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
      <DialogueSystem
        speaker={sceneContent.speaker}
        text={sceneContent.text}
        choices={sceneContent.choices.length > 0 ? sceneContent.choices : [
          {
            id: '__fallback_thornwall',
            text: 'Return to Thornwall Charter Station.',
            type: 'default' as const,
          },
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
          if (choiceId === '__fallback_thornwall') {
            dispatch({ type: 'UNLOCK_SCENE', scene: 'thornwall-village' });
            dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' });
            return;
          }

          handleChoice(choiceId);
        }}
      />
    </div>
  );
}