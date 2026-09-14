// Village Investigation (Ink) — RISING ACTION of the Thornwall tutorial arc.
//
// Arc position:
//   beginning  : prologue + arrival + registry (embervale_main, thornwall_hub)
//   rising     : THIS FILE — evidence, pressure, and the lead that points north
//   climax     : the-woundroot (fortress + guardian combat)
//   falling    : thornwall-reckoning (the council answers for it)
//   resolution : tutorial-ending (the road out)
//
// Conventions:
//  - Every player choice includes a stable #choiceId:<id> tag.
//  - Requirements use #req:... tags.
//  - Consequences use #do:... tags.
//  - Quest ops: #do:quest.<questId>=start:<stage> | advance:<stage> | complete

VAR bg = "Outlander"
VAR skill_insight = 10
VAR skill_charm = 10
VAR skill_steel = 10
VAR kaelJoined = false

=== start ===
# speaker:Captain Aldara
# background:Thornwall Hall

"You’re the courier," Aldara says, like that fact is both credential and warning.

She doesn’t offer a handshake. She offers a ledger slate—empty, waiting.

"Northern road," she continues. "Caravans hit at dusk. Survivors swear the attackers shimmer like heat over stone, and the strikes leave crystal scars in the dirt."

"I don’t need a hero. I need a witness who can tell the difference between fear and a pattern. And I need something I can *write down*."

* [Accept the investigation.] # choiceId:vi_accept # do:flag.acceptedVillageQuest=true # do:flag.tutorialStage=rising # do:faction.emberguard+10 # do:quest.village-investigation=start:investigation
  -> investigation

* [Ask what the charter station will pay for admissible proof.] # choiceId:vi_negotiate # do:skill.charm+1 # do:flag.negotiatedPayment=true # do:flag.tutorialStage=rising # do:quest.village-investigation=start:investigation
  -> investigation

* [Decline. Open your map and choose where to go instead.] # choiceId:vi_decline # do:morality-1 # do:scene.thornwall-village=true # nextScene:worldmap
  -> END

=== investigation ===
# speaker:Narrator
# background:Thornwall

Thornwall gives you three ways to gather truth. None of them are clean.

If Aldara wants this to matter, you’ll need at least **two** pieces of evidence that agree with each other.

* [Interview caravan survivors. Get testimony that holds up under repeat telling.] # choiceId:vi_witnesses # req:flag.villageQuestEvidenceWitness!=true # do:skill.charm+2 # do:flag.villageQuestEvidenceWitness=true # do:flag.villageQuestEvidenceCount+1
  -> ev_witnesses

* [Walk the northern road and read the tracks. Find what the fear missed.] # choiceId:vi_tracks # req:flag.villageQuestEvidenceTracks!=true # do:skill.insight+2 # do:flag.villageQuestEvidenceTracks=true # do:flag.villageQuestEvidenceCount+1
  -> ev_tracks

* [Study the crystal scars. Learn what kind of ward-fragment makes that pattern.] # choiceId:vi_scars # req:flag.villageQuestEvidenceCorruption!=true # do:skill.insight+1 # do:skill.arcana+2 # do:flag.villageQuestEvidenceCorruption=true # do:flag.villageQuestEvidenceCount+1
  -> ev_scars

* [Lay the evidence in front of Aldara.] # choiceId:vi_return_with_evidence # req:flag.villageQuestEvidenceCount>=2 # do:quest.village-investigation=advance:discovery
  -> discovery

* [Step away and open your map of Thornwall Valley.] # choiceId:vi_back_to_thornwall # do:scene.thornwall-village=true # nextScene:worldmap
  -> END

=== ev_witnesses ===
# speaker:Narrator
# background:Thornwall

You take the survivors one at a time, and you ask them the same three questions in different orders.

Fear tells a different story every time. These people don’t. The shimmer always comes from the ridge side of the road. The attackers always break off *before* the goods are taken.

"They weren’t robbing us," an old drover says, and looks ashamed of how obvious it sounds out loud. "They were putting on a play."

-> investigation

=== ev_tracks ===
# speaker:Narrator
# background:Thornwall

The northern road keeps its receipts in mud.

Boot prints, not claw marks. Spaced for a disciplined line, not a feeding frenzy. And every set withdraws uphill, toward the ridge trail that climbs to the Woundroot.

Someone walked down here to be terrifying, and then walked home.

-> investigation

=== ev_scars ===
# speaker:Narrator
# background:Thornwall

The crystal scars aren’t growth. They’re *residue*.

A ward fragment burns this way when it’s fed an oath it was never meant to swallow, and the fragments in this dirt are young—cut weeks ago, not centuries.

There is exactly one place in this valley still bleeding wardstone fresh enough to cut.

-> investigation

=== discovery ===
# speaker:Captain Aldara
# background:Thornwall Hall

You lay it out and Aldara writes it down, which is how Thornwall admits something is real.

The shimmer is a cheap ward trick. The attacks are theatre. The profit is in the aftermath: protection contracts, emergency writs, harvests seized as hazard.

"Names I can guess," Aldara says. "Half this council has been very calm about a crisis they keep voting on."

She taps the slate once.

"But a staged attack needs fresh wardstone, and fresh wardstone in this valley comes from one wound. If I march on the council with testimony alone, they bury me in procedure. Bring me the *source*—and then they can’t argue about what happened, only about what to do."

{kaelJoined:
  "The ridge trail," Kael says quietly. "That’s not a walk. That’s a decision." # interject:kael>=0
}

* [Take the ridge trail to the Woundroot Fortress. Mark it on your map.] # choiceId:vi_take_lead_woundroot # do:flag.woundrootLeadConfirmed=true # do:flag.knownWoundrootLocation=true # do:flag.woundrootMarked=true # do:flag.tutorialStage=climax # do:scene.the-woundroot=true # do:quest.village-investigation=advance:choice # do:quest.woundroot-quest=start:investigation # nextScene:worldmap
  -> END

* [Ask who profits most if the road stays frightened.] # choiceId:vi_ask_who_profits # req:flag.namedTheProfiteers!=true # do:flag.namedTheProfiteers=true # do:skill.insight+1
  -> profiteers

=== profiteers ===
# speaker:Captain Aldara
# background:Thornwall Hall

"Hallern," Aldara says. "Charter factor. Signs the protection contracts and the hazard seizures with the same hand."

"He isn’t a monster. That’s the problem. He’s a man who found a legal way to be paid for other people’s fear, and he'll keep finding it until the record says otherwise."

She looks at the door like the valley is standing behind it.

"Bring me the source. Then we hold a council he can’t adjourn."

* [Take the ridge trail to the Woundroot Fortress. Mark it on your map.] # choiceId:vi_take_lead_after_profiteers # do:flag.woundrootLeadConfirmed=true # do:flag.knownWoundrootLocation=true # do:flag.woundrootMarked=true # do:flag.tutorialStage=climax # do:scene.the-woundroot=true # do:quest.village-investigation=advance:choice # do:quest.woundroot-quest=start:investigation # nextScene:worldmap
  -> END
