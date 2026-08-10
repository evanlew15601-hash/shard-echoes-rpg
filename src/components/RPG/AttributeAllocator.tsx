import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Minus, Plus } from 'lucide-react';
import {
  ATTRIBUTE_IDS,
  ATTRIBUTE_MAX,
  ATTRIBUTE_META,
  ATTRIBUTE_MIN,
  ATTRIBUTE_POINT_POOL,
  attributePointsSpent,
  constitutionEnduranceBonus,
  dexterityActionSpeed,
  intellectDurationMultiplier,
  mightDamageMultiplier,
  perceptionAccuracyBonus,
  resolveDeflectionBonus,
  type AttributeId,
  type Attributes,
} from '@/engine/rules/attributes';

interface AttributeAllocatorProps {
  attributes: Attributes;
  baseline: Attributes;
  onChange: (next: Attributes) => void;
}

export function AttributeAllocator({
  attributes,
  baseline,
  onChange,
}: AttributeAllocatorProps) {
  const spent = attributePointsSpent(attributes, baseline);
  const remaining = ATTRIBUTE_POINT_POOL - spent;

  const adjust = (id: AttributeId, delta: number) => {
    const next = attributes[id] + delta;
    if (next < ATTRIBUTE_MIN || next > ATTRIBUTE_MAX) return;
    if (delta > 0 && remaining <= 0) return;
    onChange({ ...attributes, [id]: next });
  };

  const derived = [
    { label: 'Damage', value: `x${mightDamageMultiplier(attributes).toFixed(2)}` },
    { label: 'Endurance', value: `+${constitutionEnduranceBonus(attributes)}` },
    { label: 'Action Speed', value: `x${dexterityActionSpeed(attributes).toFixed(2)}` },
    { label: 'Accuracy', value: `+${perceptionAccuracyBonus(attributes)}` },
    { label: 'Duration', value: `x${intellectDurationMultiplier(attributes).toFixed(2)}` },
    { label: 'Deflection', value: `+${resolveDeflectionBonus(attributes)}` },
  ];

  return (
    <Card className="vellum poe-frame border-0 p-4 sm:p-6">
      <div className="flex items-baseline justify-between gap-3 mb-4">
        <h2 className="speaker-plate text-sm sm:text-base pb-1">Attributes</h2>
        <span className="font-fantasy text-xs sm:text-sm text-[hsl(var(--wax-seal))]">
          {remaining} point{remaining === 1 ? '' : 's'} remaining
        </span>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        {ATTRIBUTE_IDS.map((id) => {
          const meta = ATTRIBUTE_META[id];
          const value = attributes[id];

          return (
            <div
              key={id}
              className="ledger-option flex items-center gap-3 px-3 py-2.5"
            >
              <div className="flex-1 min-w-0">
                <p className="font-fantasy text-sm tracking-wide">{meta.label}</p>
                <p className="text-[11px] sm:text-xs vellum-muted font-prose italic leading-snug">
                  {meta.description ?? meta.summary ?? ''}
                </p>
              </div>

              <div className="flex items-center gap-1.5 flex-shrink-0">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 hover:bg-[hsl(var(--parchment-deep))]"
                  onClick={() => adjust(id, -1)}
                  disabled={value <= ATTRIBUTE_MIN}
                  aria-label={`Decrease ${meta.label}`}
                >
                  <Minus className="h-3.5 w-3.5" />
                </Button>
                <span className="font-fantasy text-base w-6 text-center tabular-nums">
                  {value}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 hover:bg-[hsl(var(--parchment-deep))]"
                  onClick={() => adjust(id, 1)}
                  disabled={value >= ATTRIBUTE_MAX || remaining <= 0}
                  aria-label={`Increase ${meta.label}`}
                >
                  <Plus className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 pt-3 border-t border-[hsl(var(--filigree)/0.4)] grid grid-cols-2 sm:grid-cols-3 gap-2">
        {derived.map((d) => (
          <div key={d.label} className="text-center">
            <p className="text-[10px] uppercase tracking-[0.14em] vellum-muted font-fantasy">
              {d.label}
            </p>
            <p className="font-fantasy text-sm">{d.value}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
