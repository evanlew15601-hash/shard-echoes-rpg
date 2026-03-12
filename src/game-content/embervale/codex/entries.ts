import type { CodexEntry } from './types';
import { codexEntryIds } from './codexIds';

export const embervaleCodexEntries: CodexEntry[] = [
  {
    id: codexEntryIds.CONCORD,
    title: 'Concord',
    category: 'Foundations',
    summary:
      'A legitimacy machine: charters, oaths, and archives that make “order” enforceable between warded towns.',
    body: [
      'The Concord is both a place and a promise: a web of warded settlements that agree to share food, oath‑law, and watchfires when the Grey-Road turns dangerous.',
      'Its charters are written in ink, ash, and ward-silver. In theory, no town stands alone; in practice, debts and favors decide who gets help first — and whose suffering becomes “unrecorded.”',
      'After the crisis years — when emergency mandates were abused and then defended as “necessary” — the Concord’s greatest problem became simple: recognized by whom? A seal is only power if someone agrees it still counts.',
      'Most folk speak of the Concord as if it were a single city, but it is a lattice of halls, envoys, and sealed roads — stitched together by fear of what lies beyond the wards, and by fear of what happens when the record fails.',
    ],
    relatedEntryIds: [codexEntryIds.CONCORD_HALL, codexEntryIds.WARDS],
  },
  {
    id: codexEntryIds.CONCORD_HALL,
    title: 'Concord Hall',
    category: 'Places',
    summary:
      'The council-chamber where charters are sworn and the Triad’s masks negotiate by proxy.',
    body: [
      'Concord Hall is less a palace than a pressure vessel: stone layered with old wards, air heavy with incense meant to calm ward-sense. Envoys argue beneath carved lintels that remember older languages.',
      'Here, oaths are not just promises — they are instruments. A charter can bind a road, silence a feud, or demand a levy of firewood and flesh.',
      'Many who enter Concord Hall never see its deepest archive rooms. Those doors open only when the Hall decides you are already part of the story.',
    ],
    requiresFlags: ['visitedConcordHall'],
    relatedEntryIds: [codexEntryIds.CONCORD, codexEntryIds.THE_TRIAD],
  },

  {
    id: codexEntryIds.WARDS,
    title: 'Wards',
    category: 'Arcana',
    summary:
      'Runic boundaries that keep the worst of the Sundering out — at a price.',
    body: [
      'Wards are stitched into stone, iron, and living oaths. They do not simply block; they bargain. A ward accepts a definition of “inside” and “outside,” then enforces it with a logic older than law.',
      'A strong ward hums like a held breath: the air tastes clean, shadows fall where they should, and the Grey-Road feels less hungry.',
      'Wards fail in patterns. First comes drift (small gaps that move), then bleed (strange weather, wrong birds), then the tear — when something that was never meant to be “inside” decides it is.',
    ],
    relatedEntryIds: [codexEntryIds.WARD_SHARDS, codexEntryIds.SUNDERING_ECHO],
  },
  {
    id: codexEntryIds.WARD_SHARDS,
    title: 'Ward Fragments (Shards)',
    category: 'Arcana',
    summary:
      'Broken pieces of wardcraft — portable, volatile, and dangerously useful.',
    body: [
      'When a ward breaks cleanly, it leaves behind fragments: slivers of inscribed stone, fused glass, or metal that remembers the shape of the boundary it once upheld.',
      'Most fragments are inert until fed an oath (spoken, written, or paid in blood). Then they flare into temporary protections: a door that forgets it can open, a lantern that refuses to cast certain shadows.',
      'Fragments are prized by roadwardens and smugglers alike. The Concord calls them “restricted materials.” The Triad calls them “inevitable.”',
    ],
    requiresFlags: ['hasShardFragment'],
    relatedEntryIds: [codexEntryIds.WARDS],
  },

  {
    id: codexEntryIds.THE_TRIAD,
    title: 'The Triad',
    category: 'Powers',
    summary:
      'Three rival power-masks that claim stewardship over Concord law, wards, and the future.',
    body: [
      'The Triad is spoken of as three factions, but it behaves like a single creature with three mouths. Each mouth swears it wants stability. Each mouth defines stability differently.',
      'The Iron Pact argues for hard borders and disciplined levy: steel, patrols, and oaths that cannot be renegotiated.',
      'The Verdant Court claims wards should be grown, not forged — living boundaries guided by careful mercy and careful pruning.',
      'The Ember Throne says the Concord survives only through controlled burn: sacrifice, taboo craft, and power gathered before the dark gathers first.',
    ],
    relatedEntryIds: [
      codexEntryIds.IRON_PACT,
      codexEntryIds.VERDANT_COURT,
      codexEntryIds.EMBER_THRONE,
      codexEntryIds.EMBERGUARD,
      codexEntryIds.SCALED_CHOIR,
      codexEntryIds.VOIDWALKERS,
    ],
  },
  {
    id: codexEntryIds.IRON_PACT,
    title: 'Iron Pact',
    category: 'Powers',
    summary:
      'A doctrine of enforcement: keep the walls up, keep the ledger clean, keep the oath unbroken.',
    body: [
      'The Iron Pact believes the Sundering proved a simple rule: what is not defended is already lost. Their envoys speak in clauses and consequences, and they prefer problems that can be measured in patrol routes.',
      'They court the Emberguard openly and distrust anything that sounds like a loophole — including mercy.',
    ],
    requiresFlags: ['heardOfIronPact'],
    relatedEntryIds: [codexEntryIds.THE_TRIAD, codexEntryIds.EMBERGUARD],
  },
  {
    id: codexEntryIds.VERDANT_COURT,
    title: 'Verdant Court',
    category: 'Powers',
    summary:
      'A doctrine of cultivation: wards as ecosystems, oaths as living roots.',
    body: [
      'The Verdant Court speaks of repair instead of victory. They fund ward‑gardeners, apothecaries, and oath‑listeners who can hear when a boundary is about to crack.',
      'They court the Scaled Choir and argue that the Concord will rot if it survives only by fear.',
    ],
    requiresFlags: ['heardOfVerdantCourt'],
    relatedEntryIds: [codexEntryIds.THE_TRIAD, codexEntryIds.SCALED_CHOIR],
  },
  {
    id: codexEntryIds.EMBER_THRONE,
    title: 'Ember Throne',
    category: 'Powers',
    summary:
      'A doctrine of controlled fire: taboo craft, necessary sacrifice, power before collapse.',
    body: [
      'The Ember Throne speaks the language of emergency. Every shortage is a siege. Every compromise is a slow death. They hoard relics and shards “for the day the wards fail everywhere at once.”',
      'They bargain with the Voidwalkers when it suits them, then deny it when the Concord is listening.',
    ],
    requiresFlags: ['heardOfEmberThrone'],
    relatedEntryIds: [codexEntryIds.THE_TRIAD, codexEntryIds.VOIDWALKERS],
  },

  {
    id: codexEntryIds.SUNDERING_ECHO,
    title: 'Sundering Echo',
    category: 'History',
    summary:
      'The world-shattering event everyone agrees happened — and no one agrees why it did.',
    body: [
      'All Concord chronicles mark the Sundering as fact: a night when wards screamed, roads folded, and the sky carried a sound like a bell struck underwater. Afterward, fragments of old boundaries lay scattered like bone.',
      'The accepted part: something broke across the realm at once. Towns that had never met began sharing the same nightmares. Places moved. Some people returned home older, and some returned home wrong.',
      'The crisis years before the Echo primed the realm for panic: emergency mandates had already stretched legitimacy to breaking, and a high-profile ward catastrophe elsewhere drove quarantine politics into every hall and gatehouse.',
      'The contested part: cause and intent. The Iron Pact blames forbidden tampering. The Verdant Court insists it was a natural correction, triggered by exploitation. The Ember Throne claims it was a warning — or an invitation — and that the Concord survived only because someone burned something precious to keep the wards standing.',
      'Even the effects are disputed. Some say the Echo is still happening, soft and constant, shaping fate the way wind shapes ash.',
    ],
    relatedEntryIds: [codexEntryIds.WARDS, codexEntryIds.THE_TRIAD],
  },

  {
    id: codexEntryIds.EMBERGUARD,
    title: 'Emberguard',
    category: 'Powers',
    summary:
      'A public-facing mask of the Triad: wardens, escorts, and oath-enforcers on the road.',
    body: [
      'The Emberguard are the Concord’s visible steel: patrols at gatehouses, escorts on the Grey-Road, and the people who show up when an oath must be made real.',
      'They present themselves as neutral protectors. In practice, their chains of command bend toward the Iron Pact — at least until a different mouth of the Triad speaks louder.',
    ],
    requiresFlags: ['metEmberguard'],
    relatedEntryIds: [codexEntryIds.THE_TRIAD, codexEntryIds.IRON_PACT],
  },
  {
    id: codexEntryIds.SCALED_CHOIR,
    title: 'Scaled Choir',
    category: 'Powers',
    summary:
      'A public-facing mask of the Triad: oath-listeners, ward-scribes, and keepers of “clean” truth.',
    body: [
      'The Scaled Choir measures truth the way a healer measures fever: by degree, by pattern, by what it threatens. They train oath‑listeners who can hear stress in spoken vows and ward‑scribes who maintain boundary rites.',
      'They prefer influence to confrontation, and they often claim to serve the Verdant Court’s vision — though their archives keep secrets that would poison any garden.',
    ],
    requiresFlags: ['metScaledChoir'],
    relatedEntryIds: [codexEntryIds.THE_TRIAD, codexEntryIds.VERDANT_COURT],
  },
  {
    id: codexEntryIds.VOIDWALKERS,
    title: 'Voidwalkers',
    category: 'Powers',
    summary:
      'A public-facing mask of the Triad: scouts, smugglers, and specialists in the spaces between wards.',
    body: [
      'Voidwalkers go where maps stop making sense: collapsed roads, half‑anchored ruins, and places where the Sundering left holes you can fall through without moving.',
      'They trade in passage and information. Some call them criminals, others call them necessary. The Ember Throne calls them useful until they are not.',
    ],
    requiresFlags: ['metVoidwalkers'],
    relatedEntryIds: [codexEntryIds.THE_TRIAD, codexEntryIds.EMBER_THRONE],
  },
];

export function getEmbervaleCodexEntry(entryId: string): CodexEntry | undefined {
  return embervaleCodexEntries.find((entry) => entry.id === entryId);
}
