import React from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useGame } from './GameProvider';
import { ChoiceEngine } from './ChoiceEngine';
import { formatCheck, rollSkillCheck, skillScoreToModifier } from '@/engine/rules/checks';
import { Sword, Shield, Zap, Eye, Skull, Users } from 'lucide-react';
import {
  AFFLICTIONS,
  addAffliction,
  afflictionAccuracyPenalty,
  afflictionDamageMultiplier,
  afflictionDeflectionPenalty,
  tickAfflictions,
  type ActiveAffliction,
  type AfflictionId,
} from '@/engine/rules/afflictions';
import {
  dexterityActionSpeed,
  intellectDurationMultiplier,
  mightDamageMultiplier,
  perceptionAccuracyBonus,
  resolveDeflectionBonus,
  baseAttributes,
} from '@/engine/rules/attributes';

interface CombatAction {
  id: string;
  name: string;
  type: 'attack' | 'defend' | 'shard' | 'special';
  damage?: number;
  accuracy: number;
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

type CombatantSide = 'party' | 'enemy';

type StatusEffect = {
  guardedRounds: number;
  afflictions: ActiveAffliction[];
};

/** Which affliction a given action inflicts when it lands. */
const ACTION_AFFLICTIONS: Record<string, { id: AfflictionId; rounds: number }> = {
  'kael-shield-bash': { id: 'staggered', rounds: 2 },
  'lyra-pin-down': { id: 'hobbled', rounds: 2 },
  'lyra-blinding-shot': { id: 'blinded', rounds: 2 },
  'shard-blast': { id: 'dazed', rounds: 2 },
  'power-attack': { id: 'staggered', rounds: 1 },
};

type Combatant = {
  id: string;
  side: CombatantSide;
  name: string;
  maxHp: number;
  hp: number;
  armorClass: number;
  speed: number;
  actions: CombatAction[];
  status: StatusEffect;
  kind: 'player' | 'companion' | 'enemy';
  companionId?: 'kael' | 'lyra' | 'thorn';
};

const basePlayerActions: CombatAction[] = [
  {
    id: 'basic-attack',
    name: 'Strike',
    type: 'attack',
    damage: 18,
    accuracy: 80,
    description: 'A basic weapon attack.',
  },
  {
    id: 'defend',
    name: 'Guard',
    type: 'defend',
    accuracy: 100,
    description: 'Brace for impact, gaining AC until your next turn.',
  },
  {
    id: 'shard-blast',
    name: 'Shard Blast',
    type: 'shard',
    damage: 24,
    accuracy: 75,
    cooldown: 2,
    description: 'Channel shard energy into a volatile strike.',
    requirements: {
      type: 'shard',
      value: 'hasShardFragment',
    },
  },
  {
    id: 'precise-strike',
    name: 'Precise Strike',
    type: 'attack',
    damage: 20,
    accuracy: 85,
    description: 'A careful attack with improved accuracy.',
    requirements: {
      type: 'background',
      value: 'Outlander',
    },
  },
];

const kaelActions: CombatAction[] = [
  {
    id: 'kael-strike',
    name: 'Kael: Strike',
    type: 'attack',
    damage: 16,
    accuracy: 80,
    description: 'A disciplined Emberguard strike.',
    companion: 'kael',
  },
  {
    id: 'kael-shield-bash',
    name: 'Kael: Shield Bash',
    type: 'special',
    damage: 18,
    accuracy: 75,
    cooldown: 2,
    description: 'A brutal bash that staggers the target (-AC for 1 round).',
    companion: 'kael',
  },
  {
    id: 'kael-guard',
    name: 'Kael: Guard',
    type: 'defend',
    accuracy: 100,
    description: 'Kael covers the line, raising his guard.',
    companion: 'kael',
  },
];

const lyraActions: CombatAction[] = [
  {
    id: 'lyra-shot',
    name: 'Lyra: Shot',
    type: 'attack',
    damage: 14,
    accuracy: 90,
    description: 'A precise shot.',
    companion: 'lyra',
  },
  {
    id: 'lyra-pin-down',
    name: 'Lyra: Pinning Shot',
    type: 'special',
    damage: 12,
    accuracy: 90,
    cooldown: 1,
    description: 'A pinning shot that staggers the target (-AC for 1 round).',
    companion: 'lyra',
  },
  {
    id: 'lyra-guard',
    name: 'Lyra: Take Cover',
    type: 'defend',
    accuracy: 100,
    description: 'Lyra takes cover, gaining AC until her next turn.',
    companion: 'lyra',
  },
];

const thornActions: CombatAction[] = [
  {
    id: 'thorn-strike',
    name: 'Thorn: Staff',
    type: 'attack',
    damage: 12,
    accuracy: 80,
    description: 'A blunt staff strike.',
    companion: 'thorn',
  },
  {
    id: 'thorn-verdant-ward',
    name: 'Thorn: Verdant Ward',
    type: 'special',
    accuracy: 100,
    cooldown: 3,
    description: 'A ward that restores health to the party.',
    companion: 'thorn',
  },
  {
    id: 'thorn-guard',
    name: 'Thorn: Rooted Stance',
    type: 'defend',
    accuracy: 100,
    description: 'Thorn roots in place, gaining AC until next turn.',
    companion: 'thorn',
  },
];

function getEnvironmentClass(environment: CombatSystemProps['environment']) {
  switch (environment) {
    case 'forest':
      return 'from-green-900/18 to-green-950/35';
    case 'ruins':
      return 'from-stone-800/18 to-stone-900/35';
    case 'cave':
      return 'from-slate-800/18 to-slate-900/35';
    case 'citadel':
      return 'from-blue-900/18 to-blue-950/35';
    default:
      return 'from-background/10 to-background/35';
  }
}

function withDefaultStatus(partial?: Partial<StatusEffect>): StatusEffect {
  return {
    guardedRounds: partial?.guardedRounds ?? 0,
    afflictions: partial?.afflictions ?? [],
  };
}

function hasAffliction(c: Combatant, id: AfflictionId): boolean {
  return c.status.afflictions.some((a) => a.id === id);
}

function combatantIsAlive(c: Combatant): boolean {
  return c.hp > 0;
}

function getEffectiveAc(c: Combatant): number {
  const guardBonus = c.status.guardedRounds > 0 ? 2 : 0;
  const afflictionPenalty = afflictionDeflectionPenalty(c.status.afflictions);
  return Math.max(5, c.armorClass + guardBonus - afflictionPenalty);
}

export function CombatSystem({ enemies, onCombatEnd, environment = 'forest' }: CombatSystemProps) {
  const { state, dispatch } = useGame();

  // Mark that the player has seen the combat tutorial at least once
  React.useEffect(() => {
    if (!state.storyFlags['seenCombatTutorial']) {
      dispatch({ type: 'SET_STORY_FLAG', flag: 'seenCombatTutorial', value: true });
    }
  }, [state.storyFlags, dispatch]);

  const combatSkillScore = ChoiceEngine.getSkillBonus('combat', state);
  const arcanaSkillScore = ChoiceEngine.getSkillBonus('arcana', state);

  const hasKael = state.activeCompanions.includes('kael');
  const hasLyra = state.activeCompanions.includes('lyra');
  const hasThorn = state.activeCompanions.includes('thorn');

  const [combatants, setCombatants] = React.useState<Combatant[]>(() => {
    const attributes = state.attributes ?? baseAttributes;
    const playerAc =
      10 +
      Math.max(0, Math.floor(combatSkillScore / 25)) +
      resolveDeflectionBonus(attributes) +
      (state.equipment.armor?.stats.defense ?? 0);

    const party: Combatant[] = [
      {
        id: 'party:player',
        side: 'party',
        kind: 'player',
        name: state.characterName || 'You',
        maxHp: state.maxHp,
        hp: state.hp,
        armorClass: playerAc,
        speed: Math.max(4, Math.round(10 * dexterityActionSpeed(attributes))),
        actions: basePlayerActions,
        status: withDefaultStatus(),
      },
    ];

    if (hasKael) {
      const loyalty = state.companionKaelLoyalty;
      party.push({
        id: 'party:kael',
        side: 'party',
        kind: 'companion',
        companionId: 'kael',
        name: 'Kael',
        maxHp: 70 + Math.floor(loyalty / 4),
        hp: 70 + Math.floor(loyalty / 4),
        armorClass: 13 + Math.floor(loyalty / 25),
        speed: 10,
        actions: kaelActions,
        status: withDefaultStatus(),
      });
    }

    if (hasLyra) {
      const loyalty = state.companionLyraLoyalty;
      party.push({
        id: 'party:lyra',
        side: 'party',
        kind: 'companion',
        companionId: 'lyra',
        name: 'Lyra',
        maxHp: 55 + Math.floor(loyalty / 6),
        hp: 55 + Math.floor(loyalty / 6),
        armorClass: 12 + Math.floor(loyalty / 30),
        speed: 14,
        actions: lyraActions,
        status: withDefaultStatus(),
      });
    }

    if (hasThorn) {
      const loyalty = state.companionThornLoyalty;
      party.push({
        id: 'party:thorn',
        side: 'party',
        kind: 'companion',
        companionId: 'thorn',
        name: 'Thorn',
        maxHp: 60 + Math.floor(loyalty / 5),
        hp: 60 + Math.floor(loyalty / 5),
        armorClass: 12 + Math.floor(loyalty / 35),
        speed: 9,
        actions: thornActions,
        status: withDefaultStatus(),
      });
    }

    const enemyCombatants: Combatant[] = enemies.map((enemy) => ({
      id: `enemy:${enemy.id}`,
      side: 'enemy',
      kind: 'enemy',
      name: enemy.name,
      maxHp: enemy.maxHp,
      hp: enemy.currentHp,
      armorClass: 10 + Math.floor(enemy.defense / 2),
      speed: enemy.speed,
      actions: enemy.actions,
      status: withDefaultStatus(),
    }));

    return [...party, ...enemyCombatants];
  });

  const [turnOrder, setTurnOrder] = React.useState<string[]>([]);
  const [turnIndex, setTurnIndex] = React.useState(0);
  const [round, setRound] = React.useState(1);
  const [selectedTargetId, setSelectedTargetId] = React.useState<string | null>(null);
  const [combatLog, setCombatLog] = React.useState<string[]>(['Combat begins.']);
  const [cooldowns, setCooldowns] = React.useState<Record<string, number>>({});

  const mountedRef = React.useRef(true);
  const pendingTimeoutsRef = React.useRef<number[]>([]);
  const combatEndedRef = React.useRef(false);
  const processingEnemyRef = React.useRef(false);

  React.useEffect(() => {
    return () => {
      mountedRef.current = false;
      pendingTimeoutsRef.current.forEach((id) => window.clearTimeout(id));
      pendingTimeoutsRef.current = [];
    };
  }, []);

  const scheduleTimeout = React.useCallback((fn: () => void, delayMs: number) => {
    const id = window.setTimeout(() => {
      if (!mountedRef.current) return;
      fn();
    }, delayMs);
    pendingTimeoutsRef.current.push(id);
    return id;
  }, []);

  const addToCombatLog = React.useCallback((message: string) => {
    setCombatLog((prev) => [...prev.slice(-6), message]);
  }, []);

  const combatantMap = React.useMemo(() => {
    const map = new Map<string, Combatant>();
    for (const c of combatants) map.set(c.id, c);
    return map;
  }, [combatants]);

  const party = React.useMemo(
    () => combatants.filter((c) => c.side === 'party'),
    [combatants],
  );

  const enemyTeam = React.useMemo(
    () => combatants.filter((c) => c.side === 'enemy'),
    [combatants],
  );

  const activeCombatant = turnOrder.length > 0 ? combatantMap.get(turnOrder[turnIndex]) : undefined;

  const getCooldownKey = (actorId: string, actionId: string) => `${actorId}:${actionId}`;

  

  const initializedRef = React.useRef(false);

  const initCombat = React.useCallback(() => {
    const order = [...combatants]
      .map((c) => {
        const result = rollSkillCheck(c.speed * 5, 55);
        const initiative = result.total;
        return { id: c.id, initiative };
      })
      .sort((a, b) => b.initiative - a.initiative)
      .map((x) => x.id);

    setTurnOrder(order);
    setTurnIndex(0);
    setRound(1);
    setSelectedTargetId(null);
    setCombatLog(['Combat begins.']);
    setCooldowns({});

    const first = order[0];
    const firstCombatant = combatantMap.get(first);
    if (firstCombatant?.side === 'party') {
      const firstEnemy = order.find((id) => {
        const c = combatantMap.get(id);
        return c?.side === 'enemy' && (c?.hp ?? 0) > 0;
      });
      setSelectedTargetId(firstEnemy ?? null);
    }
  }, [combatants, combatantMap]);

  React.useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    initCombat();
  }, [initCombat]);

  const advanceTurn = React.useCallback(() => {
    setTurnIndex((prev) => {
      if (turnOrder.length === 0) return 0;

      let next = prev + 1;
      let nextRound = false;
      if (next >= turnOrder.length) {
        next = 0;
        nextRound = true;
      }

      // Skip dead combatants
      let safety = 0;
      while (safety < turnOrder.length) {
        const id = turnOrder[next];
        const c = combatantMap.get(id);
        if (c && combatantIsAlive(c)) break;
        next = (next + 1) % turnOrder.length;
        safety += 1;
      }

      if (nextRound) {
        setRound((r) => r + 1);
        setCooldowns((prevCooldowns) => {
          const updated: Record<string, number> = {};
          for (const [key, value] of Object.entries(prevCooldowns)) {
            const nextValue = Math.max(0, value - 1);
            if (nextValue > 0) updated[key] = nextValue;
          }
          return updated;
        });
        setCombatants((prevCombatants) =>
          prevCombatants.map((c) => ({
            ...c,
            status: {
              guardedRounds: Math.max(0, c.status.guardedRounds - 1),
              afflictions: tickAfflictions(c.status.afflictions),
            },
          })),
        );
      }

      const upcoming = combatantMap.get(turnOrder[next]);
      if (upcoming?.side === 'party') {
        const firstEnemy = turnOrder.find((id) => {
          const c = combatantMap.get(id);
          return c?.side === 'enemy' && (c?.hp ?? 0) > 0;
        });
        setSelectedTargetId(firstEnemy ?? null);
      } else {
        setSelectedTargetId(null);
      }

      return next;
    });
  }, [combatantMap, turnOrder]);

  const updateCombatant = React.useCallback((id: string, updater: (c: Combatant) => Combatant) => {
    setCombatants((prev) => prev.map((c) => (c.id === id ? updater(c) : c)));
  }, []);

  const applyDamage = React.useCallback(
    (targetId: string, amount: number) => {
      updateCombatant(targetId, (c) => ({ ...c, hp: Math.max(0, c.hp - amount) }));
      if (targetId === 'party:player') {
        dispatch({ type: 'ADJUST_HP', value: -amount });
      }
    },
    [dispatch, updateCombatant],
  );

  const applyHeal = React.useCallback(
    (targetId: string, amount: number) => {
      updateCombatant(targetId, (c) => ({ ...c, hp: Math.min(c.maxHp, c.hp + amount) }));
      if (targetId === 'party:player') {
        dispatch({ type: 'ADJUST_HP', value: amount });
      }
    },
    [dispatch, updateCombatant],
  );

  const weaponAttackBonus = state.equipment.weapon?.stats.attack ?? 0;

  const getActorAttackModifier = React.useCallback(
    (actor: Combatant, action: CombatAction): number => {
      if (action.type === 'shard') {
        return skillScoreToModifier(arcanaSkillScore);
      }

      if (actor.kind === 'player') {
        return (
          skillScoreToModifier(combatSkillScore) +
          weaponAttackBonus +
          perceptionAccuracyBonus(state.attributes ?? baseAttributes)
        );
      }

      if (actor.companionId === 'kael') {
        return 3 + Math.floor(state.companionKaelLoyalty / 25);
      }
      if (actor.companionId === 'lyra') {
        return 3 + Math.floor(state.companionLyraLoyalty / 30);
      }
      if (actor.companionId === 'thorn') {
        return 2 + Math.floor(state.companionThornLoyalty / 35);
      }

      // Enemy
      return 2 + Math.floor(actor.speed / 4);
    },
    [
      arcanaSkillScore,
      combatSkillScore,
      weaponAttackBonus,
      state.attributes,
      state.companionKaelLoyalty,
      state.companionLyraLoyalty,
      state.companionThornLoyalty,
    ],
  );

  const applyAffliction = React.useCallback(
    (actor: Combatant, target: Combatant, id: AfflictionId, rounds: number) => {
      const meta = AFFLICTIONS[id];
      const attributes = state.attributes ?? baseAttributes;

      // Intellect stretches the duration of effects the player inflicts.
      const scaled =
        actor.kind === 'player'
          ? Math.max(1, Math.round(rounds * intellectDurationMultiplier(attributes)))
          : rounds;

      // The player resists with the attribute the affliction tests against.
      if (target.id === 'party:player') {
        const resistScore = attributes[meta.resistedBy] ?? 10;
        const resist = rollSkillCheck(resistScore * 4, 55);
        if (resist.success) {
          addToCombatLog(
            `${target.name} shrugs off ${meta.label} (${meta.resistedBy}). (${formatCheck(resist)})`,
          );
          return;
        }
      }

      updateCombatant(target.id, (c) => ({
        ...c,
        status: {
          ...c.status,
          afflictions: addAffliction(c.status.afflictions, id, scaled),
        },
      }));

      addToCombatLog(`${target.name} is ${meta.label} (${scaled} rounds).`);
    },
    [addToCombatLog, state.attributes, updateCombatant],
  );

  const resolveAttack = React.useCallback(
    (actor: Combatant, action: CombatAction, target: Combatant) => {
      const targetAc = getEffectiveAc(target);
      const accuracyBonus = Math.floor((action.accuracy - 75) / 10);
      const attackMod =
        getActorAttackModifier(actor, action) +
        accuracyBonus -
        afflictionAccuracyPenalty(actor.status.afflictions);

      const check = rollSkillCheck(10 + attackMod * 10, targetAc);
      const hit = check.success;

      if (!hit) {
        addToCombatLog(`${actor.name} misses ${target.name}. (${formatCheck(check)})`);
        return;
      }

      const baseDamage = action.damage ?? 10;
      const variance = Math.floor(Math.random() * 4);
      const mightScale =
        actor.kind === 'player'
          ? mightDamageMultiplier(state.attributes ?? baseAttributes)
          : 1;
      const damage = Math.max(
        1,
        Math.round(
          (baseDamage + Math.floor(attackMod / 2) + variance) *
            mightScale *
            afflictionDamageMultiplier(actor.status.afflictions),
        ),
      );

      applyDamage(target.id, damage);
      addToCombatLog(`${actor.name} hits ${target.name} for ${damage}. (${formatCheck(check)})`);

      const shardEcho =
        action.id === 'shard-blast' && state.storyFlags.woundrootShardEcho === true;

      const inflicted = ACTION_AFFLICTIONS[action.id];
      if (inflicted) {
        applyAffliction(actor, target, inflicted.id, inflicted.rounds);
      }

      if (shardEcho) {
        addToCombatLog('The Woundroot Echo enforces the wardline.');
        applyAffliction(actor, target, 'staggered', 2);
      }
    },
    [
      addToCombatLog,
      applyAffliction,
      applyDamage,
      getActorAttackModifier,
      state.attributes,
      state.storyFlags.woundrootShardEcho,
    ],
  );

  const resolveDefend = React.useCallback(
    (actor: Combatant) => {
      updateCombatant(actor.id, (c) => ({
        ...c,
        status: { ...c.status, guardedRounds: Math.max(c.status.guardedRounds, 1) },
      }));
      addToCombatLog(`${actor.name} takes a guarded stance.`);
    },
    [addToCombatLog, updateCombatant],
  );

  const resolveThornWard = React.useCallback(() => {
    const base = 8;
    const bonus = Math.floor(state.companionThornLoyalty / 20);
    const amount = base + bonus;

    for (const member of party) {
      if (member.hp <= 0) continue;
      applyHeal(member.id, amount);
    }

    addToCombatLog(`Thorn restores the party (+${amount} HP).`);
  }, [addToCombatLog, applyHeal, party, state.companionThornLoyalty]);

  const canUseAction = (actor: Combatant, action: CombatAction): boolean => {
    const cd = cooldowns[getCooldownKey(actor.id, action.id)] ?? 0;
    if (cd > 0) return false;

    if (action.requirements) {
      const { type, value } = action.requirements;
      if (type === 'background' && state.background !== value) return false;
      if (type === 'shard' && state.storyFlags[value] !== true) return false;
    }

    return true;
  };

  const endCombat = React.useCallback(
    (result: 'victory' | 'defeat' | 'escape') => {
      if (combatEndedRef.current) return;
      combatEndedRef.current = true;
      scheduleTimeout(() => onCombatEnd(result), 700);
    },
    [onCombatEnd, scheduleTimeout],
  );

  React.useEffect(() => {
    if (combatEndedRef.current) return;

    const anyEnemyAlive = enemyTeam.some((e) => e.hp > 0);
    if (!anyEnemyAlive) {
      addToCombatLog('Victory.');
      endCombat('victory');
      return;
    }

    const player = combatantMap.get('party:player');
    if (player && player.hp <= 0) {
      addToCombatLog('Defeat.');
      endCombat('defeat');
    }
  }, [addToCombatLog, combatantMap, enemyTeam, endCombat]);

  const handlePartyAction = (actionId: string) => {
    if (!activeCombatant || activeCombatant.side !== 'party') return;
    if (combatEndedRef.current) return;

    const action = activeCombatant.actions.find((a) => a.id === actionId);
    if (!action) return;
    if (!canUseAction(activeCombatant, action)) return;

    if ((action.type === 'attack' || action.type === 'shard' || action.type === 'special') && !selectedTargetId) {
      if (action.id !== 'thorn-verdant-ward') {
        return;
      }
    }

    if (action.type === 'defend') {
      resolveDefend(activeCombatant);
    } else if (action.type === 'special' && action.id === 'thorn-verdant-ward') {
      resolveThornWard();
    } else {
      const target = selectedTargetId ? combatantMap.get(selectedTargetId) : undefined;
      if (!target) return;
      resolveAttack(activeCombatant, action, target);
    }

    if (action.cooldown) {
      setCooldowns((prev) => ({
        ...prev,
        [getCooldownKey(activeCombatant.id, action.id)]: action.cooldown!,
      }));
    }

    advanceTurn();
  };

  const attemptEscape = () => {
    if (!activeCombatant || activeCombatant.id !== 'party:player') return;
    if (combatEndedRef.current) return;

    const check = rollSkillCheck(combatSkillScore, 60);
    const success = check.success;

    addToCombatLog(success ? `Escape succeeded. (${formatCheck(check)})` : `Escape failed. (${formatCheck(check)})`);
    if (success) {
      endCombat('escape');
      return;
    }

    advanceTurn();
  };

  const runEnemyTurn = React.useCallback(() => {
    if (!activeCombatant || activeCombatant.side !== 'enemy') return;
    if (combatEndedRef.current) return;
    if (processingEnemyRef.current) return;

    processingEnemyRef.current = true;

    scheduleTimeout(() => {
      processingEnemyRef.current = false;
      if (!activeCombatant || activeCombatant.side !== 'enemy') return;
      if (combatEndedRef.current) return;

      const aliveTargets = party.filter((p) => p.hp > 0);
      const target = aliveTargets[Math.floor(Math.random() * aliveTargets.length)];
      const action = activeCombatant.actions[Math.floor(Math.random() * activeCombatant.actions.length)];

      if (!target) {
        advanceTurn();
        return;
      }

      if (action.type === 'defend') {
        resolveDefend(activeCombatant);
      } else {
        resolveAttack(activeCombatant, action, target);
      }

      advanceTurn();
    }, 600);
  }, [activeCombatant, advanceTurn, party, resolveAttack, resolveDefend, scheduleTimeout]);

  React.useEffect(() => {
    if (activeCombatant?.side === 'enemy') {
      runEnemyTurn();
    }
  }, [activeCombatant?.id, activeCombatant?.side, runEnemyTurn]);

  const renderTurnBadge = (id: string) => {
    const c = combatantMap.get(id);
    if (!c) return null;

    const isActive = id === activeCombatant?.id;
    const muted = c.hp <= 0;

    return (
      <div
        key={id}
        className={`px-2 py-1 rounded-md border text-[11px] flex items-center gap-2 ${
          isActive
            ? 'border-primary/60 bg-primary/10 text-foreground'
            : 'border-border/50 bg-card/40 text-muted-foreground'
        } ${muted ? 'opacity-40' : ''}`}
      >
        <span className="truncate max-w-[8rem]">{c.name}</span>
        <span className="text-muted-foreground">{c.side === 'party' ? 'P' : 'E'}</span>
      </div>
    );
  };

  const meetsRequirements = (action: CombatAction): boolean => {
    if (!action.requirements) return true;
    const { type, value } = action.requirements;
    if (type === 'background') return state.background === value;
    if (type === 'shard') return state.storyFlags[value] === true;
    if (type === 'equipment') {
      return state.equipment[value as keyof typeof state.equipment] !== null;
    }
    return true;
  };

  // Locked actions (e.g. Shard Blast before hasShardFragment) are hidden entirely.
  const availableActions = activeCombatant?.side === 'party'
    ? activeCombatant.actions.filter(meetsRequirements)
    : [];

  return (
    <div className="game-screen">
      <div className="game-background">
        <div className={`absolute inset-0 bg-gradient-to-b ${getEnvironmentClass(environment)}`} />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/10 to-background/85" />
      </div>
      <div className="game-vignette" />
      <div className="game-letterbox" />

      <div className="game-content pt-6 pb-24 space-y-4">
        <Card className="bg-card/92 border border-border/60 shadow-deep">
          <div className="p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-semibold tracking-wide">Combat</h2>
                <p className="text-xs text-muted-foreground">Turn-based party encounter</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">Round {round}</Badge>
                <Badge variant="secondary" className="text-xs">
                  {activeCombatant ? `${activeCombatant.name}'s turn` : '...'}
                </Badge>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {turnOrder.map(renderTurnBadge)}
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Party */}
          <Card className="bg-card/92 border border-border/60 shadow-deep lg:col-span-1">
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Party</h3>
                <Badge variant="outline" className="text-[11px]">AC matters</Badge>
              </div>

              <div className="space-y-3">
                {party.map((member) => {
                  const isActive = member.id === activeCombatant?.id;
                  const effectiveAc = getEffectiveAc(member);

                  return (
                    <div
                      key={member.id}
                      className={`rounded-md border p-3 ${
                        isActive ? 'border-primary/60 bg-primary/5' : 'border-border/50 bg-card/40'
                      } ${member.hp <= 0 ? 'opacity-50' : ''}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium truncate">{member.name}</span>
                        <span className="text-xs text-muted-foreground">AC {effectiveAc}</span>
                      </div>
                      <div className="mt-2">
                        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                          <span>HP</span>
                          <span>{member.hp}/{member.maxHp}</span>
                        </div>
                        <Progress value={(member.hp / member.maxHp) * 100} className="h-2 bg-muted" />
                      </div>
                      {(member.status.guardedRounds > 0 ||
                        member.status.afflictions.length > 0) && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {member.status.guardedRounds > 0 && (
                            <Badge variant="secondary" className="text-[10px]">Guarded</Badge>
                          )}
                          {member.status.afflictions.map((a) => (
                            <Badge
                              key={a.id}
                              variant="outline"
                              className="text-[10px] border-destructive/50 text-destructive"
                              title={AFFLICTIONS[a.id].description}
                            >
                              {AFFLICTIONS[a.id].label} {a.rounds}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </Card>

          {/* Enemies */}
          <Card className="bg-card/92 border border-border/60 shadow-deep lg:col-span-2">
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Enemies</h3>
                {activeCombatant?.side === 'party' && (
                  <span className="text-xs text-muted-foreground">Select a target</span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {enemyTeam.map((enemy) => {
                  const selected = enemy.id === selectedTargetId;
                  const isTargetable = activeCombatant?.side === 'party' && enemy.hp > 0;

                  return (
                    <button
                      key={enemy.id}
                      type="button"
                      className={`text-left rounded-md border p-3 transition-colors ${
                        selected ? 'border-primary/60 bg-primary/5' : 'border-border/50 bg-card/40'
                      } ${enemy.hp <= 0 ? 'opacity-50' : ''} ${isTargetable ? 'hover:border-border/80' : 'cursor-default'}`}
                      onClick={() => {
                        if (!isTargetable) return;
                        setSelectedTargetId(enemy.id);
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{enemy.name}</span>
                        <span className="text-xs text-muted-foreground">AC {getEffectiveAc(enemy)}</span>
                      </div>
                      <div className="mt-2">
                        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                          <span>HP</span>
                          <span>{enemy.hp}/{enemy.maxHp}</span>
                        </div>
                        <Progress value={(enemy.hp / enemy.maxHp) * 100} className="h-2 bg-muted" />
                      </div>
                      {enemy.hp <= 0 && (
                        <div className="mt-2">
                          <Badge variant="outline" className="text-[11px]">
                            <Skull className="w-3 h-3 mr-1" />
                            Down
                          </Badge>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Actions */}
      {activeCombatant?.side === 'party' && (
        <div className="dialogue-layer">
          <Card className="bg-card/92 border border-border/60 shadow-deep max-w-5xl mx-auto pointer-events-auto">
            <div className="p-4 sm:p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Actions</h3>
                <div className="flex items-center gap-2">
                  {activeCombatant.id === 'party:player' && (
                    <Button variant="outline" size="sm" onClick={attemptEscape}>
                      <Eye className="w-4 h-4 mr-2" />
                      Escape
                    </Button>
                  )}
                  <Badge variant="outline" className="text-[11px]">
                    {activeCombatant.kind === 'player'
                      ? ChoiceEngine.getChoiceDescription('combat', state)
                      : activeCombatant.companionId === 'kael'
                      ? `Loyalty ${state.companionKaelLoyalty}`
                      : activeCombatant.companionId === 'lyra'
                      ? `Loyalty ${state.companionLyraLoyalty}`
                      : activeCombatant.companionId === 'thorn'
                      ? `Loyalty ${state.companionThornLoyalty}`
                      : ''}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {availableActions.map((action) => {
                  const Icon =
                    action.type === 'attack'
                      ? Sword
                      : action.type === 'defend'
                      ? Shield
                      : action.type === 'shard'
                      ? Zap
                      : Users;

                  const isTargetedAction = action.type === 'attack' || action.type === 'shard' || (action.type === 'special' && action.id !== 'thorn-verdant-ward');
                  const disabled =
                    combatEndedRef.current ||
                    (isTargetedAction && !selectedTargetId) ||
                    !canUseAction(activeCombatant, action);

                  const cd = cooldowns[getCooldownKey(activeCombatant.id, action.id)] ?? 0;
                  const isShard = action.type === 'shard';
                  const hasEcho =
                    isShard && state.storyFlags.woundrootShardEcho === true;

                  return (
                    <Button
                      key={action.id}
                      variant="outline"
                      className={
                        isShard
                          ? 'h-auto p-4 flex flex-col items-center gap-2 text-center border-primary/60 bg-primary/10 text-primary hover:bg-primary/20 shadow-[0_0_18px_hsl(var(--primary)/0.25)]'
                          : 'h-auto p-4 flex flex-col items-center gap-2 text-center'
                      }
                      disabled={disabled}
                      onClick={() => handlePartyAction(action.id)}
                      title={
                        hasEcho
                          ? `${action.description} Woundroot Echo: staggers the target on hit.`
                          : action.description
                      }
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-medium text-sm">{action.name}</span>
                      {hasEcho && (
                        <Badge variant="secondary" className="text-[10px]">
                          Echo
                        </Badge>
                      )}
                      {cd > 0 && (
                        <Badge variant="secondary" className="text-[11px]">
                          CD {cd}
                        </Badge>
                      )}
                    </Button>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-border/40">
                <h4 className="text-xs font-semibold text-muted-foreground mb-2">Log</h4>
                <div className="space-y-1 text-xs max-h-28 overflow-y-auto pr-1">
                  {combatLog.map((line, idx) => (
                    <p key={idx} className="text-muted-foreground">{line}</p>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}