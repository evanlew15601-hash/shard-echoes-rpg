import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useGame } from './GameProvider';
import { Flame, Moon, Package } from 'lucide-react';
import { DISPOSITION_IDS, DISPOSITION_META, dispositionRankLabel } from '@/engine/rules/dispositions';

interface CampRestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CampRestDialog({ open, onOpenChange }: CampRestDialogProps) {
  const { state, dispatch } = useGame();

  const supplies = state.campSupplies ?? 0;
  const canRest = supplies > 0 && state.hp < state.maxHp;
  const world = state.worldState;

  const rest = () => {
    dispatch({ type: 'REST_AT_CAMP' });
    onOpenChange(false);
  };

  const notedDispositions = DISPOSITION_IDS.filter(
    (id) => (state.dispositions?.[id] ?? 0) > 0,
  )
    .sort((a, b) => (state.dispositions[b] ?? 0) - (state.dispositions[a] ?? 0))
    .slice(0, 4);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="z-[60] vellum poe-frame border-0 max-w-lg">
        <DialogHeader>
          <DialogTitle className="speaker-plate text-base pb-1">Make Camp</DialogTitle>
          <DialogDescription className="ink-prose text-sm vellum-muted">
            Eight hours of watch-and-sleep. Wounds close, the road cools, and the
            party takes stock of who they have become.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="ledger-option flex items-center gap-3 px-3 py-2.5">
            <Package className="w-4 h-4 flex-shrink-0" />
            <span className="flex-1 font-prose text-sm">Camp supplies</span>
            <span className="font-fantasy text-sm tabular-nums">{supplies}</span>
          </div>

          <div className="ledger-option flex items-center gap-3 px-3 py-2.5">
            <Moon className="w-4 h-4 flex-shrink-0" />
            <span className="flex-1 font-prose text-sm">Endurance restored</span>
            <span className="font-fantasy text-sm tabular-nums">
              {state.hp} / {state.maxHp}
            </span>
          </div>

          <div className="ledger-option flex items-center gap-3 px-3 py-2.5">
            <Flame className="w-4 h-4 flex-shrink-0" />
            <span className="flex-1 font-prose text-sm">Day / tension</span>
            <span className="font-fantasy text-sm tabular-nums">
              {world?.day ?? 1} / {world?.tension ?? 0}
            </span>
          </div>

          {notedDispositions.length > 0 && (
            <div className="pt-2 border-t border-[hsl(var(--filigree)/0.4)]">
              <p className="text-[10px] uppercase tracking-[0.14em] vellum-muted font-fantasy mb-1.5">
                Reputation at the fire
              </p>
              <div className="flex flex-wrap gap-2">
                {notedDispositions.map((id) => (
                  <span key={id} className="gate-tag">
                    [{DISPOSITION_META[id].label}:{' '}
                    {dispositionRankLabel(state.dispositions[id] ?? 0)}]
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Break camp
          </Button>
          <Button variant="golden" onClick={rest} disabled={!canRest}>
            {supplies <= 0
              ? 'No supplies'
              : state.hp >= state.maxHp
                ? 'Already rested'
                : 'Rest (1 supply)'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
