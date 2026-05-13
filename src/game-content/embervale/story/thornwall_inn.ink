// Thornwall — The Weathered Stag (Ink)
// Local interaction scene reachable via the world map only.

VAR bg = "Outlander"

=== start ===
# speaker:Innkeeper
# background:Weathered Stag

The Weathered Stag is crowded with the kind of people who never admit they’re afraid.

An innkeeper with a scarred knuckle-polish wipes a cup that will never be clean again.

“New face,” they say. “Registry mark on your paper. That means you’re either brave, stupid, or sponsored.”

They lean in, lowering their voice.

“Word is the Concord’s sending another justiciar. Word is also that the last one never made it past the north gate. Pick which rumor you like and pay for it.”

* [Buy a drink and ask who benefits from the fear.] # choiceId:tw_inn_ask_benefit # do:skill.insight+1
  -> inn_more

* [Keep it polite. Ask about safe beds and safer routes.] # choiceId:tw_inn_ask_routes # do:skill.charm+1
  -> inn_more

* [Step out and open your map.] # choiceId:tw_inn_back # nextScene:worldmap
  -> END

=== inn_more ===
# speaker:Innkeeper

The innkeeper shrugs.

“Everyone benefits,” they say. “Until they don’t. The Iron Pact sells protection. The Choir sells interpretation. The Throne sells debt. Thornwall sells receipts.”

“And you?” you ask.

They smile without warmth.

“I sell a place to argue where the knives stay sheathed,” they say. “Most nights.”

* [Step out and open your map.] # choiceId:tw_inn_back_from_more # nextScene:worldmap
  -> END
