import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Compass, Clock, Cloud, Heart, Flame } from 'lucide-react';
import {
  advanceTime,
  describeTimeOfDay,
  describeWeather,
  formatClock,
  timeOfDay,
  type TravelProfile,
  type WorldState,
} from '@/engine/world/worldState';

export interface TravelConfirmDialogProps {
  open: boolean;
  destinationId: string;
  destinationName: string;
  destinationDescription: string;
  profile: TravelProfile;
  world: WorldState;
  currentHp: number;
  onConfirm: () => void;
  onCancel: () => void;
}

export function TravelConfirmDialog({
  open,
  destinationName,
  destinationDescription,
  profile,
  world,
  currentHp,
  onConfirm,
  onCancel,
}: TravelConfirmDialogProps) {
  const { day, clockMinutes } = advanceTime(world, profile.travelMinutes);
  const arrivalWeather = profile.weatherBias[0] ?? world.weather;
  const arrivalTension = Math.max(0, Math.min(100, world.tension + profile.tensionDelta));
  const arrivalHp = Math.max(0, currentHp - profile.fatigue);
  const arrivalTimeOfDay = timeOfDay(clockMinutes);

  const tensionDir =
    profile.tensionDelta > 0 ? '+' : profile.tensionDelta < 0 ? '' : '±';

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onCancel();
      }}
    >
      <DialogContent className="z-[70] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-primary" />
            Travel to {destinationName}?
          </DialogTitle>
          <DialogDescription>{profile.routeDescription}</DialogDescription>
        </DialogHeader>

        <div className="space-y-3 text-sm">
          <p className="text-muted-foreground italic">{destinationDescription}</p>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 mt-0.5 text-primary" />
              <div>
                <div className="font-medium text-foreground">
                  {profile.travelMinutes} min
                </div>
                <div className="text-xs text-muted-foreground">
                  Arrive day {day} at {formatClock(clockMinutes)} (
                  {describeTimeOfDay(arrivalTimeOfDay)})
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Cloud className="w-4 h-4 mt-0.5 text-secondary" />
              <div>
                <div className="font-medium text-foreground">
                  {describeWeather(arrivalWeather)}
                </div>
                <div className="text-xs text-muted-foreground">Forecast on arrival</div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Heart className="w-4 h-4 mt-0.5 text-destructive" />
              <div>
                <div className="font-medium text-foreground">
                  HP {currentHp} → {arrivalHp}
                </div>
                <div className="text-xs text-muted-foreground">
                  Fatigue cost: {profile.fatigue}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Flame className="w-4 h-4 mt-0.5 text-accent" />
              <div>
                <div className="font-medium text-foreground">
                  Tension {world.tension} → {arrivalTension}
                </div>
                <div className="text-xs text-muted-foreground">
                  Shift: {tensionDir}
                  {Math.abs(profile.tensionDelta)}
                </div>
              </div>
            </div>
          </div>

          {arrivalHp === 0 && (
            <Badge variant="destructive">
              Warning: this journey will leave you incapacitated.
            </Badge>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button onClick={onConfirm} disabled={arrivalHp === 0}>
            Confirm Travel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
