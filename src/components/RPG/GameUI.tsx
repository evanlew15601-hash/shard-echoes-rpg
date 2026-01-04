import React from 'react';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useGame, GameHelpers } from './GameProvider';
import { Heart, Sword, Eye, Users, Map, Settings, Star, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PartyManager } from './PartyManager';
import portrait01 from '@/assets/portrait-01.jpg';
import portrait02 from '@/assets/portrait-02.jpg';
import portrait03 from '@/assets/portrait-03.jpg';
import portrait04 from '@/assets/portrait-04.jpg';
import portrait05 from '@/assets/portrait-05.jpg';
import portrait06 from '@/assets/portrait-06.jpg';
import portrait07 from '@/assets/portrait-07.jpg';
import portrait08 from '@/assets/portrait-08.jpg';
import portrait09 from '@/assets/portrait-09.jpg';
import portrait10 from '@/assets/portrait-10.jpg';
import portrait11 from '@/assets/portrait-11.jpg';
import portrait12 from '@/assets/portrait-12.jpg';
import { useUISettings } from './UISettingsContext';
import { questIds } from '@/game-content/embervale/quests/questIds';
import { getQuestDefinition } from '@/game-content/embervale/quests/quests';

const portraitOptions = [
  portrait01, portrait02, portrait03, portrait04, portrait05, portrait06,
  portrait07, portrait08, portrait09, portrait10, portrait11, portrait12
];

export function GameUI() {
  const { state, dispatch } = useGame();
  const [showPartyManager, setShowPartyManager] = React.useState(false);
  const [showSettings, setShowSettings] = React.useState(false);
  const { uiScale, setUiScale, effectsMode, setEffectsMode } = useUISettings();

  // Subtle path / faction theming for the HUD
  let hudTheme: 'emberguard' | 'scaledchoir' | 'voidwalker' | null = null;
  if (state.mainQuestPath && state.mainQuestPath !== 'independent') {
    hudTheme = state.mainQuestPath;
  } else {
    const factions = [
      { key: 'emberguard' as const, value: state.factionEmberguard },
      { key: 'scaledchoir' as const, value: state.factionScaledChoir },
      { key: 'voidwalker' as const, value: state.factionVoidwalkers }
    ];
    const dominant = factions.reduce((best, current) =>
      current.value > best.value ? current : best,
      factions[0]
    );
    hudTheme = dominant.value > 20 ? dominant.key : null;
  }
  const hudThemeClass =
    hudTheme === 'emberguard'
      ? 'hud-theme-emberguard'
      : hudTheme === 'scaledchoir'
      ? 'hud-theme-scaledchoir'
      : hudTheme === 'voidwalker'
      ? 'hud-theme-voidwalker'
      : '';

  const worldMapUnlocked =
    state.storyFlags.worldMapUnlocked === true ||
    state.storyFlags['tutorial-completed'] === true;

  // Quest tracking for tutorial/early-game content
  const woundrootEngineCompleted = state.quests.completed.includes(
    questIds.WOUNDROOT_FORTRESS,
  );
  const woundrootEngineActive = state.quests.active.some(
    (q) => q.questId === questIds.WOUNDROOT_FORTRESS,
  );

  const woundrootCompleted =
    state.storyFlags.woundrootQuestComplete === true ||
    state.completedScenes.includes('the-woundroot') ||
    woundrootEngineCompleted;
  const woundrootKnown =
    state.unlockedScenes.includes('the-woundroot') ||
    woundrootEngineActive ||
    woundrootEngineCompleted;

  const villageQuestEngineCompleted = state.quests.completed.includes(
    questIds.VILLAGE_INVESTIGATION,
  );
  const villageQuestEngineActive = state.quests.active.some(
    (q) => q.questId === questIds.VILLAGE_INVESTIGATION,
  );
  const villageQuestEngineProgress = state.quests.active.find(
    (q) => q.questId === questIds.VILLAGE_INVESTIGATION,
  );

  const villageQuestCompleted =
    state.storyFlags.villageQuestComplete === true ||
    state.completedScenes.includes('village-quest') ||
    villageQuestEngineCompleted;

  const villageQuestKnown =
    state.unlockedScenes.includes('village-quest') ||
    villageQuestEngineActive ||
    villageQuestEngineCompleted;

  const villageQuestDef = getQuestDefinition(questIds.VILLAGE_INVESTIGATION);
  const villageQuestStage =
    villageQuestDef &&
    villageQuestEngineProgress &&
    villageQuestDef.stages.find(
      (stage) => stage.id === villageQuestEngineProgress.currentStageId,
    );

  const woundrootQuestDef = getQuestDefinition(questIds.WOUNDROOT_FORTRESS);
  const hermitQuestDef = getQuestDefinition(questIds.HERMIT_WISDOM);
  const emberforgeQuestDef = getQuestDefinition(questIds.EMBERFORGE_RUINS);
  const trainingQuestDef = getQuestDefinition(questIds.TRAINING_GROUNDS);

  const hermitEngineCompleted = state.quests.completed.includes(
    questIds.HERMIT_WISDOM,
  );
  const hermitEngineActive = state.quests.active.some(
    (q) => q.questId === questIds.HERMIT_WISDOM,
  );

  const hermitQuestStarted =
    state.storyFlags.hermitQuestStarted === true ||
    state.unlockedScenes.includes('hermit-cave') ||
    hermitEngineActive ||
    hermitEngineCompleted;
  const hermitQuestCompleted =
    state.storyFlags.hermitQuestComplete === true || hermitEngineCompleted;

  const emberforgeEngineCompleted = state.quests.completed.includes(
    questIds.EMBERFORGE_RUINS,
  );
  const emberforgeEngineActive = state.quests.active.some(
    (q) => q.questId === questIds.EMBERFORGE_RUINS,
  );

  const emberforgeQuestStarted =
    state.storyFlags.emberforgeQuestStarted === true ||
    state.unlockedScenes.includes('emberforge-ruins') ||
    emberforgeEngineActive ||
    emberforgeEngineCompleted;
  const emberforgeQuestCompleted =
    state.storyFlags.emberforgeQuestComplete === true ||
    state.completedScenes.includes('emberforge-ruins') ||
    emberforgeEngineCompleted;

  const trainingEngineCompleted = state.quests.completed.includes(
    questIds.TRAINING_GROUNDS,
  );
  const trainingEngineActive = state.quests.active.some(
    (q) => q.questId === questIds.TRAINING_GROUNDS,
  );

  const trainingQuestStarted =
    state.storyFlags.trainingQuestStarted === true ||
    state.unlockedScenes.includes('skill-training') ||
    trainingEngineActive ||
    trainingEngineCompleted;
  const trainingQuestCompleted =
    state.storyFlags.trainingQuestComplete === true || trainingEngineCompleted;

  // Visual feedback for key stat changes
  const [hpPulse, setHpPulse] = React.useState(false);
  const hpRef = React.useRef(state.hp);
  React.useEffect(() => {
    if (state.hp !== hpRef.current) {
      setHpPulse(true);
      hpRef.current = state.hp;
      const timeout = setTimeout(() => setHpPulse(false), 450);
      return () => clearTimeout(timeout);
    }
  }, [state.hp]);

  const [moralityPulse, setMoralityPulse] = React.useState(false);
  const moralityRef = React.useRef(state.moralityScore);
  React.useEffect(() => {
    if (state.moralityScore !== moralityRef.current) {
      setMoralityPulse(true);
      moralityRef.current = state.moralityScore;
      const timeout = setTimeout(() => setMoralityPulse(false), 450);
      return () => clearTimeout(timeout);
    }
  }, [state.moralityScore]);

  const [emberguardPulse, setEmberguardPulse] = React.useState(false);
  const emberguardRef = React.useRef(state.factionEmberguard);
  React.useEffect(() => {
    if (state.factionEmberguard !== emberguardRef.current) {
      setEmberguardPulse(true);
      emberguardRef.current = state.factionEmberguard;
      const timeout = setTimeout(() => setEmberguardPulse(false), 450);
      return () => clearTimeout(timeout);
    }
  }, [state.factionEmberguard]);

  const [scaledChoirPulse, setScaledChoirPulse] = React.useState(false);
  const scaledChoirRef = React.useRef(state.factionScaledChoir);
  React.useEffect(() => {
    if (state.factionScaledChoir !== scaledChoirRef.current) {
      setScaledChoirPulse(true);
      scaledChoirRef.current = state.factionScaledChoir;
      const timeout = setTimeout(() => setScaledChoirPulse(false), 450);
      return () => clearTimeout(timeout);
    }
  }, [state.factionScaledChoir]);

  const [voidwalkersPulse, setVoidwalkersPulse] = React.useState(false);
  const voidwalkersRef = React.useRef(state.factionVoidwalkers);
  React.useEffect(() => {
    if (state.factionVoidwalkers !== voidwalkersRef.current) {
      setVoidwalkersPulse(true);
      voidwalkersRef.current = state.factionVoidwalkers;
      const timeout = setTimeout(() => setVoidwalkersPulse(false), 450);
      return () => clearTimeout(timeout);
    }
  }, [state.factionVoidwalkers]);

  type QuestEntry = {
    id: string;
    label: string;
    type: 'main' | 'side';
    status: 'active' | 'completed';
    stageLabel?: string;
  };

  const questEntries: QuestEntry[] = [];

  if (woundrootKnown) {
    questEntries.push({
      id: 'woundroot',
      label: woundrootQuestDef?.name ?? 'Woundroot Fortress',
      type: 'main',
      status: woundrootCompleted ? 'completed' : 'active'
    });
  }

  if (villageQuestKnown) {
    questEntries.push({
      id: 'village-quest',
      label: villageQuestDef?.name ?? 'Village Investigation',
      type: 'main',
      status: villageQuestCompleted ? 'completed' : 'active',
      stageLabel: villageQuestStage?.label
    });
  }

  if (hermitQuestStarted) {
    questEntries.push({
      id: 'hermit',
      label: hermitQuestDef?.name ?? 'Hermit’s Wisdom',
      type: 'side',
      status: hermitQuestCompleted ? 'completed' : 'active'
    });
  }

  if (emberforgeQuestStarted) {
    questEntries.push({
      id: 'emberforge',
      label: emberforgeQuestDef?.name ?? 'Emberforge Ruins',
      type: 'side',
      status: emberforgeQuestCompleted ? 'completed' : 'active'
    });
  }

  if (trainingQuestStarted) {
    questEntries.push({
      id: 'training',
      label: trainingQuestDef?.name ?? 'Training Grounds',
      type: 'side',
      status: trainingQuestCompleted ? 'completed' : 'active'
    });
  }

  const hasQuestsToShow = questEntries.length > 0;

  const getCompanionName = (id: string) => {
    switch (id) {
      case 'kael':
        return 'Kael';
      case 'lyra':
        return 'Lyra';
      case 'thorn':
        return 'Thorn';
      default:
        return id;
    }
  };

  const getCompanionLoyalty = (id: string) => {
    switch (id) {
      case 'kael':
        return state.companionKaelLoyalty;
      case 'lyra':
        return state.companionLyraLoyalty;
      case 'thorn':
        return state.companionThornLoyalty;
      default:
        return 0;
    }
  };

  const openWorldMap = () => {
    if (!worldMapUnlocked) return;
    dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' });
  };

  return (
    <>
      {showPartyManager && (
        <PartyManager onClose={() => setShowPartyManager(false)} />
      )}

      {showSettings && (
        <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex items-center justify-center pointer-events-auto">
          <Card className="w-full max-w-md bg-card/95 border-primary/30 shadow-deep">
            <div className="p-4 md:p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg md:text-xl font-decorative font-bold">
                    Display Settings
                  </h2>
                  <p className="text-xs md:text-sm text-muted-foreground">
                    Adjust the interface scale so it fits comfortably on your screen.
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setShowSettings(false)}
                  className="flex-shrink-0"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  UI Scale
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant={uiScale === 'compact' ? 'dialogue' : 'outline'}
                    size="sm"
                    onClick={() => setUiScale('compact')}
                  >
                    Compact
                  </Button>
                  <Button
                    type="button"
                    variant={uiScale === 'standard' ? 'dialogue' : 'outline'}
                    size="sm"
                    onClick={() => setUiScale('standard')}
                  >
                    Standard
                  </Button>
                  <Button
                    type="button"
                    variant={uiScale === 'large' ? 'dialogue' : 'outline'}
                    size="sm"
                    onClick={() => setUiScale('large')}
                  >
                    Large
                  </Button>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  On smaller displays, the <span className="font-semibold">Compact</span> setting
                  reduces text and spacing so the top HUD and dialogue feel less crowded.
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Visual Effects
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant={effectsMode === 'full' ? 'dialogue' : 'outline'}
                    size="sm"
                    onClick={() => setEffectsMode('full')}
                  >
                    Full
                  </Button>
                  <Button
                    type="button"
                    variant={effectsMode === 'reduced' ? 'dialogue' : 'outline'}
                    size="sm"
                    onClick={() => setEffectsMode('reduced')}
                  >
                    Reduced
                  </Button>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Reduced mode tones down particle effects and glows while keeping layout and readability unchanged.
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}

      <div className={`hud-layer ${hudThemeClass}`}>
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row md:items-start md:justify-between gap-2 md:gap-4 pointer-events-none">
          {/* Character Info Panel */}
          <Card className="bg-card/90 backdrop-blur-sm border-primary/20 shadow-deep pointer-events-auto w-full md:w-auto md:min-w-[280px]">
            <div className="p-2 md:p-4 space-y-2 md:space-y-3">
              {/* Character Name & Portrait */}
              <div className="flex items-center gap-2 md:gap-3">
                {/* Character Portrait */}
                {state.characterPortrait !== undefined && (
                  <div
                    className="w-12 h-12 rounded-lg border-2 border-primary/30 bg-cover bg-center pixel-perfect flex-shrink-0"
                    style={{
                      backgroundImage: `url(${portraitOptions[state.characterPortrait] || portraitOptions[0]})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  />
                )}

                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground text-xs md:text-sm truncate">
                    {state.characterName || 'Wanderer'}
                  </h3>
                  <p className="text-[10px] md:text-xs text-muted-foreground truncate">
                    {state.background?.replace(/([A-Z])/g, ' $1').trim() || 'Unknown'}
                  </p>
                </div>

                <Badge variant="secondary" className="text-[10px] md:text-xs flex-shrink-0">
                  {GameHelpers.getMoralityLabel(state.moralityScore)}
                </Badge>
              </div>

              {/* Health */}
              <div className="space-y-1">
                <div className="flex items-center gap-1 md:gap-2 text-[10px] md:text-xs">
                  <Heart className="w-3 h-3 text-destructive" />
                  <span className="text-muted-foreground">Health</span>
                  <span className="text-foreground ml-auto">
                    {state.hp}/{state.maxHp}
                  </span>
                </div>
                <Progress
                  value={(state.hp / state.maxHp) * 100}
                  className={`h-2 bg-muted ${hpPulse ? 'stat-pulse' : ''}`}
                />
              </div>

              {/* Morality */}
              <div className="space-y-1">
                <div className="flex items-center gap-1 md:gap-2 text-[10px] md:text-xs">
                  <Eye className="w-3 h-3 text-primary" />
                  <span className="text-muted-foreground">Morality</span>
                  <span className="text-foreground ml-auto">
                    {state.moralityScore > 0 ? '+' : ''}
                    {state.moralityScore}
                  </span>
                </div>
                <Progress
                  value={((state.moralityScore + 100) / 200) * 100}
                  className={`h-2 bg-muted ${moralityPulse ? 'stat-pulse' : ''}`}
                />
              </div>
            </div>
          </Card>

          {/* Actions + Factions */}
          <div className="flex flex-col md:flex-row md:items-start gap-2 w-full md:w-auto md:justify-end pointer-events-none">
            {/* Action Buttons */}
            <div className="flex gap-2 pointer-events-auto justify-end">
              {worldMapUnlocked && (
                <Button
                  variant="dialogue"
                  size="icon"
                  onClick={openWorldMap}
                  className="shadow-deep"
                >
                  <Map className="w-4 h-4" />
                </Button>
              )}
              <Button
                variant="dialogue"
                size="icon"
                onClick={() => setShowPartyManager(true)}
                className="shadow-deep"
              >
                <Users className="w-4 h-4" />
              </Button>
              <Button
                variant="dialogue"
                size="icon"
                onClick={() => setShowSettings(true)}
                className="shadow-deep"
              >
                <Settings className="w-4 h-4" />
              </Button>
            </div>

            {/* Faction Standing, Quests & Party (Compact) */}
            <Card className="bg-card/90 backdrop-blur-sm border-primary/20 shadow-deep pointer-events-auto w-full md:w-auto md:min-w-[220px]">
              <div className="p-2 md:p-4 space-y-2">
                {/* Factions */}
                <div className="flex items-center gap-1 md:gap-2 mb-2">
                  <Users className="w-3 h-3 text-accent" />
                  <span className="heading-ui text-muted-foreground">Faction Standing</span>
                </div>

                <div className="space-y-2 text-[10px] md:text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Emberguard</span>
                    <div className="flex items-center gap-1">
                      <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full bg-secondary transition-all duration-300 ${emberguardPulse ? 'stat-pulse' : ''}`}
                          style={{ width: `${state.factionEmberguard}%` }}
                        />
                      </div>
                      <span className="text-foreground w-8 text-right">
                        {state.factionEmberguard}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Scaled Choir</span>
                    <div className="flex items-center gap-1">
                      <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full bg-primary transition-all duration-300 ${scaledChoirPulse ? 'stat-pulse' : ''}`}
                          style={{ width: `${state.factionScaledChoir}%` }}
                        />
                      </div>
                      <span className="text-foreground w-8 text-right">
                        {state.factionScaledChoir}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Voidwalkers</span>
                    <div className="flex items-center gap-1">
                      <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full bg-destructive transition-all duration-300 ${voidwalkersPulse ? 'stat-pulse' : ''}`}
                          style={{ width: `${state.factionVoidwalkers}%` }}
                        />
                      </div>
                      <span className="text-foreground w-8 text-right">
                        {state.factionVoidwalkers}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Quest overview for tutorial/early-game paths */}
                {hasQuestsToShow && (
                  <div className="mt-2 pt-2 border-t border-border/40 space-y-1 text-[10px] md:text-xs">
                    <div className="flex items-center gap-1">
                      <Star className="w-3 h-3 text-primary" />
                      <span className="heading-ui text-muted-foreground">Quests</span>
                    </div>
                    <div className="space-y-1">
                      {questEntries.map((quest) => (
                        <div
                          key={quest.id}
                          className="flex items-center justify-between"
                        >
                          <span className="text-foreground">
                            {quest.label}
                            {quest.stageLabel && quest.status !== 'completed' && (
                              <span className="ml-1 text-[9px] md:text-[10px] text-muted-foreground">
                                · {quest.stageLabel}
                              </span>
                            )}
                          </span>
                          <Badge
                            variant={quest.status === 'completed' ? 'outline' : 'secondary'}
                            className="text-[10px] md:text-[11px]"
                          >
                            {quest.type === 'main' ? 'Main' : 'Side'} ·{' '}
                            {quest.status === 'completed' ? 'Done' : 'Active'}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Active companions */}
                {state.activeCompanions.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-border/40 space-y-1 text-[10px] md:text-xs">
                    <div className="flex items-center gap-1">
                      <Users className="w-3 h-3 text-primary" />
                      <span className="heading-ui text-muted-foreground">
                        Active Companions
                      </span>
                    </div>
                    <div className="space-y-1">
                      {state.activeCompanions.map((companionId) => (
                        <div
                          key={companionId}
                          className="flex items-center justify-between"
                        >
                          <span className="text-foreground">
                            {getCompanionName(companionId)}
                          </span>
                          <Badge
                            variant="outline"
                            className="text-[10px] md:text-[11px]"
                          >
                            Loyalty: {getCompanionLoyalty(companionId)}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}