// Tutorial Ending (Ink) — RESOLUTION of the Thornwall tutorial arc.
//
// The valley has been changed by the player's verdict. This beat settles the
// consequences, hands over the map, and opens Act I.
//
// Conventions:
//  - Every player choice includes a stable #choiceId:<id> tag.
//  - Consequences use #do:... tags.

VAR bg = "Outlander"
VAR skill_insight = 10
VAR skill_charm = 10
VAR skill_steel = 10
VAR kaelJoined = false
VAR lyraJoined = false
VAR woundrootSealed = false
VAR woundrootHarnessed = false
VAR woundrootUntouched = false
VAR exposedCorruption = false
VAR offeredRedemption = false
VAR demandedCompensation = false
VAR reformedCharter = false

=== start ===
# speaker:Narrator
# background:Thornwall Gate

Morning in Thornwall arrives like a clerk: late, unimpressed, and carrying a list.

You stand at the palisade gate with your pack heavier than it was yesterday—not with loot, but with *context*. The kind of weight people kill for after the Echo.

{woundrootSealed:
  The ridge behind the village is quiet for the first time since the Echo. People keep glancing north the way you check a healed bone.
}
{woundrootHarnessed:
  The ridge behind the village is quieter, and you can feel the reason for it humming against your ribs. Half the village thanks you. The other half steps back when you pass.
}
{woundrootUntouched:
  The ridge behind the village still bleeds light at dusk. You left it that way on purpose, and the valley has not decided yet whether that was restraint or cowardice.
}

{exposedCorruption:
  At the well, a boy is reading Hallern's name off a nailed notice to anyone who will listen. That is what open justice sounds like on day one: unbearable, and better than silence.
}
{offeredRedemption:
  Two ward-masons are recutting the northern milestones under watch. Mercy, it turns out, looks a lot like unpaid labor at sunrise.
}
{demandedCompensation:
  Carts of returned grain are still being counted at the charter desk. No one was punished. Everyone was paid. The valley is quietly deciding what that taught it.
}
{reformedCharter:
  Someone reads an emergency writ aloud at the well, badly, to an audience of six. It is the most tedious safeguard in Embervale, and it is yours.
}

Elder Meren approaches with a weathered map case and a sealed pouch of provisions.

"The road is wider than this valley," Meren says. "And the Concord is louder than Thornwall. If you keep walking, your choices will stop being local."

Meren opens the case and sets a map on the barrel-top between you.

Ink lines. Old routes. Notes in the margins—some in a hand you don’t recognize.

"This isn’t permission," Meren says. "It’s a warning dressed as a gift."

* [Accept the map and step beyond the gate.] # choiceId:te_accept_map # do:flag.tutorial-completed=true # do:flag.tutorialCompleted=true # do:flag.worldMapUnlocked=true # do:flag.tutorialStage=resolution
  -> te_departure

* [Ask what rumors Meren is afraid to write down.] # choiceId:te_ask_rumors # do:skill.insight+1
  -> te_rumors

* [Not yet. Step away from the gate and open your map.] # choiceId:te_return # do:scene.thornwall-village=true # nextScene:worldmap
  -> END

=== te_rumors ===
# speaker:Elder Meren
# background:Thornwall Gate

Meren’s smile is thin.

"Rumors are how the world learns to be cruel without admitting it chose to," Meren says.

"They say the last justiciar never reached us. They say the quarantine writs are going to tighten until the valley can’t breathe. They say the Echo wasn’t an accident."

Meren taps the map case.

"You proved this week that someone will always farm a wound for profit. Out there, the wounds are bigger and the farmers wear better seals."

* [Accept the map and leave.] # choiceId:te_accept_after_rumors # do:flag.tutorial-completed=true # do:flag.tutorialCompleted=true # do:flag.worldMapUnlocked=true # do:flag.tutorialStage=resolution
  -> te_departure

=== te_departure ===
# speaker:Narrator
# background:Thornwall Gate

The gate creaks open.

For a moment, you stand between two kinds of safety: the safety of walls, and the safety of motion.

{kaelJoined:
  "Where you go, I file the paperwork," Kael says, shouldering his pack. It is the closest he comes to an oath.
}
{lyraJoined:
  Lyra touches the gatepost once, the way you thank a room you are leaving. "The grove will hold," she says. "For a while."
}

Behind you, Thornwall’s arguments keep breathing. Ahead, the road waits—wider than the valley, quieter than the Concord, and far less forgiving.

You fold the map and feel the weight of it settle into your pack like a promise you didn’t ask for.

END OF PROLOGUE

* [Begin Act I.] # choiceId:te_begin_act1 # do:flag.act1Started=true # do:scene.north-gate=true # nextScene:act1-opening
  -> END
