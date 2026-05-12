// Village Investigation (Ink)
// Replaces the old YAML multi-phase tutorial quest with an Ink-first flow.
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

=== start ===
# speaker:Captain Aldara
# background:Thornwall Hall

"You’re the courier," Aldara says, like that fact is both credential and warning.

She doesn’t offer a handshake. She offers a ledger slate—empty, waiting.

"Northern road," she continues. "Caravans hit at dusk. Survivors swear the attackers shimmer like heat over stone, and the strikes leave crystal scars in the dirt."

"I don’t need a hero. I need a witness who can tell the difference between fear and a pattern. And I need something I can *write down*."

* [Accept the investigation.] # choiceId:vi_accept # do:flag.acceptedVillageQuest=true # do:faction.emberguard+10 # do:quest.village-investigation=start:investigation
  -> investigation

* [Ask what the charter station will pay for admissible proof.] # choiceId:vi_negotiate # do:skill.charm+1 # do:flag.negotiatedPayment=true # do:quest.village-investigation=start:investigation
  -> investigation

* [Decline. Open your map and choose where to go instead.] # choiceId:vi_decline # do:morality-1 # do:scene.thornwall-village=true # nextScene:worldmap
  -> END

=== investigation ===
# speaker:Narrator
# background:Thornwall

Thornwall gives you three ways to gather truth. None of them are clean.

If Aldara wants this to matter, you’ll need at least **two** pieces of evidence that agree with each other.

* [Interview caravan survivors. Get testimony that holds up under repeat telling.] # choiceId:vi_witnesses # req:flag.villageQuestEvidenceWitness!=true # do:skill.charm+2 # do:flag.villageQuestEvidenceWitness=true # do:flag.villageQuestEvidenceCount+1
  -> investigation

* [Walk the northern road and read the tracks. Find what the fear missed.] # choiceId:vi_tracks # req:flag.villageQuestEvidenceTracks!=true # do:skill.insight+2 # do:flag.villageQuestEvidenceTracks=true # do:flag.villageQuestEvidenceCount+1
  -> investigation

* [Study the crystal scars. Learn what kind of ward-fragment makes that pattern.] # choiceId:vi_scars # req:flag.villageQuestEvidenceCorruption!=true # do:skill.insight+1 # do:skill.arcana+2 # do:flag.villageQuestEvidenceCorruption=true # do:flag.villageQuestEvidenceCount+1
  -> investigation

* [Return to Aldara with evidence that agrees.] # choiceId:vi_return_with_evidence # req:flag.villageQuestEvidenceCount>=2 # do:quest.village-investigation=advance:discovery
  -> discovery

* [Step away and open your map of Thornwall Valley.] # choiceId:vi_back_to_thornwall # do:scene.thornwall-village=true # nextScene:worldmap
  -> END

=== discovery ===
# speaker:Narrator
# background:Thornwall

Your evidence points inward.

The scars aren’t random. The footwork isn’t desperate. The "shimmer" is a cheap ward trick: a fragment fed an oath it was never meant to swallow.

Someone in Thornwall is staging attacks to sell protection, seize goods under emergency writ, and keep everyone too frightened to ask who benefits.

Aldara’s jaw tightens when you lay it out.

"So," she says, "we choose what kind of truth Thornwall can survive." 

* [Confront the conspirators publicly—force them into the record.] # choiceId:vi_confront_public # do:flag.confrontedDirectly=true # do:quest.village-investigation=advance:choice
  -> choice

* [Gather irrefutable proof first. Make it impossible for them to deny without looking guilty.] # choiceId:vi_gather_proof # do:flag.gatheredSecretEvidence=true # do:quest.village-investigation=advance:choice
  -> choice

* [Try to resolve it quietly. Spare Thornwall the spectacle, spare the road the backlash.] # choiceId:vi_quiet_resolution # do:flag.negotiatedPeacefully=true # do:quest.village-investigation=advance:choice
  -> choice

=== choice ===
# speaker:Village Elder
# background:Council Hall

The council chamber is too small for the fear it contains.

You present what you’ve found. They present their excuses. The room fills with the Concord’s oldest question: *who is allowed to say what happened?*

The elder looks at you.

"Outsider," they say. "Courier. Witness. Whatever you are—tell us what justice looks like."

* [Demand open justice: name names, publish the proof, and let the road see the consequence.] # choiceId:vi_open_justice # do:flag.exposedCorruption=true
  -> resolution

* [Offer redemption: restitution, ward-work, and a living penance under watch.] # choiceId:vi_redemption # do:flag.offeredRedemption=true # do:morality+1
  -> resolution

* [Demand compensation: if they profited from fear, they can pay to repair what they broke.] # choiceId:vi_compensation # do:flag.demandedCompensation=true # do:morality-1
  -> resolution

=== resolution ===
# speaker:Captain Aldara
# background:Thornwall Hall

Aldara listens to the council’s decision without expression.

When it’s done, she exhales.

"The road will talk about this," she says. "Some of that talk will be true. Most of it will be useful." 

She slides a stamped chit across the table.

"Your receipt," she says. "Not for being brave. For making Thornwall more governable than it deserves to be." 

* [Take the receipt and open your map to choose what comes next.] # choiceId:vi_depart # do:flag.villageQuestComplete=true # do:flag.village-quest-completed=true # do:skillPoints+3 # do:quest.village-investigation=complete # do:scene.tutorial-ending=true # do:scene.thornwall-village=true # nextScene:worldmap
  -> END
