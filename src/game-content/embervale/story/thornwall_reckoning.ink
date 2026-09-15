// Thornwall Reckoning (Ink) — FALLING ACTION of the tutorial arc.
//
// The player returns from the Woundroot with the source of the staged attacks.
// The council must now answer for it, and the player decides what kind of
// truth Thornwall is allowed to survive.
//
// Conventions:
//  - Every player choice includes a stable #choiceId:<id> tag.
//  - Requirements use #req:... tags.
//  - Consequences use #do:... tags.

VAR bg = "Outlander"
VAR skill_insight = 10
VAR skill_charm = 10
VAR skill_steel = 10
VAR kaelJoined = false
VAR woundrootSealed = false
VAR woundrootHarnessed = false
VAR woundrootUntouched = false
VAR exposedCorruption = false
VAR offeredRedemption = false
VAR demandedCompensation = false
VAR reformedCharter = false

=== start ===
# speaker:Captain Aldara
# background:Council Hall

The council chamber is too small for the fear it contains.

Aldara sets your account on the table beside the ward fragment: cut stone, fresh edges, a residue that matches every scar on the northern road.

{woundrootSealed:
  "The wound is closed," she tells the room. "Which means no one gets to keep calling it a natural disaster."
}
{woundrootHarnessed:
  "The wound is quieter," she tells the room, "and our courier is carrying part of it. Both of those facts are going in the ledger."
}
{woundrootUntouched:
  "The wound is still open," she tells the room, "and it is still being harvested. Decide whether that is an emergency or a business."
}

Hallern, charter factor, does not stand up. Men like Hallern never need to.

"Nothing in that report," he says pleasantly, "says I signed anything unlawful."

"No," Aldara agrees. "It says you signed everything lawfully, and that's worse."

The elder looks at you.

"Outsider. Courier. Witness. Whatever you are—tell us what justice looks like."

* [Demand open justice: name names, publish the proof, let the road see the consequence.] # choiceId:tr_open_justice # do:flag.exposedCorruption=true # do:flag.confrontedDirectly=true # do:faction.emberguard+10 # do:disposition.honest+1
  ~ exposedCorruption = true
  -> resolution

* [Offer redemption: restitution, ward-work, and a living penance under watch.] # choiceId:tr_redemption # do:flag.offeredRedemption=true # do:morality+1 # do:disposition.benevolent+1
  ~ offeredRedemption = true
  -> resolution

* [Demand compensation: if they profited from fear, they can pay to repair what they broke.] # choiceId:tr_compensation # do:flag.demandedCompensation=true # do:morality-1 # do:disposition.rational+1
  ~ demandedCompensation = true
  -> resolution

* {skill_charm >= 12} [Bind the council itself: every emergency writ read aloud before it takes effect.] # choiceId:tr_reform_charter # req:skill.charm>=12 # do:flag.reformedCharter=true # do:flag.exposedCorruption=true # do:skill.charm+2 # do:disposition.honest+1
  ~ reformedCharter = true
  ~ exposedCorruption = true
  -> resolution

=== resolution ===
# speaker:Captain Aldara
# background:Thornwall Hall

{exposedCorruption:
  Hallern's name goes into the record in ink that Thornwall cannot afford to buy back. Two clerks resign before dusk. The market is louder tonight, and not with fear.
}
{offeredRedemption:
  Hallern keeps his hands and loses his seal. By morning he is on the northern road with a ward-mason's kit and a watcher who never blinks. Some of the village will never forgive you for that mercy.
}
{demandedCompensation:
  The seized harvests come back on carts, counted twice. Nobody is punished. Everybody is paid. Thornwall decides it can live with the arithmetic, and looks at you a little differently for teaching it.
}
{reformedCharter:
  The charter itself changes: no writ takes effect until it has been read aloud at the well. It is a small, tedious, unglamorous safeguard, and it will outlive everyone in this room.
}

Aldara listens to it all without expression, then exhales.

"The road will talk about this," she says. "Some of that talk will be true. Most of it will be useful."

She slides a stamped chit across the table.

"Your receipt. Not for being brave. For making Thornwall more governable than it deserves to be."

Then, quieter: "Meren's waiting at the gate. That usually means someone's leaving."

* [Take the receipt. Mark the gate on your map.] # choiceId:tr_depart # do:flag.villageQuestComplete=true # do:flag.village-quest-completed=true # do:flag.tutorialStage=resolution # do:skillPoints+3 # do:quest.village-investigation=complete # do:scene.tutorial-ending=true # do:scene.thornwall-village=true # nextScene:worldmap
  -> END
