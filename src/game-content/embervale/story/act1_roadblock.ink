// Act I — Roadblock / Checkpoint (Ink)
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

=== start ===
# speaker:Narrator
# background:Royal Road Checkpoint

The barricade is not built to stop an army.

It’s built to stop *arguments* from becoming problems.

Carts turned on their sides. Iron spikes hammered into the road. A line of travelers held in place by paperwork and fatigue.

A Concord clerk sits at a folding desk under a tarp, ink-stained fingers moving faster than their eyes.

A soldier in grey lacquer steps into your path.

"Receipt," they say.

{kaelJoined:
  Kael’s hand hovers near his belt—not a threat, a habit. "Present it clean," he murmurs. "They’re not looking for truth. They’re looking for something they can file." # interject:kael>=0
}

{lyraJoined:
  Lyra’s gaze flicks to the treeline. "They’re watching the road," she whispers, "but the road isn’t the only thing that moves." # interject:lyra>=0
}

* [Hand over your receipt without speaking.] # choiceId:a1rb_present_silent # do:morality+1
  -> present

* [Ask what writ they’re enforcing—and who signed it.] # choiceId:a1rb_ask_writ # do:skill.insight+1
  -> present

* [Smile like this is normal. Make it easy for them to say "yes".] # choiceId:a1rb_make_it_easy # do:skill.charm+1
  -> present

=== present ===
# speaker:Narrator

The soldier takes the paper like it might bite.

They read the stamp, then the countersign, then the tiny clause printed at the bottom: a promise that the Concord will remember you, whether or not you survive.

The clerk makes a mark. The mark makes you real.

A shout ripples through the line.

Up-road, someone is arguing. Down-road, someone is crying. And between them, the air tightens—like a ward deciding whether to hold.

A runner stumbles out of the treeline, breath shredded.

"It’s on the ridge," they gasp. "Shard-touched. It’s coming down."

The checkpoint moves with the efficiency of fear.

"If it hits the line," the soldier says, "we lose the whole road."

* [Step forward. If the road is going to remember you, make it remember this.] # choiceId:a1rb_step_forward # do:flag.act1RoadblockCleared=true
  -> after

* [Hold back. Let the patrol do their job.] # choiceId:a1rb_hold_back # do:morality-1
  -> after

=== after ===
# speaker:Narrator

Steel rings. Voices sharpen. The line of travelers compresses into a single frightened organism.

Whatever comes down the ridge does not care about receipts.

But the people do.

And that, you realize, is what the Concord is really counting on.

A captain with a scar across one eyebrow turns to you.

"You," she says. "You’re moving north." It isn’t a question.

"If you see anything that looks like *a justiciar’s caravan that forgot how to arrive*, you bring word back." Her tone stays flat. "We’re missing someone who should not be missing." 

She presses a wax-sealed chit into your palm.

"Writline token," she says. "It gets you past the next check. Don’t make me regret giving it to a stranger." 

* [Continue up the Royal Road.] # choiceId:a1rb_continue # do:flag.act1MandateReceived=true # nextScene:act1-crossroads
  -> END
