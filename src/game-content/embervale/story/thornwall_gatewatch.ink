// Thornwall — Gatehouse Watch (Ink)
// Local interaction scene reachable via the world map only.

VAR bg = "Outlander"

=== start ===
# speaker:Emberguard Watch
# background:Gatehouse

The gate watch’s eyes track everyone the way a scribe tracks ink—searching for spills.

“You’re the courier Kael dragged in,” the watch says. Not a question.

“Charter says we don’t seize without cause,” they add. “Crisis says everything is cause. Welcome to Thornwall.”

* [Ask about Kael and the patrol schedule.] # choiceId:tw_gatewatch_ask_kael # do:flag.metEmberguard=true
  -> gatewatch_more

* [Ask what “Echo sickness” looks like when it turns violent.] # choiceId:tw_gatewatch_echo_sickness # do:skill.insight+1
  -> gatewatch_more

* [Ask about the Woundroot Fortress: where it lies, and why the ward lets some people through.] # choiceId:tw_gatewatch_ask_woundroot # do:flag.metEmberguard=true # do:flag.knownWoundrootLocation=true # do:flag.guardHelpOffered=true # do:scene.the-woundroot=true
  -> gatewatch_woundroot

* [Step away and open your map.] # choiceId:tw_gatewatch_back # nextScene:worldmap
  -> END

=== gatewatch_woundroot ===
# speaker:Emberguard Watch

The watch’s jaw tightens.

“North-west,” they say. “Old containment. Older than Thornwall’s palisade. The ward there doesn’t just block — it *judges.*”

They tap the spear haft twice.

“Most folk feel sick near it and turn back,” they add. “A few don’t. Kael says you might be one of the few.”

“If you go,” the watch says, quieter, “bring back something we can write down. Not a story. Proof.”

* [Step away and open your map.] # choiceId:tw_gatewatch_back_from_woundroot # nextScene:worldmap
  -> END

=== gatewatch_more ===
# speaker:Emberguard Watch

“Violent?” the watch repeats.

They tap the spear haft twice.

“Sometimes it’s just confusion,” they say. “Sometimes it’s a man convinced your shadow stole his name. Sometimes it’s a door that forgets you’re allowed through it.”

They look past you, scanning the room.

“The crisis broke trust,” they add. “The Echo broke routes. Thornwall’s trying to keep both from killing people.”

* [Step away and open your map.] # choiceId:tw_gatewatch_back_from_more # nextScene:worldmap
  -> END
