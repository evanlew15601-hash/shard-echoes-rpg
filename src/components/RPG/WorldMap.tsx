import React from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useGame } from './GameProvider';
import { MapPin, Lock, Star, X, Users, Compass, ArrowLeft } from 'lucide-react';
import worldMapImage from '@/assets/world-map.jpg';
import { getEmbervaleSceneComponent } from '@/game-content/embervale/scenes/registry';
import { TravelConfirmDialog } from './TravelConfirmDialog';
import { getTravelProfile } from '@/engine/world/travelProfiles';
import { initialWorldState } from '@/engine/world/worldState';

interface MapLocation {
  id: string;
  name: string;
  description: string;
  position: { x: number; y: number };
  type: 'main' | 'side' | 'faction' | 'companion';
  /** Optional story flags that auto-unlock this location when any is true */
  unlockFlags?: string[];
}

// Locations no longer carry a static `unlocked` boolean — unlock state
// is derived entirely from GameState (unlockedScenes + story flags).
const mapLocations: MapLocation[] = [
  // === MAIN STORY PATH ===
  {
    id: 'prologue-awakening',
    name: 'The Crash Site',
    description: 'Where you awakened from the mysterious carriage wreck. Shattered wood and strange crystals litter the forest path.',
    position: { x: 45, y: 75 },
    type: 'main',
  },
  {
    id: 'the-woundroot',
    name: 'The Woundroot Fortress',
    description: 'A fortified containment built around the wound where reality bleeds. Ancient walls and magical wards protect—or imprison—something within.',
    position: { x: 20, y: 40 },
    type: 'main',
    unlockFlags: ['knownWoundrootLocation'],
  },
  {
    id: 'emberforge-ruins',
    name: 'Old Thornwall Keep',
    description: 'Crumbling watchtower ruins from when this valley had strategic importance. Now home to bandits and worse.',
    position: { x: 70, y: 40 },
    type: 'main',
  },

  // === TOWN ===
  {
    id: 'thornwall-village',
    name: 'Thornwall Village',
    description: 'A modest frontier settlement. Trading post, inn, and blacksmith serve travelers heading to the capital.',
    position: { x: 50, y: 50 },
    type: 'main',
  },
  {
    id: 'thornwall-inn',
    name: 'The Weathered Stag',
    description: 'Thornwall’s inn. Drinks, beds, and rumors from anyone willing to trade for them.',
    position: { x: 46, y: 54 },
    type: 'side',
    unlockFlags: ['innMarked', 'registeredAtThornwall'],
  },
  {
    id: 'thornwall-forge',
    name: 'Emberlight Forge',
    description: 'Bronson’s forge — repairs, gear, and a hot bar of iron when the world stops making sense.',
    position: { x: 54, y: 54 },
    type: 'side',
    unlockFlags: ['forgeMarked', 'registeredAtThornwall'],
  },
  {
    id: 'thornwall-gatewatch',
    name: 'Gate Watch Post',
    description: 'The Emberguard post by the palisade gate. Patrol news, charter politics, and a wary welcome.',
    position: { x: 50, y: 58 },
    type: 'faction',
    unlockFlags: ['gatewatchMarked', 'registeredAtThornwall'],
  },

  // === TRAINING & SIDE ===
  {
    id: 'skill-training',
    name: 'Village Training Grounds',
    description: 'Where local militia practice and travelers hone their skills before venturing into dangerous territory.',
    position: { x: 55, y: 45 },
    type: 'side',
  },
  {
    id: 'hermit-cave',
    name: "Sage Aldric's Cave",
    description: 'A wise hermit who teaches about shard magic and the old ways. His cave overlooks the entire valley.',
    position: { x: 25, y: 25 },
    type: 'side',
  },

  // === COMPANIONS ===
  {
    id: 'companion-kael',
    name: 'The Wounded Knight',
    description: 'Kael recovers at the village inn, haunted by memories of his fallen order.',
    position: { x: 48, y: 52 },
    type: 'companion',
    unlockFlags: ['kaelJoined'],
  },
  {
    id: 'companion-lyra',
    name: 'Forest Watcher',
    description: 'Lyra tends to the sacred grove, protecting ancient secrets from those who would exploit them.',
    position: { x: 28, y: 58 },
    type: 'companion',
    unlockFlags: ['lyraJoined', 'lyraMet', 'heardThornwallRumors'],
  },

  // === QUESTS ===
  {
    id: 'village-quest',
    name: 'Northern Road Investigation',
    description: 'Ward-touched attacks threaten the road. Captain Aldara needs help.',
    position: { x: 60, y: 30 },
    type: 'side',
    unlockFlags: ['registeredAtThornwall'],
  },

  // === DANGER / LATE TUTORIAL ===
  {
    id: 'bandit-camp',
    name: 'Thornbriar Bandits',
    description: 'Outlaws who prey on merchant caravans. Their camp blocks the main road north.',
    position: { x: 65, y: 25 },
    type: 'side',
  },
  {
    id: 'crystal-caverns',
    name: 'Whispering Caverns',
    description: 'Natural cave system where shards grow wild. Beautiful but dangerous for the untrained.',
    position: { x: 40, y: 30 },
    type: 'faction',
  },

  // === EXPANSION ===
  {
    id: 'north-gate',
    name: 'Royal Road North',
    description: 'The main highway leading to the capital. Currently blocked by increased bandit activity.',
    position: { x: 50, y: 15 },
    type: 'main',
    unlockFlags: ['tutorial-completed', 'tutorialCompleted'],
  },

  // === FALLING ACTION ===
  {
    id: 'thornwall-reckoning',
    name: 'Thornwall Council Hall',
    description: 'The council convenes over the ward fragment you carried back. Someone is going to answer for the northern road.',
    position: { x: 53, y: 47 },
    type: 'main',
    unlockFlags: ['woundrootQuestComplete', 'reckoningMarked'],
  },

  // === ACT 1 ===
  {
    id: 'tutorial-ending',
    name: 'Thornwall Gate',
    description: 'The palisade gate where Elder Meren offers you a map and a warning dressed as a gift.',
    position: { x: 52, y: 60 },
    type: 'main',
    unlockFlags: ['villageQuestComplete'],
  },
];

const legacySceneIds = new Set([
  'prologue-awakening',
  'crash-site-return',
  'the-woundroot',
  'thornwall-village',
  'village-quest',
  'skill-training',
  'tutorial-ending',
  'emberforge-ruins',
  'hermit-cave',
  'north-gate',
]);

function resolveTravelDestination(locationId: string, state: ReturnType<typeof useGame>['state']) {
  if (
    locationId === 'prologue-awakening' &&
    (state.completedScenes.includes('prologue-awakening') ||
      state.unlockedScenes.includes('thornwall-village') ||
      state.storyFlags.registeredAtThornwall === true)
  ) {
    return 'crash-site-return';
  }

  return locationId;
}

export function WorldMap() {
  const { state, dispatch } = useGame();

  const worldMapUnlocked =
    state.storyFlags.worldMapUnlocked === true ||
    state.storyFlags['tutorial-completed'] === true ||
    state.storyFlags.tutorialCompleted === true ||
    state.storyFlags.registeredAtThornwall === true ||
    state.storyFlags.kaelJoined === true ||
    state.storyFlags.n === true;

  const isImplementedScene = React.useCallback((sceneId: string) => {
    return legacySceneIds.has(sceneId) || !!getEmbervaleSceneComponent(sceneId);
  }, []);

  /** Determine if a location should be considered unlocked based on game state */
  const isLocationUnlocked = React.useCallback(
    (location: MapLocation): boolean => {
      if (state.currentScene === location.id) return true;

      // Explicitly unlocked via engine
      if (state.unlockedScenes.includes(location.id)) return true;

      if (!worldMapUnlocked) return false;

      // Safe revisits once the wider map has opened
      const starterScenes = ['prologue-awakening', 'thornwall-village'];
      if (starterScenes.includes(location.id)) return true;

      // Unlocked via story flags
      if (location.unlockFlags?.some((f) => state.storyFlags[f] === true)) return true;

      return false;
    },
    [worldMapUnlocked, state.unlockedScenes, state.storyFlags],
  );

  const closeMap = () => {
    if (worldMapUnlocked && !state.storyFlags['seenMapTutorial']) {
      dispatch({
        type: 'SET_STORY_FLAG',
        flag: 'seenMapTutorial',
        value: true,
      });
    }
    dispatch({ type: 'SET_GAME_PHASE', phase: 'gameplay' });
  };

  const [pendingTravelId, setPendingTravelId] = React.useState<string | null>(null);

  const requestTravel = (locationId: string) => {
    const location = mapLocations.find((item) => item.id === locationId);
    if (!location || !isLocationUnlocked(location)) return;
    if (!isImplementedScene(locationId)) return;
    const destinationId = resolveTravelDestination(locationId, state);
    if (destinationId === state.currentScene) return;
    setPendingTravelId(locationId);
  };

  const cancelTravel = () => setPendingTravelId(null);

  const confirmTravel = () => {
    const locationId = pendingTravelId;
    if (!locationId) return;
    const destinationId = resolveTravelDestination(locationId, state);
    const profile = getTravelProfile(locationId);
    dispatch({
      type: 'APPLY_TRAVEL',
      travelMinutes: profile.travelMinutes,
      fatigue: profile.fatigue,
      weather: profile.weatherBias[0] ?? 'clear',
      tensionDelta: profile.tensionDelta,
    });
    dispatch({ type: 'UNLOCK_SCENE', scene: destinationId });
    dispatch({ type: 'SET_SCENE', scene: destinationId });
    dispatch({ type: 'SET_GAME_PHASE', phase: 'gameplay' });
    setPendingTravelId(null);
  };

  const pendingLocation =
    pendingTravelId != null
      ? mapLocations.find((item) => item.id === pendingTravelId) ?? null
      : null;

  const getLocationIcon = (type: MapLocation['type']) => {
    switch (type) {
      case 'main': return Star;
      case 'companion': return Users;
      case 'faction': return Compass;
      case 'side':
      default: return MapPin;
    }
  };

  const getLocationColor = (type: MapLocation['type'], unlocked: boolean, completed: boolean) => {
    if (!unlocked) return 'text-muted-foreground';
    if (completed) return 'text-accent';
    switch (type) {
      case 'main': return 'text-primary';
      case 'side': return 'text-secondary';
      case 'faction': return 'text-tertiary';
      case 'companion': return 'text-accent';
      default: return 'text-foreground';
    }
  };

  const getMarkerTypeClass = (type: MapLocation['type']) => {
    switch (type) {
      case 'main': return 'map-marker--main';
      case 'side': return 'map-marker--side';
      case 'faction': return 'map-marker--faction';
      case 'companion': return 'map-marker--companion';
      default: return '';
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-background/95 backdrop-blur-sm">
      <div className="game-screen">

        {/* Map Background */}
        <div
          className="game-background bg-cover bg-center opacity-35"
          style={{ backgroundImage: `url(${worldMapImage})` }}
        />
        <div className="game-vignette" />

        {/* Header */}
        <div className="absolute top-4 left-4 right-4 z-10">
          <Card className="map-frame">
            <div className="p-4 flex items-center justify-between gap-4">
              <div>
                <h1 className="heading-scene text-foreground">Thornwall Valley</h1>
                <p className="text-sm text-muted-foreground">
                  A remote frontier settlement at the edge of the known world
                </p>
                {!worldMapUnlocked && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    The map is not yet fully available. Complete your time in Thornwall to unlock free travel.
                  </p>
                )}
                {worldMapUnlocked && !state.storyFlags['seenMapTutorial'] && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Click on locations you have discovered to travel there. Main story sites are marked with a star.
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="dialogue"
                  onClick={closeMap}
                  className="gap-2"
                  title="Return to the scene you came from"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Scene
                </Button>
                <Button variant="outline" size="icon" onClick={closeMap}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Map Locations */}
        <div className="absolute inset-0 pt-24 pb-4">
          {mapLocations.map((location) => {
            const Icon = getLocationIcon(location.type);
            const isCurrentLocation = state.currentScene === location.id;
            const isCompleted = state.completedScenes.includes(location.id);
            const isUnlocked = isLocationUnlocked(location) && isImplementedScene(location.id);
            const isClickable = isUnlocked && !isCurrentLocation;
            const colorClass = getLocationColor(location.type, isUnlocked, isCompleted);
            const markerTypeClass = getMarkerTypeClass(location.type);

            return (
              <button
                key={location.id}
                className={`absolute transform -translate-x-1/2 -translate-y-1/2 group ${
                  isClickable ? 'cursor-pointer' : 'cursor-not-allowed'
                }`}
                style={{
                  left: `${location.position.x}%`,
                  top: `${location.position.y}%`,
                }}
                onClick={() => isClickable && requestTravel(location.id)}
                disabled={!isClickable}
              >
                {/* Location Pin */}
                <div className={`map-marker ${markerTypeClass} ${isUnlocked ? 'animate-float' : ''}`}>
                  <div
                    className={`
                    w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-300
                    ${
                      isCurrentLocation
                        ? 'bg-primary border-primary-glow shadow-mystical scale-125'
                        : isUnlocked
                        ? 'bg-card border-primary/40 hover:border-primary hover:scale-110 hover:shadow-mystical'
                        : 'bg-muted border-muted-foreground/30'
                    }
                  `}
                  >
                    {isUnlocked ? (
                      <Icon className={`w-4 h-4 ${colorClass}`} />
                    ) : (
                      <Lock className="w-3 h-3 text-muted-foreground" />
                    )}
                  </div>

                  {/* Woundroot visual effects */}
                  {location.id === 'the-woundroot' && isUnlocked && (
                    <>
                      <div className="absolute -inset-3 rounded-full bg-destructive/15 animate-pulse opacity-70" />
                      <div className="absolute -inset-5 rounded-full border border-destructive/20 animate-ping opacity-30" />
                      <div
                        className="absolute -inset-2 rounded-full bg-gradient-to-r from-destructive/10 to-primary/10 animate-pulse"
                        style={{ animationDelay: '1s' }}
                      />
                    </>
                  )}

                  {/* Current location pulse */}
                  {isCurrentLocation && (
                    <div className="absolute inset-0 rounded-full border-2 border-primary animate-ping opacity-30" />
                  )}
                </div>

                {/* Tooltip card */}
                <Card
                  className={`
                  map-tooltip
                  absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 w-48
                  opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none
                  ${!isUnlocked ? 'hidden' : ''}
                `}
                >
                  <div className="p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-sm text-foreground">
                        {location.name}
                      </h3>
                      <Badge variant="secondary" className="text-xs">
                        {location.type}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {location.description}
                    </p>
                    {isCurrentLocation && (
                      <Badge variant="outline" className="text-xs">
                        Current Location
                      </Badge>
                    )}
                    {isCompleted && !isCurrentLocation && (
                      <Badge variant="outline" className="text-xs">
                        Completed
                      </Badge>
                    )}
                  </div>
                </Card>
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <Card className="absolute bottom-4 left-4 bg-card/90 backdrop-blur-sm border-primary/20">
          <div className="p-4 space-y-2">
            <h3 className="font-semibold text-sm text-foreground mb-2">Legend</h3>
            <div className="space-y-1 text-xs">
              <div className="flex items-center gap-2">
                <Star className="w-3 h-3 text-primary" />
                <span className="text-muted-foreground">Main Story</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3 h-3 text-secondary" />
                <span className="text-muted-foreground">Side Quest</span>
              </div>
              <div className="flex items-center gap-2">
                <Compass className="w-3 h-3 text-tertiary" />
                <span className="text-muted-foreground">Special Location</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-3 h-3 text-accent" />
                <span className="text-muted-foreground">Companion</span>
              </div>
              <div className="flex items-center gap-2">
                <Lock className="w-3 h-3 text-muted-foreground" />
                <span className="text-muted-foreground">Locked</span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {pendingLocation && (
        <TravelConfirmDialog
          open={pendingTravelId !== null}
          destinationId={pendingLocation.id}
          destinationName={pendingLocation.name}
          destinationDescription={pendingLocation.description}
          profile={getTravelProfile(pendingLocation.id)}
          world={state.worldState ?? initialWorldState}
          currentHp={state.hp}
          onConfirm={confirmTravel}
          onCancel={cancelTravel}
        />
      )}
    </div>
  );
}
