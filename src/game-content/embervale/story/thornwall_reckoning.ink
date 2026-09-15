// Thornwall Reckoning (Ink) — FALLING ACTION of the tutorial arc.
//
// The player returns from the Woundroot with the source of the staged attacks.
// The council must now answer for it, and the player decides what kind of
// truth Thornwall is allowed to survive.
//
// Flow:
//   start        -> the chamber, Aldara lays out the fragment
//   floor        -> optional pressure beats (evidence, profiteer, shard, Kael)
//   verdict      -> the four (five, with charter reform) rulings
//   resolution   -> consequences + departure hook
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
VAR lyraJoined = false
VAR woundrootSealed = false
VAR woundrootHarnessed = false
VAR woundrootUntouched = false
VAR woundrootEchoSutured = false
VAR hasShardFragment = false
VAR namedTheProfiteers = false
VAR villageQuestEvidenceWitness = false
VAR villageQuestEvidenceTracks = false
VAR villageQuestEvidenceCorruption = false

VAR pressure = 0
VAR pressedLedger = false
VAR pressedTestimony = false
VAR pressedShard = false
VAR hallernRattled = false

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

-> floor

=== floor ===
# speaker:Narrator
# background:Council Hall

{pressure == 0:
  The elder raps the table once. "The floor is yours, outsider. Make it count, or make it short."
}
{pressure == 1:
  The room has gone quiet in the particular way rooms do when a story stops being comfortable.
}
{pressure >= 2:
  Hallern is no longer smiling. Two councillors have edged their chairs away from his.
}

* [Read the seizure ledger aloud: every writ, every date, every signature.] # choiceId:tr_press_ledger # req:flag.namedTheProfiteers=true # req:flag.pressedLedger!=true # do:flag.pressedLedger=true # do:skill.insight+1 # do:disposition.rational+1
  ~ pressedLedger = true
  ~ pressure = pressure + 1
  -> press_ledger

* [Put the survivors' testimony in front of the council, word for word.] # choiceId:tr_press_testimony # req:flag.villageQuestEvidenceWitness=true # req:flag.pressedTestimony!=true # do:flag.pressedTestimony=true # do:skill.charm+1 # do:disposition.honest+1
  ~ pressedTestimony = true
  ~ pressure = pressure + 1
  -> press_testimony

* [Set the shard fragment on the table and let it hum.] # choiceId:tr_press_shard # req:flag.hasShardFragment=true # req:flag.pressedShard!=true # do:flag.pressedShard=true # do:skill.arcana+1
  ~ pressedShard = true
  ~ pressure = pressure + 1
  -> press_shard

* [Let Hallern talk himself into the record.] # choiceId:tr_let_hallern_talk # req:flag.heardHallern!=true # do:flag.heardHallern=true # do:skill.insight+1
  -> hallern_speaks

* [Call for a verdict.] # choiceId:tr_call_verdict
  -> verdict

=== press_ledger ===
# speaker:Outlander
# background:Council Hall

You read it the way a clerk would — flat, dated, unhurried. Protection contract. Hazard seizure. Emergency writ. The same hand, over and over, always signed within a day of an attack.

By the fourth entry, nobody in the room is pretending the timing is coincidence.

"Bookkeeping," Hallern says, and for the first time he says it too quickly.

~ hallernRattled = true
-> floor

=== press_testimony ===
# speaker:Outlander
# background:Council Hall

You give the survivors their own words back, unpolished: the shimmer that always came from the ridge side, the attackers who broke off before taking a thing, the drover who called it a play.

An old woman in the gallery starts to cry, and is angry about it.

{kaelJoined:
  "That's the part nobody wants in the minutes," Kael says quietly. "It was never about the goods." # interject:kael>=0
}

-> floor

=== press_shard ===
# speaker:Narrator
# background:Council Hall

You set the fragment down. It is small, and it is cut, and it sings at a pitch the chamber's own wards answer.

Every ward-mark on the walls flickers once, in time with it.

"That is fresh stone," a councillor says, and her voice has gone thin. "Weeks old. Somebody has been *quarrying* the containment."

{woundrootHarnessed:
  Hallern looks at the fragment, then at you, and recalculates who in this room is dangerous.
}

~ hallernRattled = true
-> floor

=== hallern_speaks ===
# speaker:Hallern
# background:Council Hall

He spreads his hands like a man distributing reason.

"Fear came to this valley on its own. I did not invent it. I priced it. Every contract I signed was one a frightened farmer *asked* me for, and every seizure was lawful under emergency mandate."

{hallernRattled:
  "And if the road was theatre," he adds, a half-beat too late, "prove I wrote the play."
- else:
  "You want a villain," he finishes. "I'm a service."
}

* [Note that he priced a fear he needed to keep supplied.] # choiceId:tr_hallern_retort # do:skill.insight+1 # do:disposition.clever+1
  ~ hallernRattled = true
  ~ pressure = pressure + 1
  -> floor

* [Say nothing. Let the room sit with it.] # choiceId:tr_hallern_silence # do:disposition.stoic+1
  -> floor

=== verdict ===
# speaker:Captain Aldara
# background:Council Hall

The elder looks at you.

"Outsider. Courier. Witness. Whatever you are — tell us what justice looks like."

{pressure >= 2:
  Aldara adds, not quite quietly: "Whatever you say now, this council will have to write down."
}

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

* {pressure >= 2 && hallernRattled} [Hand the verdict to the valley: let the well decide, with the whole record read out.] # choiceId:tr_public_verdict # do:flag.publicVerdict=true # do:flag.exposedCorruption=true # do:faction.emberguard+5 # do:disposition.diplomatic+1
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
{pressure >= 2:
  Because you made them hear it all, the minutes are too detailed to soften later. That detail will be inconvenient for somebody every year from now on.
}

Aldara listens to it all without expression, then exhales.

"The road will talk about this," she says. "Some of that talk will be true. Most of it will be useful."

She slides a stamped chit across the table.

"Your receipt. Not for being brave. For making Thornwall more governable than it deserves to be."

Then, quieter: "Meren's waiting at the gate. That usually means someone's leaving."

* [Take the receipt. Mark the gate on your map.] # choiceId:tr_depart # do:flag.villageQuestComplete=true # do:flag.village-quest-completed=true # do:flag.councilVerdictDelivered=true # do:flag.tutorialStage=resolution # do:skillPoints+3 # do:quest.village-investigation=complete # do:scene.tutorial-ending=true # do:scene.thornwall-village=true # nextScene:worldmap
  -> END
