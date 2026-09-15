import { type TravelProfile, defaultTravelProfile } from '@/engine/world/worldState';

/**
 * Per-destination travel profiles. Anything not listed falls back to the
 * default short trek (60 min, light fatigue, clear weather, no tension shift).
 */
export const travelProfiles: Record<string, TravelProfile> = {
  'prologue-awakening': {
    travelMinutes: 30,
    fatigue: 1,
    weatherBias: ['mist'],
    tensionDelta: 5,
    routeDescription: 'Doubling back through the wreck-strewn forest path.',
  },
  'thornwall-village': {
    travelMinutes: 45,
    fatigue: 1,
    weatherBias: ['clear'],
    tensionDelta: -8,
    routeDescription: 'A safe walk down the rutted road into the village.',
  },
  'skill-training': {
    travelMinutes: 20,
    fatigue: 1,
    weatherBias: ['clear'],
    tensionDelta: -3,
    routeDescription: 'Crossing the village green to the training yard.',
  },
  'village-quest': {
    travelMinutes: 90,
    fatigue: 4,
    weatherBias: ['overcast'],
    tensionDelta: 12,
    routeDescription: 'Following the militia patrol north along the road.',
  },
  'the-woundroot': {
    travelMinutes: 240,
    fatigue: 8,
    weatherBias: ['storm'],
    tensionDelta: 25,
    routeDescription: 'A long climb toward the warded fortress.',
  },
  'emberforge-ruins': {
    travelMinutes: 180,
    fatigue: 6,
    weatherBias: ['overcast'],
    tensionDelta: 18,
    routeDescription: 'Picking a way through scree to the broken keep.',
  },
  'hermit-cave': {
    travelMinutes: 150,
    fatigue: 4,
    weatherBias: ['mist'],
    tensionDelta: -5,
    routeDescription: 'A steep but quiet hike to Aldric’s cave.',
  },
  'companion-kael': {
    travelMinutes: 15,
    fatigue: 0,
    weatherBias: ['clear'],
    tensionDelta: -2,
    routeDescription: 'Up to the inn’s back room where Kael rests.',
  },
  'companion-lyra': {
    travelMinutes: 120,
    fatigue: 3,
    weatherBias: ['mist'],
    tensionDelta: 4,
    routeDescription: 'Following deer trails into the sacred grove.',
  },
  'north-gate': {
    travelMinutes: 60,
    fatigue: 2,
    weatherBias: ['overcast'],
    tensionDelta: 10,
    routeDescription: 'Out to the northern checkpoint on the royal road.',
  },
  'tutorial-ending': {
    travelMinutes: 20,
    fatigue: 0,
    weatherBias: ['clear'],
    tensionDelta: 0,
    routeDescription: 'A short walk to the palisade gate.',
  },
  'thornwall-inn': {
    travelMinutes: 10,
    fatigue: 0,
    weatherBias: ['clear'],
    tensionDelta: -3,
    routeDescription: 'Across the square to the Weathered Stag.',
  },
  'thornwall-forge': {
    travelMinutes: 10,
    fatigue: 0,
    weatherBias: ['clear'],
    tensionDelta: -1,
    routeDescription: 'Past the chain-curtain into the forge’s heat.',
  },
  'thornwall-gatewatch': {
    travelMinutes: 10,
    fatigue: 0,
    weatherBias: ['clear'],
    tensionDelta: 1,
    routeDescription: 'Up to the gate post, where the watch is waiting.',
  },
  'thornwall-reckoning': {
    travelMinutes: 15,
    fatigue: 0,
    weatherBias: ['clear'],
    tensionDelta: 6,
    routeDescription: 'Into the council hall, where the valley is waiting for a verdict.',
  },
};

export function getTravelProfile(sceneId: string): TravelProfile {
  return travelProfiles[sceneId] ?? defaultTravelProfile;
}
