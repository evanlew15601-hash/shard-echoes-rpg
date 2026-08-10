import React from 'react';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useGame, GameHelpers } from './GameProvider';
import { Heart, Sword, Eye, Users, Map, Settings, Star, MessageCircle, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CampRestDialog } from './CampRestDialog';
import { Tent } from 'lucide-react';
import { PartyManager } from './PartyManager';
import { CompanionChatDialog } from './CompanionChatDialog';
import portrait01 from '@/assets/portraits/portrait-01.jpg';
import portrait02 from '@/assets/portraits/portrait-02.jpg';
import portrait03 from '@/assets/portraits/portrait-03.jpg';
import portrait04 from '@/assets/portraits/portrait-04.jpg';
import portrait05 from '@/assets/portraits/portrait-05.jpg';
import portrait06 from '@/assets/portraits/portrait-06.jpg';
import portrait07 from '@/assets/portraits/portrait-07.jpg';
import portrait08 from '@/assets/portraits/portrait-08.jpg';
import portrait09 from '@/assets/portraits/portrait-09.jpg';
import portrait10 from '@/assets/portraits/portrait-10.jpg';
import portrait11 from '@/assets/portraits/portrait-11.jpg';
import portrait12 from '@/assets/portraits/portrait-12.jpg';
import { questIds } from '@/game-content/embervale/quests/questIds';
import { getQuestDefinition } from '@/game-content/embervale/quests/quests';
import { DisplaySettingsDialog } from './DisplaySettingsDialog';
import { useUISettings } from './UISettingsContext';
import { JournalDialog } from './JournalDialog';
import { toast } from '@/components/ui/sonner';

const portraitOptions = [
  portrait01, portrait02, portrait03, portrait04, portrait05, portrait06,
  portrait07, portrait08, portrait09, portrait10, portrait11, portrait12
];

export function GameUI() {
  const { state, dispatch } = useGame();
  const [showPartyManager, setShowPartyManager] = React.useState(false);
  const [showCompanionChat, setShowCompanionChat] = React.useState(false);
  const [showSettings, setShowSettings] = React.useState(false);
  const [showJournal, setShowJournal] = React.useState(false);
  const [showCamp, setShowCamp] = React.useState(false);
  const { uiScale, setUiScale, effectsMode, setEffectsMode } = useUISettings();

  const lastToastedSeqRef = React.useRef<number | null>(null);
  React.useEffect(() => {
    if (lastToastedSeqRef.current === null) {
      lastToastedSeqRef.current = state.dialogueLogSeq;
      return;
    }

    if (state.dialogueLogSeq <= lastToastedSeqRef.current) return;
    lastToastedSeqRef.current = state.dialogueLogSeq;

    const last = state.dialogueLog[state.dialogueLog.length - 1];
    if (!last || last.kind !== 'system') return;

    const match = last.text.match(/^(Kael|Lyra|Thorn) (approves|disapproves)/);
    if (!match) return;

    toast(`${match[1]} ${match[2]}`, {
      description: last.text,
    });
  }, [state.dialogueLog, state.dialogueLogSeq]);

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

  // The world map only becomes available once the player reaches Thornwall.
  // Before that (e.g. during the prologue), travel is purely narrative.
  const worldMapAvailable =
    state.storyFlags.worldMapUnlocked === true ||
    state.storyFlags['tutorial-completed'] === true ||
    state.storyFlags.tutorialCompleted === true ||
    state.storyFlags.registeredAtThornwall === true ||
    state.unlockedScenes.includes('thornwall-village') ||
    state.completedScenes.includes('thornwall-village') ||
    state.currentScene === 'thornwall-village';
  const canOpenWorldMap = state.gamePhase === 'gameplay' && worldMapAvailable;

  const companionChatAvailable =
    state.gamePhase === 'gameplay' &&
    state.currentScene === 'thornwall-village' &&
    (state.storyFlags.kaelJoined === true ||
      state.storyFlags.lyraJoined === true ||
      state.storyFlags.lyraMet === true ||
      state.storyFlags.thornJoined === true ||
      state.storyFlags.thornMet === true);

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
    if (!canOpenWorldMap) return;
    dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' });
  };

  return (
    <>
      {showPartyManager && (
        <PartyManager onClose={() => setShowPartyManager(false)} />
      )}

      <CompanionChatDialog
        open={showCompanionChat}
        onOpenChange={setShowCompanionChat}
      />

      <DisplaySettingsDialog open={showSettings} onClose={() => setShowSettings(false)} />
      <JournalDialog open={showJournal} onOpenChange={setShowJournal} />
      <CampRestDialog open={showCamp} onOpenChange={setShowCamp} />

      <div className={`hud-layer animate-hud-in ${hudThemeClass}`}>
        <div className="max-w-5xl mx-auto flex items-start justify-between gap-2 md:gap-4 pointer-events-none">
          {/* Character Info Panel */}
          <Card className="hud-character-card bg-card/92 border border-border/60 shadow-deep pointer-events-auto flex-1 min-w-0 md:flex-none md:w-auto md:min-w-[280px]">
            <div className="p-2 md:p-4 space-y-1.5 md:space-y-3">
              {/* Character Name & Portrait */}
              <div className="flex items-center gap-2 md:gap-3">
                {/* Character Portrait */}
                {state.characterPortrait !== undefined && (
                  <div
                    className="w-9 h-9 md:w-12 md:h-12 rounded-lg border border-border/60 bg-cover bg-center flex-shrink-0"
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
                    {GameHelpers.getBackgroundLabel(state.background)}
                  </p>
                </div>

                <Badge variant="secondary" className="hud-morality-badge text-[10px] md:text-xs flex-shrink-0">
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
              <div className="hidden sm:block space-y-1">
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
          <div className="hud-actions flex flex-row md:items-start gap-2 w-auto md:justify-end pointer-events-none">
            {/* Action Buttons */}
            <div className="hud-action-buttons flex flex-wrap gap-2 pointer-events-auto justify-end">
              {canOpenWorldMap && (
                <Button
                  variant="golden"
                  onClick={openWorldMap}
                  className="hud-world-map-button shadow-mystical px-3 md:px-4 font-semibold"
                  aria-label="World Map"
                >
                  <Map className="w-4 h-4" />
                  <span>World Map</span>
                </Button>
              )}
              <Button
                variant="dialogue"
                size="icon"
                onClick={() => setShowPartyManager(true)}
                className="shadow-deep"
                aria-label="Party"
              >
                <Users className="w-4 h-4" />
              </Button>
              <Button
                variant="dialogue"
                size="icon"
                onClick={() => setShowJournal(true)}
                className="shadow-deep"
                aria-label="Journal"
              >
                <BookOpen className="w-4 h-4" />
              </Button>
              <Button
                variant="dialogue"
                size="icon"
                onClick={() => setShowCompanionChat(true)}
                className="shadow-deep"
                disabled={!companionChatAvailable}
                aria-label="Companion chat"
              >
                <MessageCircle className="w-4 h-4" />
              </Button>
              <Button
                variant="dialogue"
                size="icon"
                onClick={() => setShowCamp(true)}
                className="shadow-deep"
                aria-label="Make camp"
              >
                <Tent className="w-4 h-4" />
              </Button>
              <Button
                variant="dialogue"
                size="icon"
                onClick={() => setShowSettings(true)}
                className="shadow-deep"
                aria-label="Display settings"
              >
                <Settings className="w-4 h-4" />
              </Button>
            </div>

            {/* Faction Standing, Quests & Party (Compact) */}
            <Card className="hidden lg:block bg-card/92 border border-border/60 shadow-deep pointer-events-auto w-full md:w-auto md:min-w-[220px]">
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