// Companion: Lyra (Ink)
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

You follow a half-seen path beyond Thornwall’s palisade.

The trees here look ordinary until you watch them too long. Then you notice the way their shadows avoid one patch of ground, like a story refusing a page.

A woman steps out of that avoidance.

She doesn’t threaten you. She simply exists in a way that makes threat unnecessary.

"Turn around," she says. "Or tell me why you shouldn’t."

* [Introduce yourself and show your Thornwall receipt.] # choiceId:cl_show_receipt # do:skill.charm+1
  -> lyra_receipt

* [Ask what’s wrong with the grove.] # choiceId:cl_ask_grove # do:skill.insight+1
  -> lyra_grove

* [Say you’re looking for someone who understands wards.] # choiceId:cl_ask_wards
  -> lyra_wards

* [Leave the grove and open your map.] # choiceId:cl_leave # do:scene.thornwall-village=true # nextScene:worldmap
  -> END

=== lyra_receipt ===
# speaker:Lyra
# background:Outer Grove

Lyra takes the paper between two fingers, careful not to smudge the ink as if ink were contagious.

"Receipts prove you existed in a room," she says. "They don’t prove you exist out here."

She hands it back.

"But it’s better than a blade," she admits. "Most people come with those."

* [Ask her name.] # choiceId:cl_ask_name
  -> lyra_name

* [Ask what she’s guarding.] # choiceId:cl_ask_guarding
  -> lyra_grove

=== lyra_name ===
# speaker:Lyra
# background:Outer Grove

"Lyra," she says. "I watch the places where the wards lie to themselves."

She studies your eyes like a physician studies a wound.

"You’ve been near a break," she adds. "The kind that hums."

* [Say you’ve seen Woundroot.] # choiceId:cl_seen_woundroot # do:flag.toldLyraAboutWoundroot=true
  -> lyra_woundroot

* [Don’t answer. Ask what she needs.] # choiceId:cl_what_need
  -> lyra_wards

=== lyra_woundroot ===
# speaker:Lyra
# background:Outer Grove

Lyra’s expression tightens.

"Then you know why I’m here," she says. "People think the Echo is a single event. It isn’t. It’s a habit."

She looks past you, listening.

"Every habit has a pattern," she adds. "If we find it, we can interrupt it."

-> lyra_wards

=== lyra_grove ===
# speaker:Lyra
# background:Outer Grove

"A seam," Lyra says. "Not a hole. A seam. The Concord likes hard borders; the world doesn’t agree."

She crouches and brushes away leaf litter.

A thin line of shardglass runs through the soil—almost invisible, except where it catches light that isn’t there.

"It’s not growing," she says. "It’s remembering."

* [Offer to help stabilize the seam.] # choiceId:cl_help_seam # do:flag.lyraHelpedSeam=true # do:faction.scaledchoir+3 # do:approval.lyra+2
  -> lyra_help

* [Ask who has been tampering with the wards.] # choiceId:cl_who_tampering
  -> lyra_who

=== lyra_wards ===
# speaker:Lyra
# background:Outer Grove

"I can teach you how to notice the lie before it becomes a tear," she says.

"But I won’t do it for free. Not coin. Cost." She nods toward the seam. "Attention. Patience. The kind of discipline people stop practicing when the Concord gives them a stamped excuse."

* [Listen, and repeat her phrasing back until it fits your mouth.] # choiceId:cl_learn_listening # req:skill.insight>=20 # do:skill.insight+2 # do:flag.lyraTaughtWardListening=true
  -> lyra_offer

* [Admit you don’t have that kind of focus yet.] # choiceId:cl_admit_focus # do:morality+1
  -> lyra_offer

* [Say you’ll pay her in favors, not patience.] # choiceId:cl_offer_favors # do:morality-1
  -> lyra_offer

=== lyra_help ===
# speaker:Lyra
# background:Outer Grove

Lyra watches how you approach the seam.

"No sudden movements," she says. "That line isn’t a snake. It’s a memory. Memories bite when startled."

You move slowly. You breathe. You let your attention settle like dust.

The shardglass line dulls, just slightly.

Lyra nods once.

"Good," she says. "You didn’t try to win. You tried to *understand*."

-> lyra_offer

=== lyra_who ===
# speaker:Lyra
# background:Outer Grove

"Three answers," Lyra says. "Pick the one that hurts you least."

"The Iron Pact blames the Concord and calls theft a correction. The Ember Throne calls silence a policy. The Court calls it all a song and expects the roots to forgive." She tilts her head. "And some people just want to sell shards." 

"In a contested world," she adds, "profit is its own religion."

* [Ask if she’ll walk back with you—just to talk.] # choiceId:cl_invite_walk # do:companion.lyra=join # do:flag.lyraJoined=true
  -> lyra_joined

* [Thank her and open your map to head back.] # choiceId:cl_return_without_join # do:scene.thornwall-village=true # nextScene:worldmap
  -> END

=== lyra_offer ===
# speaker:Lyra
# background:Outer Grove

Lyra stands.

"If you keep showing up where the world is fraying, you’ll need someone who can read the threads," she says. "I can do that."

"And if you keep showing up with receipts," she adds, "you’ll need someone who can tell you when they’re being used as a leash."

* [Ask her to travel with you.] # choiceId:cl_ask_join # do:companion.lyra=join # do:flag.lyraJoined=true # do:approval.lyra+3
  -> lyra_joined

* [Say you work alone—for now. Open your map.] # choiceId:cl_decline_join # do:flag.lyraDeclined=true # do:scene.thornwall-village=true # nextScene:worldmap
  -> END

=== lyra_joined ===
# speaker:Narrator

Lyra doesn’t smile. She simply steps into place at your side, like a shadow remembering where it belongs.

"We go back through the gate," she says. "I want to see who watches you when they think you’re not looking." 

* [Set out with Lyra. Open your map.] # choiceId:cl_return_with_lyra # do:codex.verdant-court=true # do:scene.thornwall-village=true # nextScene:worldmap
  -> END
