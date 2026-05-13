// Thornwall — Emberlight Forge (Ink)
// Local interaction scene reachable via the world map only.

VAR bg = "Outlander"

=== start ===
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

* [Step away and open your map.] # choiceId:tw_forge_back # nextScene:worldmap
  -> END

=== forge_more ===
# speaker:Blacksmith

“Fragments?” the smith repeats, like it’s a dirty word.

“People call them shards because it makes them sound like treasure,” they say. “But most shards are just broken promises that still remember how to bite.”

They nod at the palisade.

“Thornwall’s holding. Barely. If the Concord wants this place alive, they’ll send more than paper.”

* [Step away and open your map.] # choiceId:tw_forge_back_from_more # nextScene:worldmap
  -> END
