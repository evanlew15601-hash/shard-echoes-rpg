import prologueAwakening from '@/assets/scene-awakening.jpg';
import villageBackground from '@/assets/scene-emberforge.jpg';
import heroBackground from '@/assets/embervale-hero.jpg';
import woundrootBackground from '@/assets/scene-hollowroot.jpg';

/**
 * Mapping from logical background keys used in scene YAML to actual image
 * assets bundled with the Embervale client.
 */
export const embervaleSceneBackgrounds: Record<string, string> = {
  'prologue-awakening': prologueAwakening,
  'thornwall-village': villageBackground,
  'north-gate': heroBackground,
  'tutorial-ending': heroBackground,

  // Also include some commonly reused keys from existing TS scenes
  'emberforge-ruins': villageBackground,
  'hermit-cave': prologueAwakening,
  'the-woundroot': woundrootBackground,
};