import React from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useGame } from './GameProvider';
import { MapPin, Lock, Star, X } from 'lucide-react';
import worldMapImage from '@/assets/world-map.jpg';

interface MapLocation {
  id: string;
  name: string;
  description: string;
  position: { x: number; y: number }; // Percentage positions
  unlocked: boolean;
  completed?: boolean;
  type: 'main' | 'side' | 'faction' | 'companion';
}

const mapLocations: MapLocation[] = [
  {
    id: 'prologue-awakening',
    name: 'The Awakening',
    description: 'Where your journey begins...',
    position: { x: 20, y: 60 },
    unlocked: true,
    type: 'main'
  },
  {
    id: 'hollowroot-grove',
    name: 'Hollowroot Grove',
    description: 'Ancient forest whispers with shard echoes',
    position: { x: 35, y: 45 },
    unlocked: true,
    type: 'main'
  },
  {
    id: 'emberforge-ruins',
    name: 'Emberforge Ruins',
    description: 'Burned citadel of the old empire',
    position: { x: 65, y: 30 },
    unlocked: false,
    type: 'main'
  },
  {
    id: 'shardspire-citadel',
    name: 'Shardspire Citadel',
    description: 'The floating fortress of the Scaled Choir',
    position: { x: 80, y: 20 },
    unlocked: false,
    type: 'faction'
  },
  {
    id: 'voidwalker-camp',
    name: 'Voidwalker Encampment',
    description: 'Hidden sanctuary beyond the Sundering',
    position: { x: 15, y: 80 },
    unlocked: false,
    type: 'faction'
  },
  {
    id: 'ember-sanctum',
    name: 'Ember Sanctum',
    description: 'Sacred halls of the Emberguard',
    position: { x: 70, y: 70 },
    unlocked: false,
    type: 'faction'
  },
  {
    id: 'companion-kael',
    name: "Kael's Quest",
    description: 'Secrets of the fallen knight',
    position: { x: 50, y: 25 },
    unlocked: false,
    type: 'companion'
  }
];

export function WorldMap() {
  const { state, dispatch } = useGame();

  const closeMap = () => {
    dispatch({ type: 'SET_GAME_PHASE', phase: 'gameplay' });
  };

  const travelToLocation = (locationId: string) => {
    dispatch({ type: 'SET_SCENE', scene: locationId });
    dispatch({ type: 'SET_GAME_PHASE', phase: 'gameplay' });
  };

  const getLocationIcon = (type: MapLocation['type']) => {
    switch (type) {
      case 'main': return Star;
      case 'faction': return MapPin;
      case 'companion': return MapPin;
      default: return MapPin;
    }
  };

  const getLocationColor = (location: MapLocation) => {
    if (!location.unlocked) return 'text-muted-foreground';
    if (location.completed) return 'text-accent';
    
    switch (location.type) {
      case 'main': return 'text-primary';
      case 'faction': return 'text-secondary';
      case 'companion': return 'text-accent';
      default: return 'text-foreground';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm">
      <div className="relative w-full h-full">
        
        {/* Map Background */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{ backgroundImage: `url(${worldMapImage})` }}
        />
        
        {/* Header */}
        <div className="absolute top-4 left-4 right-4 z-10">
          <Card className="bg-card/90 backdrop-blur-sm border-primary/20">
            <div className="p-4 flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-foreground">Embervale</h1>
                <p className="text-sm text-muted-foreground">
                  Choose your destination
                </p>
              </div>
              <Button variant="outline" size="icon" onClick={closeMap}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          </Card>
        </div>

        {/* Map Locations */}
        <div className="absolute inset-0 pt-24 pb-4">
          {mapLocations.map((location) => {
            const Icon = getLocationIcon(location.type);
            const isCurrentLocation = state.currentScene === location.id;
            const isUnlocked = location.unlocked || state.unlockedScenes.includes(location.id);
            
            return (
              <button
                key={location.id}
                className={`absolute transform -translate-x-1/2 -translate-y-1/2 group ${
                  isUnlocked ? 'cursor-pointer' : 'cursor-not-allowed'
                }`}
                style={{
                  left: `${location.position.x}%`,
                  top: `${location.position.y}%`
                }}
                onClick={() => isUnlocked && travelToLocation(location.id)}
                disabled={!isUnlocked}
              >
                {/* Location Pin */}
                <div className={`relative ${isUnlocked ? 'animate-float' : ''}`}>
                  <div className={`
                    w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-300
                    ${isCurrentLocation 
                      ? 'bg-primary border-primary-glow shadow-mystical scale-125' 
                      : isUnlocked 
                        ? 'bg-card border-primary/40 hover:border-primary hover:scale-110 hover:shadow-mystical' 
                        : 'bg-muted border-muted-foreground/30'
                    }
                  `}>
                    {isUnlocked ? (
                      <Icon className={`w-4 h-4 ${getLocationColor(location)}`} />
                    ) : (
                      <Lock className="w-3 h-3 text-muted-foreground" />
                    )}
                  </div>
                  
                  {/* Pulse Effect for Current Location */}
                  {isCurrentLocation && (
                    <div className="absolute inset-0 rounded-full border-2 border-primary animate-ping opacity-30" />
                  )}
                </div>

                {/* Location Info Card */}
                <Card className={`
                  absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 w-48 
                  opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none
                  bg-card/95 backdrop-blur-sm border-primary/20 shadow-deep
                  ${!isUnlocked ? 'hidden' : ''}
                `}>
                  <div className="p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-sm text-foreground">
                        {location.name}
                      </h3>
                      <Badge 
                        variant="secondary" 
                        className="text-xs"
                      >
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
                <span className="text-muted-foreground">Main Quest</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3 h-3 text-secondary" />
                <span className="text-muted-foreground">Faction Quest</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3 h-3 text-accent" />
                <span className="text-muted-foreground">Companion Quest</span>
              </div>
              <div className="flex items-center gap-2">
                <Lock className="w-3 h-3 text-muted-foreground" />
                <span className="text-muted-foreground">Locked</span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}