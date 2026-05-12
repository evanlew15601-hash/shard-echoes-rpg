// Companion: Kael (Ink)
// A short companion scene reachable once Kael has joined.
//
// Conventions:
//  - Every player choice includes a stable #choiceId:<id> tag.
//  - Requirements use #req:... tags.
//  - Consequences use #do:... tags.

VAR bg = "Outlander"
VAR skill_insight = 10
VAR skill_charm = 10
VAR skill_steel = 10

=== start ===
# speaker:Narrator

The Weathered Stag is loud in the way frightened places pretend to be alive.

In the back corner, Kael sits with his cloak unpinned and his gauntlets off. His hands are steady. His eyes are not.

When he notices you, he lifts his chin—acknowledgment first, gratitude second.

"You didn’t have to check," he says. "But you did. That matters."

-> kael_menu

=== kael_menu ===
# speaker:Narrator

* [Ask how he’s holding up after the crash and the road.] # choiceId:ck_ask_after_woundroot # do:companion.kael+5 # do:approval.kael+1
  -> kael_after

* [Ask what the charter station will write down about what happened.] # choiceId:ck_ask_receipt # do:skill.insight+1
  -> kael_receipt

* [Ask him to show you Emberguard hand-signs for patrols.] # choiceId:ck_ask_signs # req:approval.kael>=5 # do:skill.stealth+1 # do:flag.kaelTaughtSignals=true
  -> kael_signs

* [Tell him you’re not interested in politics. You just want the road to behave again.] # choiceId:ck_no_politics # do:morality+1
  -> kael_no_politics

* [Leave him to his rest. Open your map.] # choiceId:ck_back_to_thornwall # do:scene.thornwall-village=true # nextScene:worldmap
  -> END

=== kael_after ===
# speaker:Kael
# background:Weathered Stag

Kael looks down at his palms as if checking they still belong to him.

"The ward at Woundroot judges," he says. "Not for *sin*. For consistency. If you can’t keep your own story straight, it pushes you out."

He taps the table once.

"That’s why people are afraid of it," Kael adds. "A judge that doesn’t care who you know."

He breathes out slowly.

"I’ve been consistent for a long time," he adds. "But the Echo makes liars of roads. And roads make liars of people."

* [Say you’ll keep your story straight—for both of you.] # choiceId:ck_promise_story # do:companion.kael+10 # do:flag.kaelBonded=true # do:approval.kael+3
  -> kael_close

* [Say the Concord can write whatever it wants; you’ll write your own truth.] # choiceId:ck_reject_record # do:faction.emberguard-1 # do:morality-1 # do:approval.kael-3
  -> kael_close

=== kael_signs ===
# speaker:Kael
# background:Weathered Stag

Kael pauses, as if deciding whether teaching you is charity or strategy.

He sets his hand on the table and moves his fingers in small, precise angles.

"Two taps means *hold*," he says. "Three means *fall back*. Open palm is *civilian*—a reminder to keep your blade down unless you want a charter hearing."

You mirror the motions until they feel less like performance and more like language.

"Don’t use them to play soldier," Kael adds. "Use them to keep people alive when the shouting starts."

* [Return to the table.] # choiceId:ck_back_from_signs
  -> kael_menu

=== kael_receipt ===
# speaker:Kael
# background:Weathered Stag

"They’ll write down what they can prosecute," Kael says.

"If you sealed it, they’ll call you responsible. If you didn’t, they’ll call you negligent. If you learned something useful, they’ll call it Concord property." He gives a humorless smile.

"Receipts don’t exist to remember," he adds. "They exist to prove someone *had permission*."

* [Ask who in Thornwall benefits from permission being scarce.] # choiceId:ck_ask_benefits # do:skill.charm+1
  -> kael_benefits

* [Let it go. You came to check on him, not start another argument.] # choiceId:ck_drop_topic # do:morality+1
  -> kael_close

=== kael_benefits ===
# speaker:Kael
# background:Weathered Stag

"Everyone with a seal," he says.

He nods toward the front room where a broker is laughing too loudly.

"And everyone who can sell you the feeling of safety," Kael adds. "Even if the safety is only paper."

* [Return to the table.] # choiceId:ck_back_from_benefits
  -> kael_close

=== kael_no_politics ===
# speaker:Kael
# background:Weathered Stag

Kael studies you for a beat.

"That’s what everyone says," he replies. "And then someone asks why they should let you through the gate."

He softens, just slightly.

"Still," he says. "Wanting the road to behave is not a small thing anymore."

* [Nod. That’s enough.] # choiceId:ck_nod
  -> kael_close

=== kael_close ===
# speaker:Narrator

Kael shifts, letting his shoulders drop an inch.

"If we’re doing this," he says quietly, "we do it with witnesses. Not because I like the Concord. Because I don’t trust what fills the gap when nobody is watching."

He reaches into his pouch and pushes a folded scrap of paper across the table.

A crude sketch of Thornwall’s valley routes. Two marks are circled.

"If you get a chance," Kael says, "find out which of those routes the ward-lattice forgot first. That’ll tell us who’s lying about the Echo."

* [Take the sketch and open your map.] # choiceId:ck_take_sketch # do:flag.kaelGaveRouteSketch=true # do:codex.concord-hall=true # do:scene.thornwall-village=true # nextScene:worldmap
  -> END
