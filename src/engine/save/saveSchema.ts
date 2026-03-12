import { z } from 'zod';

export const SaveMetaSchema = z.object({
  version: z.number().int(),
  createdAt: z.string(),
  updatedAt: z.string(),
  playtimeSeconds: z.number(),
  slotId: z.string(),
  label: z.string().optional(),
  currentScene: z.string(),
  gamePhase: z.string(),
});

export const SaveGameSchema = z.object({
  meta: SaveMetaSchema,
  state: z.object({}).passthrough(),
});

export type SaveGameWire = z.infer<typeof SaveGameSchema>;
