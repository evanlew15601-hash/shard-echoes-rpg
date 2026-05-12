// Tutorial Ending / World Map Unlock (Ink)
//
// Conventions:
//  - Every player choice includes a stable #choiceId:<id> tag.
//  - Consequences use #do:... tags.

VAR bg = "Outlander"
VAR skill_insight = 10
VAR skill_charm = 10
VAR skill_steel = 10

=== start ===
# speaker:Narrator
# background:Thornwall Gate

Morning in Thornwall arrives like a clerk: late, unimpressed, and carrying a list.

You stand at the palisade gate with your pack heavier than it was yesterday—not with loot, but with *context*. The kind of weight people kill for after the Echo.

Elder Meren approaches with a weathered map case and a sealed pouch of provisions.

"The road is wider than this valley," Meren says. "And the Concord is louder than Thornwall. If you keep walking, your choices will stop being local."

Meren opens the case and sets a map on the barrel-top between you.

Ink lines. Old routes. Notes in the margins—some in a hand you don’t recognize.

"This isn’t permission," Meren says. "It’s a warning dressed as a gift." 

* [Accept the map and step beyond the gate.] # choiceId:te_accept_map # do:flag.tutorial-completed=true # do:flag.tutorialCompleted=true # do:flag.worldMapUnlocked=true
  -> te_departure

* [Ask what rumors Meren is afraid to write down.] # choiceId:te_ask_rumors # do:skill.insight+1
  -> te_rumors

* [Step away from the gate. Open your map.] # choiceId:te_return # do:scene.thornwall-village=true # nextScene:worldmap
  -> END

=== te_departure ===
# speaker:Narrator
# background:Thornwall Gate

The gate creaks open.

For a moment, you stand between two kinds of safety: the safety of walls, and the safety of motion.

Behind you, Thornwall’s arguments keep breathing. Ahead, the road waits—wider than the valley, quieter than the Concord, and far less forgiving.

You fold the map and feel the weight of it settle into your pack like a promise you didn’t ask for.

END OF PROLOGUE

* [Begin Act I.] # choiceId:te_begin_act1 # do:flag.act1Started=true # nextScene:act1-opening
  -> END

=== te_rumors ===
# speaker:Elder Meren
# background:Thornwall Gate

Meren’s smile is thin.

"Rumors are how the world learns to be cruel without admitting it chose to," Meren says.

"They say the last justiciar never reached us. They say the quarantine writs are going to tighten until the valley can’t breathe. They say the Echo wasn’t an accident." 

Meren taps the map case.

"If you want to survive," Meren adds, "decide what you will let become record. Decide what you will refuse." 

* [Accept the map and leave.] # choiceId:te_accept_after_rumors # do:flag.tutorial-completed=true # do:flag.tutorialCompleted=true # do:flag.worldMapUnlocked=true
  -> te_departure
