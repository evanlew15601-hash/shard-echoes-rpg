// Embervale / Crown & Concord
// Episode 1 starter (Ink)
//
// Engine-facing conventions used in this file:
//  - Every player choice includes a stable #choiceId:<id> tag.
//  - Optional visibility gates include #req:... tags and are also enforced
//    in Ink with conditional choice syntax.
//  - Outcome hooks include #do:... tags (host-side consequences).
//
// Suggested host variables (defaults provided for standalone play):
// bg mirrors GameState.background.
VAR bg = "Outlander"            // FallenNoble | Outlander | Oracle | Blacksmith
VAR skill_insight = 10          // 0-100
VAR skill_charm = 10            // 0-100
VAR skill_steel = 10            // 0-100 (mirrors combat)

// Local story state (Ink-side). Host may mirror these via #do tags.
VAR opened_packet = false
VAR promised_kael = false
VAR spoke_concord_clause = false
VAR suspected_iron_pact = false
VAR suspected_verdant_court = false
VAR suspected_ember_throne = false
VAR took_time_for_others = false

=== start ===
-> prologue_wake

=== prologue_wake ===
Ash in your mouth. Cold in your bones.

You come awake on your side amid blackened grass and glassy stone. A shallow furrow in the earth shows where something—*you*—slid after the night’s violence. Above, the sky is a bruised slate, as if the world never quite remembered how to be morning.

The last clear memory is a sound like a bell struck underwater, followed by a bloom of violet light splitting the horizon.

The Sundering Echo.

Your hands find your satchel by instinct. The leather is scorched, the strap half-melted, but it’s still buckled to you. When you try to stand, your knees argue.

A courier’s work is mostly footsteps and silence. This silence feels… wrong. Too wide.

* [Check your satchel for the delivery.] # choiceId:ev_ep1_wake_check_satchel
  -> prologue_packet

* [Search the ground for signs of what happened.] # choiceId:ev_ep1_wake_search_ground
  -> prologue_signs

* [Call out—see if anyone answers.] # choiceId:ev_ep1_wake_call_out
  -> prologue_call

=== prologue_signs ===
The ash is older than it should be. It cakes your fingers like flour.

A circle of faintly luminous fractures spreads from a stone a few paces away—hairline cracks in a pattern that hurts to follow with the eye. You’ve seen ward-scribing before. This is not that.

A scrap of cloth flutters from a thorn bush. It might have been a banner once, but the dye is bled out as if the color itself was taken.

You look for tracks and find only scuffs that seem to begin mid-step.

Whatever the Echo did, it did it *to* movement.

-> prologue_packet

=== prologue_call ===
Your voice comes out hoarse, a stranger’s rasp.

“Hello?”

For a moment there is only wind, pushing ash across stone like slow water.

Then a reply—distant, clipped.

“Hold! Don’t move.”

Footsteps, careful and quick.

-> prologue_packet

=== prologue_packet ===
Inside the satchel is a sealed packet, wrapped in oilcloth and bound with black twine.

It is heavier than it should be for parchment. The wax seal is intact: a crown above a set of scales, impressed so sharply you could cut a finger on the edges. Under the wax, a second mark is pressed into the cloth—a simple ember-stroke, the kind of signet you’d expect from the Ember Throne’s lesser registrars.

You stare at it and feel the shape of memory around an absence. A route. A name. A reason.

Missing.

You find your own hand-written waybill folded into the packet’s lashings. The ink is smeared, as if damp fingers tried to erase it.

Destination: **Thornwall Charter Station**.

Authority: **Concord Hall**.

Mandate: **Deliver sealed. Witness receipt.**

Your throat tightens. The words *Deliver sealed* feel like a hand on the back of your neck.

* [Keep the packet sealed. Whatever happened, the mandate stands.] # choiceId:ev_ep1_packet_keep_sealed # do:morality+2 # do:faction.scaledchoir+1 # do:flag.packetSealed=true
  -> kael_arrives

* [Slip a fingernail under the wax. You deserve to know what you’re carrying.] # choiceId:ev_ep1_packet_open # do:morality-2 # do:flag.openedPacket=true
  ~ opened_packet = true
  -> packet_opened

* {skill_insight >= 10} [Study the seal and bindings first—look for tampering without breaking it.] # choiceId:ev_ep1_packet_insight_check # req:skill.insight>=10 # do:skill.insight+1
  -> packet_insight

=== packet_insight ===
The oilcloth isn’t just waterproof; it’s treated with ash-salt, the kind used to keep scent off documents in contested courts.

The wax has a tiny ripple along one edge where it cooled too fast. Not broken—*stressed*.

And the twine… it’s doubled back in a knot you’ve seen before on Concord Hall dispatches. A courier’s knot that can be untied and re-tied without leaving fray.

Someone with practice could have opened this without your noticing.

The thought sits in your gut like a stone.

-> kael_arrives

=== packet_opened ===
You break the wax.

The sound is small. It still feels like it carries.

Inside is not a letter, not exactly. A thin slate of dark glass, wrapped in linen, and a single folded sheet stamped with Concord Hall’s ledger mark.

The sheet is deliberately plain:

**To the Thornwall Charter Station.**

**Register the bearer. Hold the slate in lock until a Concord Justiciar arrives.**

No name. No signature.

Only at the bottom, in a different hand, a note:

*If the Echo took your memory, don’t let it take your choice.*

You swallow.

You rewrap the glass-slate, clumsier than whoever packed it.

-> kael_arrives

=== kael_arrives ===
A figure crests the rise to your left, outlined against the bruised sky. He wears a traveling cloak pinned with a dull ember-sig—Emberguard. Not a full soldier’s kit, but the lean gear of a scout: bow, short blade, and a coil of cord at the hip.

He stops at speaking distance, eyes scanning the field before they settle on you and—quick as a blink—on the packet.

“Easy,” he says. “Hands where I can see them.”

He doesn’t sound cruel. He sounds tired, and trained.

“I’m Kael,” he adds, as if a name can make a weapon less sharp. “Emberguard scout, seconded to Thornwall under charter. You’re alive after the Echo. That makes you either lucky, important… or both.”

His gaze returns to the seal—broken or unbroken, he notices the state of it like it matters.

“Who are you,” Kael says, “and whose mandate is that?”

* [Tell him you’re a courier under Concord Hall mandate, bound for Thornwall Charter Station.] # choiceId:ev_ep1_kael_truth # do:faction.scaledchoir+1 # do:faction.emberguard+1 # do:approval.kael+1
  -> kael_frames

* [Lie: say you found the packet in the ash and were bringing it somewhere safe.] # choiceId:ev_ep1_kael_lie # do:morality-1 # do:flag.liedToKael=true # do:approval.kael-2
  -> kael_lie

* [Refuse. Mandate or not, you don’t answer to a stranger with a bow.] # choiceId:ev_ep1_kael_refuse # do:morality-1 # do:faction.emberguard-1 # do:approval.kael-1
  -> kael_refuse

* {bg == "FallenNoble"} [Recite the Concord Hall courier clause—word for word.] # choiceId:ev_ep1_kael_concord_clause # req:bg=FallenNoble # do:faction.scaledchoir+1 # do:skill.charm+1 # do:approval.kael+2
  ~ spoke_concord_clause = true
  -> kael_clause

=== kael_lie ===
Kael’s eyes narrow the way a gate narrows—politely, but with intent.

“Found,” he repeats. “In an ash field that still hums.”

He studies you for a long beat.

“I don’t care about your pride,” he says finally. “I care about whether Thornwall has to burn because someone walked the wrong thing through the wrong door.”

He gestures with two fingers. “Try again.”

-> kael_frames

=== kael_refuse ===
Kael exhales through his nose.

“Then we’ll do this the hard way,” he says, and shifts his weight—ready, but not eager.

A courier’s satchel is not armor. You can feel that, very clearly.

Kael’s voice softens half a degree.

“I’m not Iron Pact,” he says. “I’m not here to take your goods and call it justice. I’m here because Thornwall’s charter says travelers get a chance to explain themselves before we decide what to do with them.”

“Speak,” he adds. “Or don’t. But Thornwall will still have its answer.”

-> kael_frames

=== kael_clause ===
The words come back as if you’ve always had them.

“By Concord Hall writ, a courier bearing sealed instruction is to be treated as a moving ledger: not to be hindered, not to be searched, not to be compelled beyond safe passage, unless under chartered arrest by a registrar or justiciar.”

Kael’s brows lift.

“You’re either who you say you are,” he says, “or you’re a very specific kind of liar.”

He nods once—acknowledgment, not surrender.

“Fine. I won’t touch the packet,” Kael says. “But I’ll walk you to Thornwall. That’s the charter’s balance.”

-> kael_frames

=== kael_frames ===
Kael keeps his hands visible as he speaks, an old habit from dealing with frightened people.

“Concord Hall’s already sent riders,” he says. “They want records, witnesses, a chain of custody. The Echo happened—everyone saw the sky split. No one agrees on what it *means*, and that’s where people start killing each other.”

He glances toward the horizon where the land dips into a grey valley.

“Thornwall is a charter station. A place where the Concord’s rules still have teeth, if you can call it that. We register travelers, seal goods, stamp routes. We keep the Iron Pact from calling every burned house a *necessary correction*. We keep the Verdant Court from claiming every strange bloom is a blessing. We keep the Ember Throne’s messengers from vanishing people for asking the wrong question.”

He says *Ember Throne* like a title you respect without trusting.

“And we keep out whatever crawled out after the Echo,” Kael adds.

A pause.

“I saw the light,” he says. “I heard the sound. Everyone did. But afterward… I watched a man swear he’d never touched shardglass in his life, while his hands were bleeding violet. I watched a child’s shadow run without her. So. Yes. The event is accepted. The cause and the effects?” Kael shakes his head. “Contested.”

He nods at your satchel.

“Whatever you’re carrying, it’s part of that contest.”

* [Ask Kael what Thornwall’s charter actually *requires* of you.] # choiceId:ev_ep1_kael_ask_charter
  -> charter_terms

* [Ask what the factions are saying about the Sundering Echo.] # choiceId:ev_ep1_kael_ask_factions # do:flag.heardOfIronPact=true # do:flag.heardOfVerdantCourt=true # do:flag.heardOfEmberThrone=true # do:codex.iron-pact=true # do:codex.verdant-court=true # do:codex.ember-throne=true
  -> factions_debate

* [Agree to go to Thornwall with him.] # choiceId:ev_ep1_kael_go_with # do:flag.promisedKael=true # do:faction.emberguard+2
  ~ promised_kael = true
  -> road_to_thornwall

* [Say you’ll reach Thornwall on your own. You don’t need an escort.] # choiceId:ev_ep1_kael_go_alone # do:faction.emberguard-1
  -> road_to_thornwall

=== charter_terms ===
“Charter station,” you say. “Not a fort, not a court. What does it demand?”

Kael’s mouth quirks.

“It demands paper,” he says. “And that people pretend paper matters even when the world is on fire.”

He ticks the points off on his fingers.

“Register your name and route. Submit to a brief ledger-scan for Echo sickness—don’t look at me like that; it’s mostly questions and a candle test. Declare any sealed goods under Concord writ. And if you’re carrying something stamped for Concord Hall, you hand it to the registrar and get a receipt.”

“And if I don’t?”

“Then Thornwall treats you like a hazard,” Kael says, simple as weather. “Not evil. Not guilty. Hazard.”

He watches you, then adds, quieter:

“After the Echo, people confuse hazard with heresy.”

-> kael_frames

=== factions_debate ===
Kael rubs at the bridge of his nose like the rumors give him a headache.

“The Iron Pact says the Echo was Concord Hall’s arrogance made visible,” he says. “That the Concord tried to bind what shouldn’t be bound—old oathfire, old crown-claims—and the binding snapped. They’re using it to justify ‘protective seizures.’”

He makes the phrase sound like a dirty trick.

“The Verdant Court says it was a corrective song,” Kael continues, “a wake-up call from the roots of the world. Some of them are trying to ‘harmonize’ the aftershocks with rituals. Some of them are just feeding people pretty stories while their fields fail.”

“And the Ember Throne?”

Kael’s eyes go distant.

“The Ember Throne says almost nothing,” he admits. “Which is its own kind of message. The throne’s registrars are still collecting taxes. The throne’s emissaries are still writing edicts. But no proclamation, no blame—only quiet hands closing around anything that looks like leverage.”

He looks at your satchel again.

“And Concord Hall,” Kael says, “wants the world to stay governable. That’s their faith.”

You can hear the unspoken question: *Is it yours?*

* [Say you think the Iron Pact is exploiting the chaos.] # choiceId:ev_ep1_factions_blame_ironpact # do:faction.emberguard-2 # do:flag.suspectedIronPact=true
  ~ suspected_iron_pact = true
  -> kael_reacts_blame

* [Say you’ve heard the Verdant Court had rituals near the Echo’s origin.] # choiceId:ev_ep1_factions_blame_verdant # do:faction.scaledchoir-2 # do:flag.suspectedVerdantCourt=true
  ~ suspected_verdant_court = true
  -> kael_reacts_blame

* [Say the Ember Throne benefits from confusion. Silence is a strategy.] # choiceId:ev_ep1_factions_blame_throne # do:faction.voidwalkers-2 # do:flag.suspectedEmberThrone=true
  ~ suspected_ember_throne = true
  -> kael_reacts_blame

* [Say you don’t know. The Echo happened; the rest is politics.] # choiceId:ev_ep1_factions_no_blame # do:morality+1
  -> kael_reacts_blame

=== kael_reacts_blame ===
Kael listens without interrupting.

When you finish, he nods once.

“Maybe,” he says. “Maybe all of them. Or maybe none.”

He gestures at the ash field behind you.

“The Echo doesn’t care what banners people wave at it,” Kael says. “But people *do*. And Thornwall’s job is to keep the arguments from turning into mass graves.”

He shoulders his pack and looks down the valley.

“Come on,” he says. “Before the next argument finds us.”

-> road_to_thornwall

=== road_to_thornwall ===
You and Kael take the old road south-east, where the stones still remember being a road.

Travel after the Echo has a rhythm: walk, listen, test the air for that faint metallic sweetness that means shardglass is near.

Kael keeps you on the higher ground. “The low places pool strange,” he explains. “Like fog.”

As you walk, the world offers small, sharp details: a burned milestone with Concord Hall’s seal cracked in half; a thicket of briars sprouting leaves the color of old copper; a stream running clear except where it passes beneath a fallen arch, where it turns briefly violet and then forgets.

Kael talks when you ask. When you don’t, he saves his breath.

* [Ask Kael what he thinks was in the packet—before he saw it.] # choiceId:ev_ep1_road_ask_packet
  -> road_packet_talk

* {opened_packet} [Tell Kael you broke the seal and saw a glass-slate inside.] # choiceId:ev_ep1_road_confess_opened # req:flag.openedPacket=true # do:morality+1 # do:faction.emberguard+1 # do:approval.kael+2
  -> road_confess

* [Walk in silence, focusing on the route and your own fractured memories.] # choiceId:ev_ep1_road_silence # do:flag.keptQuiet=true
  -> road_setpiece

=== road_packet_talk ===
Kael’s mouth tightens.

“I thought it was the usual,” he admits. “Supply writs. Muster orders. A Concord Hall reprimand for Thornwall taking ‘too many liberties’ with the ledger.”

He glances at you.

“But the way you were lying in that ash—like you’d been dropped there—made me think it was something else.”

“What?”

“A *key*,” Kael says. “Not metal. Information. Authority. Or… a story someone needs to be true.”

He pauses, then adds, careful:

“If the Concord wants the world to keep running, they’ll lock up any proof that it *can’t*.”

-> road_setpiece

=== road_confess ===
You tell him.

Not everything. Not the note. Not the way the slate felt heavy with a kind of attention.

But enough.

Kael’s expression doesn’t change much. That’s its own change.

“Thank you for saying it,” he answers after a moment. “If you’d lied and we’d reached Thornwall with a broken seal, the registrar would have assumed the worst. Now… we can at least be honest about the shape of the mistake.”

His gaze flicks to your satchel.

“Keep it wrapped,” Kael says. “No looking at it in open air. Charter stations have wards for a reason.”

-> road_setpiece

=== road_setpiece ===
Near noon, you find a cart on its side beside the road, one wheel missing. A man crouches by the axle, staring at his hands as if waiting for them to betray him.

Kael slows.

“Thornwall’s inside a day if we keep pace,” he says. Then, quieter: “But leaving people on the road is how valleys empty.”

The man looks up, eyes red-rimmed.

“I don’t want trouble,” he says quickly. “I’m under Verdant Court protection—my sister’s sworn to them. I’ve got charter papers. I just… the wheel cracked when the Echo rolled through. Like it decided it was done being a wheel.”

Kael studies the cart. The break is too clean.

* [Help him right the cart and drag it off the road.] # choiceId:ev_ep1_setpiece_help_cart # do:morality+2 # do:flag.helpedTraveler=true # do:approval.kael+2
  ~ took_time_for_others = true
  -> setpiece_help

* [Offer him water and directions, but keep moving.] # choiceId:ev_ep1_setpiece_offer_water # do:morality+1 # do:approval.kael+1
  -> setpiece_brief

* [Tell him to go to Thornwall and file under charter like everyone else. You can’t risk delay.] # choiceId:ev_ep1_setpiece_keep_moving # do:morality-1 # do:faction.scaledchoir+1 # do:approval.kael-2
  -> setpiece_leave

* {skill_steel >= 40} [Use a spare stake and cord to lash a temporary wheel-rim. It won’t last, but it might roll.] # choiceId:ev_ep1_setpiece_improvise_wheel # req:skill.combat>=40 # do:morality+2
  ~ took_time_for_others = true
  -> setpiece_improvise

=== setpiece_help ===
Between the two of you and Kael’s cord, you lever the cart upright. The man’s hands shake; he keeps glancing toward the ditch as if expecting something to climb out.

When it’s done, he presses his forehead to the wood.

“Thank you,” he whispers. “Everyone’s been arguing about why it happened. No one’s been *helping*.”

Kael turns that over like a coin.

“Helping is also an argument,” he says. “It says the world’s still worth the trouble.”

The man digs through a pouch and offers you a thin strip of green ribbon.

“Verdant Court token,” he says. “Not a favor. Just… a sign I’ll speak well of you.”

You tuck it away.

-> road_approach

=== setpiece_improvise ===
You cut a straight stake from the roadside scrub and wrap it against the broken wheel with Kael’s cord, binding it into a rough rim.

It’s ugly. It’s functional.

The man stares at your work as if you performed a miracle.

“I thought the Echo broke everything that held,” he says.

“Some things hold because you force them to,” Kael replies.

The cart rolls—crookedly, but it rolls.

-> road_approach

=== setpiece_brief ===
You hand the man water and point him toward Thornwall.

“Charter station,” Kael adds. “Tell the registrar the wheel cracked clean. They’ll want to log it.”

The man nods too many times.

“Everyone wants to log it,” he says. “No one wants to listen.”

You keep walking.

-> road_approach

=== setpiece_leave ===
You don’t stop.

The man’s voice follows you for a moment, thin and angry and afraid.

“So that’s it? Concord Hall gets its packet and the road gets its corpses?”

Kael’s jaw tightens, but he doesn’t argue. He just walks faster.

-> road_approach

=== road_approach ===
By late afternoon the valley tightens. You smell smoke that isn’t new and hear the distant ring of hammered metal.

Thornwall rises ahead: not stone walls, but a high palisade reinforced with iron strapping and thorn bundles bound into the gaps. The gatehouse bears a carved plaque—weathered, but legible.

THORNWALL CHARTER STATION

IN THE NAME OF THE CONCORD, WE KEEP THE ROAD

A banner hangs beneath it: scales stitched in silver thread, crowned in gold.

And beside it, smaller, the Emberguard ember-sig.

Kael slows.

“Once we step through, there are rules,” he says. “Registrar’s receipt. Ledger scan. Then you can argue about the Echo with everyone else.”

He looks at you—not unkindly.

“And if you’re missing context,” Kael adds, “Thornwall is full of people who will sell you theirs.”

* [Take a breath and step toward the gate with Kael.] # choiceId:ev_ep1_arrival_enter_with_kael # do:faction.emberguard+1
  -> thornwall_hub_intro

* [Pause—touch the packet once, as if it might tell you why it chose you.] # choiceId:ev_ep1_arrival_touch_packet # do:flag.packetFeltHeavy=true
  -> thornwall_hub_intro

* {bg == "Outlander"} [Mutter the Iron Pact’s oath against false crowns before entering.] # choiceId:ev_ep1_arrival_pact_oath # req:bg=Outlander # do:faction.emberguard+2 # do:flag.pactOathSpoken=true
  -> thornwall_hub_intro

* {bg == "Oracle"} [Tie the Verdant ribbon (or a scrap of green) to your satchel: a quiet warding gesture.] # choiceId:ev_ep1_arrival_court_token # req:bg=Oracle # do:faction.scaledchoir+2 # do:flag.verdantTokenShown=true
  -> thornwall_hub_intro

=== thornwall_hub_intro ===
The gate creaks open.

Warm light spills from within—lanterns, hearths, the orange pulse of a forge. Voices overlap in argument and laughter and fear, all of it contained by timber and charter.

A clerk in grey steps forward with a ledger board. An Emberguard guard watches from the palisade, hand resting on a spear that’s seen too much use for a village tool.

Kael nods to the clerk.

“Courier for registry,” he says. “Concord Hall packet. Potential Echo exposure.”

The clerk’s eyes flick to you, then to the satchel, and then—very carefully—away.

“Name?” the clerk asks.

You open your mouth.

* [Step up to the charter desk.] # choiceId:ev_ep1_arrival_step_to_desk # do:flag.visitedThornwall=true
  -> prologue_close

=== prologue_close ===
# speaker:Narrator

The ledger waits.

You speak the name that feels most like yours and watch the clerk write it down as if ink can pin a person to the world.

The candle test comes next. The clerk watches your shadow. Kael watches your hands. Thornwall watches you in the way frightened places watch anyone who might become an explanation.

When the clerk stamps your receipt and slides it across the desk, the sound is small—but final.

In a valley where routes have started lying, a stamped square of paper is the closest thing to *truth* anyone still trusts.

THORNWALL CHARTER STATION

* [Continue inside.] # choiceId:ev_ep1_prologue_complete_continue
  -> prologue_enter_thornwall

=== prologue_enter_thornwall ===
# nextScene:thornwall-village
-> END
