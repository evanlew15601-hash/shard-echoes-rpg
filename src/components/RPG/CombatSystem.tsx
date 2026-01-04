import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useGame } from './GameProvider';
import { ChoiceEngine } from './ChoiceEngine';
import { Sword, Shield, Zap, Heart, Eye, Skull } from 'lucide-react';

interface CombatAction {
  id: string;
  name: string;
  type: 'attack' | 'defend' | 'shard' | 'special';
  damage?: number;
  accuracy: number;
  cost?: number; // Stamina/Mana cost
  cooldown?: number;
  description: string;
  requirements?: {
    type: 'background' | 'equipment' | 'shard';
    value: string;
  };
  companion?: 'kael' | 'lyra' | 'thorn';
}

interface Enemy {
  id: string;
  name: string;
  maxHp: number;
  currentHp: number;
  attack: number;
  defense: number;
  speed: number;
  actions: CombatAction[];
  weaknesses?: string[];
  resistances?: string[];
  portrait?: string;
}

interface CombatSystemProps {
  enemies: Enemy[];
  onCombatEnd: (result: 'victory' | 'defeat' | 'escape') => void;
  environment?: 'forest' | 'ruins' | 'cave' | 'citadel';
}

const playerActions: CombatAction[] = [
  {
    id: 'basic-attack',
    name: 'Strike',
    type: 'attack',
    damage: 18,
    accuracy: 90,
    description: 'A basic weapon attack.'
  },
  {
    id: 'defend',
    name: 'Guard',
    type: 'defend',
    accuracy: 100,
    description: 'Reduce incoming damage and gain stamina.'
  },
  {
    id: 'shard-blast',
    name: 'Shard Blast',
    type: 'shard',
    damage: 25,
    accuracy: 70,
    cost: 20,
    cooldown: 2,
    description: 'Channel shard energy into a devastating attack.',
    requirements: {
      type: 'shard',
      value: 'hasShardFragment'
    }
  },
  {
    id: 'precise-strike',
    name: 'Precise Strike',
    type: 'attack',
    damage: 20,
    accuracy: 95,
    description: 'A careful, aimed attack with high accuracy. Favored by outlanders who have learned to survive on the blade\'s edge.',
    requirements: {
      type: 'background',
      value: 'Outlander'
    }
  },
  {
    id: 'kael-shield-bash',
    name: 'Kael: Shield Bash',
    type: 'special',
    damage: 22,
    accuracy: 85,
    cooldown: 2,
    description: 'Kael surges forward with a brutal shield bash that staggers the foe.',
    companion: 'kael'
  },
  {
    id: 'lyra-pin-down',
    name: 'Lyra: Pinning Shot',
    type: 'special',
    damage: 18,
    accuracy: 95,
    cooldown: 1,
    description: 'Lyra looses a precise arrow that pins the enemy in place.',
    companion: 'lyra'
  },
  {
    id: 'thorn-verdant-ward',
    name: 'Thorn: Verdant Ward',
    type: 'special',
    accuracy: 100,
    cooldown: 3,
    description:
      'Thorn calls up a verdant ward of living growth to mend your wounds and restore stamina.',
    companion: 'thorn'
  }
];

export function CombatSystem({ enemies, onCombatEnd, environment = 'forest' }: CombatSystemProps) {
  const { state, dispatch } = useGame();
  const [combatEnemies, setCombatEnemies] = useState<Enemy[]>(enemies);
  const [currentTurn, setCurrentTurn] = useState<'player' | 'enemy'>('player');
  const [playerStamina, setPlayerStamina] = useState(100);
  const [turnQueue, setTurnQueue] = useState<string[]>([]);
  const [selectedAction, setSelectedAction] = useState<CombatAction | null>(null);
  const [combatLog, setCombatLog] = useState<string[]>(['Combat begins!']);
  const [actionCooldowns, setActionCooldowns] = useState<Record<string, number>>({});

  // Derived combat stats based on skills and companions
  const combatSkill = ChoiceEngine.getSkillBonus('combat', state);
  const arcanaSkill = ChoiceEngine.getSkillBonus('arcana', state);
  const hasKael = state.activeCompanions.includes('kael');
  const hasLyra = state.activeCompanions.includes('lyra');
  const hasThorn = state.activeCompanions.includes('thorn');

  // Initialize turn order based on speed
  useEffect(() => {
    const turnOrder = ['player', ...combatEnemies.map(e => e.id)];
    setTurnQueue(turnOrder);
  }, [combatEnemies]);

  // Mark that the player has seen the combat tutorial at least once
  useEffect(() => {
    if (!state.storyFlags['seenCombatTutorial']) {
      dispatch({
        type: 'SET_STORY_FLAG',
        flag: 'seenCombatTutorial',
        value: true
      });
    }
  }, [state.storyFlags, dispatch]);

  // Check if combat is over
  useEffect(() => {
    const aliveEnemies = combatEnemies.filter(e => e.currentHp > 0);
    if (aliveEnemies.length === 0) {
      addToCombatLog('Victory! All enemies defeated.');
      setTimeout(() => onCombatEnd('victory'), 2000);
    } else if (state.hp <= 0) {
      addToCombatLog('Defeat! You have fallen in battle.');
      setTimeout(() => onCombatEnd('defeat'), 2000);
    }
  }, [combatEnemies, state.hp, onCombatEnd]);

  const addToCombatLog = (message: string) => {
    setCombatLog(prev => [...prev.slice(-4), message]);
  };

  const getAvailableActions = () => {
    return playerActions.filter(action => {
      // Companion-specific actions only appear if that companion is active
      if (action.companion) {
        if (action.companion === 'kael' && !hasKael) return false;
        if (action.companion === 'lyra' && !hasLyra) return false;
        if (action.companion === 'thorn' && !hasThorn) return false;
      }

      // Check requirements
      if (action.requirements) {
        const { type, value } = action.requirements;
        if (type === 'background' && state.background !== value) return false;
        if (type === 'shard' && !state.storyFlags[value]) return false;
      }
      
      // Check cooldowns
      if (actionCooldowns[action.id] > 0) return false;
      
      // Check stamina/mana cost
      if (action.cost && playerStamina < action.cost) return false;
      
      return true;
    });
  };

  const executePlayerAction = (action: CombatAction) => {
    if (currentTurn !== 'player') return;
    
    const target = combatEnemies.find(e => e.currentHp > 0);
    if (!target && action.type === 'attack') return;

    let damage = 0;
    let message = '';

    switch (action.type) {
      case 'attack': {
        const accuracyBonus = hasLyra ? 5 : 0;
        const effectiveAccuracy = Math.min(99, action.accuracy + accuracyBonus);
        const actorName =
          action.companion === 'kael'
            ? 'Kael'
            : action.companion === 'lyra'
            ? 'Lyra'
            : action.companion === 'thorn'
            ? 'Thorn'
            : 'You';

        if (Math.random() * 100 <= effectiveAccuracy) {
          const base = action.damage || 0;
          const skillBonus = Math.floor(combatSkill / 5); // +0 to +20
          const companionBonus = hasKael ? 3 : 0;
          damage = base + skillBonus + companionBonus + Math.floor(Math.random() * 4);
          setCombatEnemies(prev => prev.map(enemy => 
            enemy.id === target!.id 
              ? { ...enemy, currentHp: Math.max(0, enemy.currentHp - damage) }
              : enemy
          ));
          message = `${actorName} hits ${target!.name} for ${damage} damage!`;
        } else {
          message = `${actorName}'s attack on ${target!.name} misses!`;
        }
        break;
      }
        
      case 'defend': {
        const staminaGain = hasThorn ? 30 : 25;
        setPlayerStamina(prev => Math.min(100, prev + staminaGain));
        if (hasThorn) {
          dispatch({ type: 'ADJUST_HP', value: 5 });
          message = 'You center yourself and let Thorn steady your breathing, recovering stamina and a little strength.';
        } else {
          message = 'You raise your guard and recover stamina.';
        }
        break;
      }
        
      case 'shard': {
        const effectiveAccuracy = Math.min(98, action.accuracy + Math.floor(arcanaSkill / 10));
        if (Math.random() * 100 <= effectiveAccuracy) {
          const base = action.damage || 0;
          const skillBonus = Math.floor(arcanaSkill / 4); // +0 to +25
          damage = base + skillBonus + Math.floor(Math.random() * 8);
          setCombatEnemies(prev => prev.map(enemy => 
            enemy.id === target!.id 
              ? { ...enemy, currentHp: Math.max(0, enemy.currentHp - damage) }
              : enemy
          ));
          message = `Shard energy erupts! ${target!.name} takes ${damage} damage!`;
        } else {
          message = 'The shard energy fizzles out harmlessly.';
        }
        if (action.cost) setPlayerStamina(prev => prev - action.cost);
        break;
      }

      case 'special': {
        const actorName =
          action.companion === 'kael'
            ? 'Kael'
            : action.companion === 'lyra'
            ? 'Lyra'
            : action.companion === 'thorn'
            ? 'Thorn'
            : 'You';

        if (action.id === 'thorn-verdant-ward') {
          const healBase = 15;
          const loyaltyBonus = Math.floor(state.companionThornLoyalty / 20);
          const healAmount = healBase + loyaltyBonus;
          dispatch({ type: 'ADJUST_HP', value: healAmount });
          setPlayerStamina(prev => Math.min(100, prev + 20));
          message = `${actorName} calls up a verdant ward, restoring ${healAmount} health and bolstering your stamina.`;
          break;
        }

        const effectiveAccuracy = Math.min(99, action.accuracy);
        if (!target) {
          message = `${actorName} looks for an enemy, but the battle is already over.`;
          break;
        }

        if (Math.random() * 100 <= effectiveAccuracy) {
          const base = action.damage || 0;
          let loyaltyBonus = 0;
          if (action.companion === 'kael') {
            loyaltyBonus = Math.floor(state.companionKaelLoyalty / 20);
          } else if (action.companion === 'lyra') {
            loyaltyBonus = Math.floor(state.companionLyraLoyalty / 20);
          }
          const skillBonus = Math.floor(combatSkill / 6);
          damage = base + loyaltyBonus + skillBonus + Math.floor(Math.random() * 5);

          setCombatEnemies(prev =>
            prev.map(enemy =>
              enemy.id === target.id
                ? { ...enemy, currentHp: Math.max(0, enemy.currentHp - damage) }
                : enemy
            )
          );
          message = `${actorName} unleashes a signature maneuver on ${target.name}, dealing ${damage} damage!`;
        } else {
          message = `${actorName}'s special maneuver fails to connect with ${target.name}.`;
        }
        break;
      }
    }

    addToCombatLog(message);
    
    // Apply cooldown
    if (action.cooldown) {
      setActionCooldowns(prev => ({ ...prev, [action.id]: action.cooldown! }));
    }

    // Switch to enemy turn
    setCurrentTurn('enemy');
    setSelectedAction(null);
    
    // Process enemy turn after delay
    setTimeout(processEnemyTurn, 1500);
  };

  const processEnemyTurn = () => {
    const aliveEnemies = combatEnemies.filter(e => e.currentHp > 0);
    if (aliveEnemies.length === 0) return;

    aliveEnemies.forEach((enemy, index) => {
      setTimeout(() => {
        const enemyAction = enemy.actions[Math.floor(Math.random() * enemy.actions.length)];
        let damage = 0;
        let message = '';

        if (enemyAction.type === 'attack') {
          if (Math.random() * 100 <= enemyAction.accuracy) {
            const base = enemyAction.damage || enemy.attack;
            const variance = Math.floor(Math.random() * 3);
            let rawDamage = Math.max(1, Math.floor(base * 0.7) + variance);

            // Mitigate damage based on your combat skill and active companions
            const defenseFromSkill = Math.floor(combatSkill / 15); // up to ~6 at high skill
            const companionMitigation = (hasKael ? 2 : 0) + (hasThorn ? 1 : 0);
            let finalDamage = rawDamage - defenseFromSkill - companionMitigation;
            finalDamage = Math.max(1, finalDamage);

            dispatch({ type: 'ADJUST_HP', value: -finalDamage });
            message = `${enemy.name} attacks you for ${finalDamage} damage!`;
          } else {
            message = `${enemy.name}'s attack misses!`;
          }
        }

        addToCombatLog(message);
        
        // Return to player turn after last enemy
        if (index === aliveEnemies.length - 1) {
          setTimeout(() => {
            setCurrentTurn('player');
            // Reduce cooldowns
            setActionCooldowns(prev => {
              const updated = { ...prev };
              Object.keys(updated).forEach(key => {
                updated[key] = Math.max(0, updated[key] - 1);
              });
              return updated;
            });
          }, 1000);
        }
      }, index * 800);
    });
  };

  const attemptEscape = () => {
    if (Math.random() < 0.7) {
      addToCombatLog('You successfully escape from combat!');
      setTimeout(() => onCombatEnd('escape'), 1500);
    } else {
      addToCombatLog('Escape failed! The enemies block your path.');
      setCurrentTurn('enemy');
      setTimeout(processEnemyTurn, 1000);
    }
  };

  const getEnvironmentClass = () => {
    switch (environment) {
      case 'forest': return 'from-green-900/30 to-green-950/50';
      case 'ruins': return 'from-stone-800/30 to-stone-900/50';
      case 'cave': return 'from-slate-800/30 to-slate-900/50';
      case 'citadel': return 'from-blue-900/30 to-blue-950/50';
      default: return 'from-background/30 to-background/50';
    }
  };

  return (
    <div className="game-screen atmospheric-background">
      
      {/* Combat Background Effects */}
      <div className="game-background">
        <div className={`absolute inset-0 bg-gradient-to-b ${getEnvironmentClass()}`} />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/10 to-background/80" />
      </div>
      <div className="game-vignette" />
      <div className="game-letterbox" />
      
      {/* Combat Header */}
      <div className="game-content pt-6 px-4 sm:px-6 lg:px-8">
        <Card className="bg-card/95 backdrop-blur-sm border border-border/80 shadow-deep">
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="heading-scene text-destructive">Combat</h2>
              <Badge variant="destructive">Turn: {currentTurn === 'player' ? 'Your Turn' : 'Enemy Turn'}</Badge>
            </div>

            {/* Lightweight tutorial hint (only shown once) */}
            {!state.storyFlags['seenCombatTutorial'] && (
              <p className="text-xs text-muted-foreground">
                Use <span className="font-semibold">attacks</span> to damage foes,{" "}
                <span className="font-semibold">Guard</span> to recover stamina, and{" "}
                <span className="font-semibold">Shard</span> abilities when you have shard power or fragments. You can always{" "}
                <span className="font-semibold">attempt to escape</span> if the fight turns against you.
              </p>
            )}
            
            {/* Player Status */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Heart className="w-4 h-4 text-destructive" />
                  <span className="text-sm font-medium">Health: {state.hp}/100</span>
                </div>
                <Progress value={state.hp} className="h-2" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium">Stamina: {playerStamina}/100</span>
                </div>
                <Progress value={playerStamina} className="h-2" />
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Enemies Display */}
      <div className="game-content pt-4 pb-32">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto">
          {combatEnemies.map(enemy => (
            <Card
              key={enemy.id}
              className={`bg-card/95 backdrop-blur-sm border ${
                enemy.currentHp > 0 ? 'border-destructive/40' : 'border-muted/40 opacity-60'
              }`}
            >
              <div className="p-4 space-y-3">
                <div className="text-center">
                  <h3 className="font-bold text-lg">{enemy.name}</h3>
                  {enemy.currentHp <= 0 && (
                    <Badge variant="outline" className="mt-1">
                      <Skull className="w-3 h-3 mr-1" />
                      Defeated
                    </Badge>
                  )}
                </div>
                
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Heart className="w-4 h-4 text-destructive" />
                    <span className="text-sm">HP: {enemy.currentHp}/{enemy.maxHp}</span>
                  </div>
                  <Progress value={(enemy.currentHp / enemy.maxHp) * 100} className="h-2" />
                </div>
                
                <div className="text-xs text-muted-foreground space-y-1">
                  <div className="flex justify-between">
                    <span>Attack: {enemy.attack}</span>
                    <span>Defense: {enemy.defense}</span>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Combat Actions */}
      {currentTurn === 'player' && (
        <div className="dialogue-layer">
          <Card className="bg-card/95 backdrop-blur-sm border border-border/80 shadow-deep max-w-4xl mx-auto pointer-events-auto">
            <div className="p-6 space-y-4">
              <h3 className="font-bold text-lg text-center">Choose Your Action</h3>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {getAvailableActions().map(action => {
                  const Icon = action.type === 'attack' ? Sword : 
                             action.type === 'defend' ? Shield :
                             action.type === 'shard' ? Zap : Eye;
                  
                  return (
                    <Button
                      key={action.id}
                      variant="outline"
                      className="h-auto p-4 flex flex-col items-center gap-2 text-center"
                      onClick={() => executePlayerAction(action)}
                      disabled={currentTurn !== 'player'}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{action.name}</span>
                      {action.cost && (
                        <Badge variant="secondary" className="text-xs">
                          Cost: {action.cost}
                        </Badge>
                      )}
                    </Button>
                  );
                })}
                
                <Button
                  variant="outline"
                  className="h-auto p-4 flex flex-col items-center gap-2 border-muted-foreground/30"
                  onClick={attemptEscape}
                >
                  <Eye className="w-5 h-5" />
                  <span className="font-medium">Escape</span>
                  <span className="text-xs text-muted-foreground">70% chance</span>
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Combat Log */}
      <div className="fixed top-4 right-4 w-80 z-30">
        <Card className="bg-card/90 backdrop-blur-sm border-border/30">
          <div className="p-4">
            <h4 className="font-semibold mb-2 text-sm">Combat Log</h4>
            <div className="space-y-1 text-xs max-h-32 overflow-y-auto">
              {combatLog.map((log, index) => (
                <p key={index} className="text-muted-foreground">{log}</p>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}