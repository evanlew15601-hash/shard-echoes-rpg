// Act I Opening (Ink)
// Crown & Concord begins here.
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

=== start ===
#speaker:Narrator

The road beyond Thornwall tastes different.

Not safer. Not freer. Just *wider*—as if the valley’s palisade was the last place the world still agreed on what a border meant.

You have a receipt in your pocket, a map in your pack, and a memory shaped like a missing name.

Someone in Concord Hall wrote you into a ledger.

Now the world will decide whether the ink holds.

{kaelJoined:
  "Stay close," Kael says, not as comfort but as procedure. "The moment you leave the charter’s shadow, people start inventing reasons to stop you." #interject:kael>=0
}

{lyraJoined:
  Lyra walks like she’s listening to the ground for lies. "Routes are habits," she murmurs. "After the Echo, some habits turned predatory." #interject:lyra>=0
}

Ahead, the Royal Road climbs toward the north gate.

Behind you, Thornwall’s lanterns shrink until they’re just another argument left on someone else’s tongue.

* [Head for the Royal Road North.] #choiceId:act1_head_north #do:flag.act1ChoseNorth=true #nextScene:north-gate
  -> END

* [Open the map and choose your first destination.] #choiceId:act1_open_map #nextScene:worldmap
  -> END

* [Return to Thornwall. One more conversation might be the difference between rumor and record.] #choiceId:act1_return_thornwall #nextScene:thornwall-village
  -> END
