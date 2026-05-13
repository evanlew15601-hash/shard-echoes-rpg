// Thornwall Charter Station (Ink)
// Hub scene for Episode 1.
//
// Conventions:
//  - Every player choice includes a stable #choiceId:<id> tag.
//  - Requirements use #req:... tags (host-enforced, UI shows lock reasons).
//  - Consequences use #do:... tags.

VAR bg = "Outlander"
VAR skill_insight = 10
VAR skill_charm = 10
VAR skill_steel = 10
VAR registeredAtThornwall = false

=== start ===
# speaker:Narrator

{registeredAtThornwall:
  -> hub_after_registry
- else:

  Thornwall’s gate swallows you into warmth and argument.

  Lanterns hang from nailed beams. A forge breathes orange behind a curtain of chain. The air smells like wet wool, ink, and smoke that has learned to behave.

  At the charter desk, a clerk scratches at a ledger with the focus of someone trying to keep the world from turning into rumor.

  A chalk line runs across the floor in front of the desk. People step over it like it might bite.

  * [Submit to registry: name, route, and a brief candle test.] # choiceId:tw_hub_registry # do:flag.registeredAtThornwall=true # do:flag.metEmberguard=true # do:flag.kaelJoined=true # do:companion.kael=join # do:codex.concord=true # do:codex.emberguard=true
    ~ registeredAtThornwall = true
    -> hub_after_registry
}

=== hub_after_registry ===
# speaker:Narrator

The clerk asks the same questions in the same order, because order is what the Concord sells when everything else is burning.

A candle is lit. You hold your hands above the flame. The clerk watches the shadows.

“Any gaps?” the clerk asks, as if memory can be logged like missing inventory.

You answer what you can.

Across the room, arguments flare and die in practiced tones: the Iron Pact wants firmer quarantines; the Scaled Choir wants a steward’s approach; a broker in ash-grey claims the Ember Throne’s taxes are “non-negotiable even in apocalypse.”

The clerk stamps a square of paper and slides it to you.

“Receipt,” they say. “If anyone asks why you’re here, you show them this. If anyone asks why you’re alive, you tell them to take it up with the record.”

You turn away from the charter desk.

"Keep your receipt visible," Kael says. "It stops arguments from turning sharp." # interject:kael>=0

Thornwall offers you choices the way it offers everyone: with rules attached.

* [Mark the Weathered Stag inn on your map.] # choiceId:tw_hub_mark_inn # req:flag.innMarked!=true # do:flag.innMarked=true # do:flag.worldMapUnlocked=true # do:scene.thornwall-inn=true
  -> hub_after_registry

* [Mark the Emberlight Forge on your map.] # choiceId:tw_hub_mark_forge # req:flag.forgeMarked!=true # do:flag.forgeMarked=true # do:flag.worldMapUnlocked=true # do:scene.thornwall-forge=true
  -> hub_after_registry

* [Mark the gate watch post on your map.] # choiceId:tw_hub_mark_gatewatch # req:flag.gatewatchMarked!=true # do:flag.gatewatchMarked=true # do:flag.worldMapUnlocked=true # do:scene.thornwall-gatewatch=true
  -> hub_after_registry

* [Circle the well and listen to the rumor-litanies.] # choiceId:tw_hub_rumors # do:flag.heardThornwallRumors=true # do:flag.heardWoundrootRumors=true
  -> rumors

* [Offer to investigate the ward-touched attacks. Mark the northern road on your map.] # choiceId:tw_hub_offer_help # req:flag.villageQuestComplete!=true # req:flag.villageQuestAccepted!=true # do:flag.villageQuestAccepted=true # do:flag.worldMapUnlocked=true # do:scene.village-quest=true
  -> hub_after_registry

* [Decide your body must keep up with the road. Mark the training yard on your map.] # choiceId:tw_hub_training # req:flag.trainingMarked!=true # do:flag.trainingMarked=true # do:flag.worldMapUnlocked=true # do:scene.skill-training=true
  -> hub_after_registry

* [Resolve to check on Kael. Mark the Weathered Stag on your map.] # choiceId:tw_hub_companion_kael # req:flag.kaelJoined=true # req:flag.kaelMarked!=true # do:flag.kaelMarked=true # do:flag.worldMapUnlocked=true # do:scene.companion-kael=true
  -> hub_after_registry

* [Resolve to follow the forest watcher. Mark the grove beyond the palisade on your map.] # choiceId:tw_hub_companion_lyra # req:flag.heardThornwallRumors=true # req:flag.lyraMarked!=true # do:flag.lyraMarked=true # do:flag.worldMapUnlocked=true # do:scene.companion-lyra=true
  -> hub_after_registry

* [Mark the Woundroot Fortress on your map.] # choiceId:tw_hub_woundroot # req:flag.knownWoundrootLocation=true # req:flag.woundrootMarked!=true # do:flag.woundrootMarked=true # do:flag.worldMapUnlocked=true # do:scene.the-woundroot=true
  -> hub_after_registry

* [Open your map of Thornwall Valley to travel.] # choiceId:tw_hub_worldmap # req:flag.worldMapUnlocked=true # nextScene:worldmap
  -> END

=== inn ===
# speaker:Innkeeper
# background:Weathered Stag

The Weathered Stag is crowded with the kind of people who never admit they’re afraid.

An innkeeper with a scarred knuckle-polish wipes a cup that will never be clean again.

“New face,” they say. “Registry mark on your paper. That means you’re either brave, stupid, or sponsored.”

They lean in, lowering their voice.

“Word is the Concord’s sending another justiciar. Word is also that the last one never made it past the north gate. Pick which rumor you like and pay for it.”

* [Buy a drink and ask who benefits from the fear.] # choiceId:tw_inn_ask_benefit # do:skill.insight+1
  -> inn_more

* [Keep it polite. Ask about safe beds and safer routes.] # choiceId:tw_inn_ask_routes # do:skill.charm+1
  -> inn_more

* [Return to the main hall.] # choiceId:tw_inn_back
  -> hub_after_registry

=== inn_more ===
# speaker:Innkeeper

The innkeeper shrugs.

“Everyone benefits,” they say. “Until they don’t. The Iron Pact sells protection. The Choir sells interpretation. The Throne sells debt. Thornwall sells receipts.”

“And you?” you ask.

They smile without warmth.

“I sell a place to argue where the knives stay sheathed,” they say. “Most nights.”

* [Return to the main hall.] # choiceId:tw_inn_back_from_more
  -> hub_after_registry

=== forge ===
# speaker:Blacksmith
# background:Emberlight Forge

Heat hits you like a memory you can trust.

A blacksmith sets a bar of iron on the anvil and strikes. The ring is steady. The world, for one heartbeat, makes sense.

“We’re fixing what the Echo broke,” the smith says. “Wheels. Hinges. People.”

They glance at your hands.

“If you’ve got coin, I’ve got work. If you’ve got time, I’ve got worse work.”

* [Offer to help for a while. Honest labor as penance.] # choiceId:tw_forge_help # do:morality+1
  -> forge_more

* [Ask about ward fragments and what sells in Thornwall.] # choiceId:tw_forge_fragments # do:flag.heardAboutWardFragments=true
  -> forge_more

* [Return to the main hall.] # choiceId:tw_forge_back
  -> hub_after_registry

=== forge_more ===
# speaker:Blacksmith

“Fragments?” the smith repeats, like it’s a dirty word.

“People call them shards because it makes them sound like treasure,” they say. “But most shards are just broken promises that still remember how to bite.”

They nod at the palisade.

“Thornwall’s holding. Barely. If the Concord wants this place alive, they’ll send more than paper.”

* [Return to the main hall.] # choiceId:tw_forge_back_from_more
  -> hub_after_registry

=== gatewatch ===
# speaker:Emberguard Watch
# background:Gatehouse

The gate watch’s eyes track everyone the way a scribe tracks ink—searching for spills.

“You’re the courier Kael dragged in,” the watch says. Not a question.

“Charter says we don’t seize without cause,” they add. “Crisis says everything is cause. Welcome to Thornwall.”

* [Ask about Kael and the patrol schedule.] # choiceId:tw_gatewatch_ask_kael # do:flag.metEmberguard=true
  -> gatewatch_more

* [Ask what “Echo sickness” looks like when it turns violent.] # choiceId:tw_gatewatch_echo_sickness # do:skill.insight+1
  -> gatewatch_more

* [Ask about the Woundroot Fortress: where it lies, and why the ward lets some people through.] # choiceId:tw_gatewatch_ask_woundroot # do:flag.metEmberguard=true # do:flag.knownWoundrootLocation=true # do:flag.guardHelpOffered=true
  -> gatewatch_woundroot

* [Return to the main hall.] # choiceId:tw_gatewatch_back
  -> hub_after_registry

=== gatewatch_woundroot ===
# speaker:Emberguard Watch

The watch’s jaw tightens.

“North-west,” they say. “Old containment. Older than Thornwall’s palisade. The ward there doesn’t just block — it *judges.*”

They tap the spear haft twice.

“Most folk feel sick near it and turn back,” they add. “A few don’t. Kael says you might be one of the few.”

“If you go,” the watch says, quieter, “bring back something we can write down. Not a story. Proof.”

* [Return to the main hall.] # choiceId:tw_gatewatch_back_from_woundroot
  -> hub_after_registry

=== gatewatch_more ===
# speaker:Emberguard Watch

“Violent?” the watch repeats.

They tap the spear haft twice.

“Sometimes it’s just confusion,” they say. “Sometimes it’s a man convinced your shadow stole his name. Sometimes it’s a door that forgets you’re allowed through it.”

They look past you, scanning the room.

“The crisis broke trust,” they add. “The Echo broke routes. Thornwall’s trying to keep both from killing people.”

* [Return to the main hall.] # choiceId:tw_gatewatch_back_from_more
  -> hub_after_registry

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

* [Ask her to point it out—on a map, on the road, however Thornwall remembers places now.] # choiceId:tw_rumors_ask_woundroot # do:flag.knownWoundrootLocation=true
  -> rumors_woundroot

* [Return to the main hall.] # choiceId:tw_rumors_back
  -> hub_after_registry

=== rumors_woundroot ===
# speaker:Narrator

She draws it in the dust with a stick: a crooked line for the road, a triangle for the ridge, a mark like a broken crown where the trees thicken.

“Don’t go alone,” she says, and then laughs like she knows you will. “And if the ward there makes you forget yourself, come back *fast.* The longer you wander, the more the road decides you were never real.”

You commit the shapes to memory. Whether memory will hold is another argument.

* [Return to the main hall.] # choiceId:tw_rumors_back_from_woundroot
  -> hub_after_registry
