// Thornwall Charter Station (Ink)
// Hub scene for Episode 1.
//
// Travel rule: every actual location lives on the World Map.
// This hub only marks locations on the map (so the player can choose),
// or runs short in-place beats (the well rumors). It never jumps the
// player straight into another location.
//
// Conventions:
//  - Every player choice includes a stable #choiceId:<id> tag.
//  - Requirements use #req:... tags (host-enforced).
//  - Consequences use #do:... tags.

VAR bg = "Outlander"
VAR registeredAtThornwall = false
VAR councilVerdictDelivered = false
VAR exposedCorruption = false
VAR offeredRedemption = false
VAR demandedCompensation = false
VAR reformedCharter = false

=== start ===
# speaker:Narrator

{registeredAtThornwall:
  -> hub_after_registry
- else:

  Thornwall’s gate swallows you into warmth and argument.

  Lanterns hang from nailed beams. A forge breathes orange behind a curtain of chain. The air smells like wet wool, ink, and smoke that has learned to behave.

  At the charter desk, a clerk scratches at a ledger with the focus of someone trying to keep the world from turning into rumor.

  A chalk line runs across the floor in front of the desk. People step over it like it might bite.

  * [Submit to registry: name, route, and a brief candle test.] # choiceId:tw_hub_registry # do:flag.registeredAtThornwall=true # do:flag.metEmberguard=true # do:flag.kaelJoined=true # do:companion.kael=join # do:codex.concord=true # do:codex.emberguard=true # do:flag.worldMapUnlocked=true # do:scene.thornwall-inn=true # do:scene.thornwall-forge=true # do:scene.thornwall-gatewatch=true # do:flag.innMarked=true # do:flag.forgeMarked=true # do:flag.gatewatchMarked=true
    ~ registeredAtThornwall = true
    -> hub_after_registry
}

=== hub_after_registry ===
# speaker:Narrator

The clerk asks the same questions in the same order, because order is what the Concord sells when everything else is burning.

A candle is lit. You hold your hands above the flame. The clerk watches the shadows.

“Any gaps?” the clerk asks, as if memory can be logged like missing inventory.

You answer what you can.

The clerk stamps a square of paper and slides it to you.

“Receipt,” they say. “If anyone asks why you’re here, you show them this. If anyone asks why you’re alive, you tell them to take it up with the record.”

"Keep your receipt visible," Kael says. "It stops arguments from turning sharp." # interject:kael>=0

The inn, the forge, and the gate post are now marked on your map. Anywhere else in the valley, you’ll need to discover before you can travel there.

{councilVerdictDelivered:
  The desk is busier than it was. Since the council ruled, every clerk in Thornwall writes like someone will read it back to them.
}
{exposedCorruption:
  Hallern's name is nailed to the post beside the ledger, and nobody has taken it down.
}
{offeredRedemption:
  A watcher's writ hangs where the seizure notices used to: one name, one penance, one signature renewed each week.
}
{demandedCompensation:
  A tally of returned harvests is chalked beside the desk, corrected twice a day by people who do not trust the first count.
}
{reformedCharter:
  A junior clerk practices reading a writ aloud, stumbling over the words, while the queue waits with grim civic patience.
}

* [Circle the well and listen to the rumor-litanies.] # choiceId:tw_hub_rumors # req:flag.heardThornwallRumors!=true # do:flag.heardThornwallRumors=true # do:flag.heardWoundrootRumors=true
  -> rumors

* [Offer to investigate the ward-touched attacks. Mark the northern road on your map.] # choiceId:tw_hub_offer_help # req:flag.villageQuestComplete!=true # req:flag.villageQuestAccepted!=true # do:flag.villageQuestAccepted=true # do:scene.village-quest=true
  -> hub_after_registry

* [Decide your body must keep up with the road. Mark the training yard on your map.] # choiceId:tw_hub_training # req:flag.trainingMarked!=true # do:flag.trainingMarked=true # do:scene.skill-training=true
  -> hub_after_registry

* [Mark the grove beyond the palisade on your map — the forest watcher walks there.] # choiceId:tw_hub_companion_lyra # req:flag.heardThornwallRumors=true # req:flag.lyraMarked!=true # do:flag.lyraMarked=true # do:scene.companion-lyra=true
  -> hub_after_registry

* [Mark the Woundroot Fortress on your map.] # choiceId:tw_hub_woundroot # req:flag.knownWoundrootLocation=true # req:flag.woundrootMarked!=true # do:flag.woundrootMarked=true # do:scene.the-woundroot=true
  -> hub_after_registry

* [Open your map of Thornwall Valley to travel.] # choiceId:tw_hub_worldmap # nextScene:worldmap
  -> END

=== rumors ===
# speaker:Narrator

The well is where people come to trade certainty for company.

You catch fragments:

- “Someone used emergency mandate ink on a village dispute—made it ‘legal’ to seize a whole harvest.”
- “A ward failed up north *before* the Echo. They covered it up. Now we’re paying.”
- “Concord Hall wants receipts. The Throne wants silence. The Pact wants obedience. The Choir wants time.”

A child recites the list like a prayer, as if saying it out loud keeps it from becoming true.

A woman with cracked lips notices your registry receipt and tilts her head.

“Looking for the Woundroot?” she asks. “Everyone is, once the stories get in them.”

* [Ask her to point it out on a map.] # choiceId:tw_rumors_ask_woundroot # req:flag.knownWoundrootLocation!=true # req:flag.woundrootLeadConfirmed=true # do:flag.knownWoundrootLocation=true
  -> rumors_woundroot

* [Step away from the well.] # choiceId:tw_rumors_back
  -> hub_after_registry

=== rumors_woundroot ===
# speaker:Narrator

She draws it in the dust with a stick: a crooked line for the road, a triangle for the ridge, a mark like a broken crown where the trees thicken.

“Don’t go alone,” she says, and then laughs like she knows you will. “And if the ward there makes you forget yourself, come back *fast.* The longer you wander, the more the road decides you were never real.”

You commit the shapes to memory. Whether memory will hold is another argument.

* [Step away from the well.] # choiceId:tw_rumors_back_from_woundroot
  -> hub_after_registry
