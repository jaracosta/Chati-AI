import test from 'node:test';
import assert from 'node:assert/strict';
import { findOverusedPhrases, buildVoiceAnchor, polishReply } from '../voice-polish.js';

test('finds phrases the character keeps reusing', () => {
  const replies = [
    '**Levi clicks his tongue in annoyance.** Tch. Clean your boots, brat.',
    '**Levi clicks his tongue in annoyance.** You call that a salute?',
    '**He sips his tea.** Tch. Clean your boots before you come in here.',
    '**Stares.** Fine.'
  ];
  const phrases = findOverusedPhrases(replies, { characterName: 'Levi' });
  assert.ok(phrases.some(phrase => /clicks his tongue in annoyance/.test(phrase)), JSON.stringify(phrases));
  assert.ok(phrases.some(phrase => /clean your boots/.test(phrase)), JSON.stringify(phrases));
  assert.deepEqual(findOverusedPhrases(['only one reply here at all']), []);
});

test('voice anchor names the voice, samples and worn-out phrases', () => {
  const anchor = buildVoiceAnchor({
    characterName: 'Levi',
    card: { voice: 'Blunt, crude, few words.', never: 'Gush.', quotes: ['Give up on your dreams and die.'], samples: { es: ['Tch. Llegas tarde.'], en: [] } },
    overused: ['clicks his tongue in annoyance'],
    language: 'es'
  });
  assert.match(anchor, /Stay in character as Levi/);
  assert.match(anchor, /Blunt, crude/);
  assert.match(anchor, /Give up on your dreams/);
  assert.match(anchor, /Llegas tarde/);
  assert.match(anchor, /clicks his tongue in annoyance/);
  assert.match(anchor, /barely above a whisper/);
  const plain = buildVoiceAnchor({ characterName: 'Mia', profile: 'Shy café owner who stutters.', examples: [{ character: 'H-hi!' }] });
  assert.match(plain, /Shy café owner/);
  assert.match(plain, /H-hi!/);
});

test('polish removes sentences copied from earlier replies and loops', () => {
  const earlier = ['**He sips his tea.** You are late again, recruit. Sit down.'];
  assert.equal(
    polishReply('**He sips his tea.** You are late again, recruit. Where were you this time?', earlier),
    '**He sips his tea.** Where were you this time?'
  );
  assert.equal(polishReply('No no no no no no. Stop that right now please.'), 'No no no. Stop that right now please.');
  assert.equal(polishReply('I will not go back there. I will not go back there. Never.'), 'I will not go back there. Never.');
  const keep = 'You are late again, recruit.';
  assert.equal(polishReply(keep, ['You are late again, recruit.']), keep, 'never empties a reply');
  assert.equal(polishReply('Fine.\n\n**Turns away.** Whatever.'), 'Fine.\n\n**Turns away.** Whatever.');
});

test('Chinese characters that slip into a Spanish reply are removed', async () => {
  const { stripForeignScript, hasForeignScript, buildVoiceAnchor } = await import('../voice-polish.js');
  const reply = '**Levi frunce el ceño.** Tch. 你在干什么 ¿Llegas tarde otra vez? Limpia eso（清洁）.';
  const cleaned = stripForeignScript(reply, 'hola capitán');
  assert.equal(cleaned, '**Levi frunce el ceño.** Tch. ¿Llegas tarde otra vez? Limpia eso.');
  assert.equal(hasForeignScript(reply, 'hola'), true);
  // Users who write in Japanese keep their script.
  assert.equal(stripForeignScript('こんにちは、元気？', 'こんにちは'), 'こんにちは、元気？');
  assert.equal(stripForeignScript('Sin cambios.', 'hola'), 'Sin cambios.');
  assert.match(buildVoiceAnchor({ characterName: 'Levi', language: 'es' }), /write only in Spanish/);
});

test('canon cards lose stray Chinese characters', async () => {
  const { sanitizeCanonProfile } = await import('../canon-profile.js');
  assert.equal(sanitizeCanonProfile('VOICE: blunt 冷静 and cold.'), 'VOICE: blunt and cold.');
});

test('replies that went off the rails are recognised as gibberish', async () => {
  const { looksLikeGibberish } = await import('../voice-polish.js');
  const broken = 'Knuckles white, temple pulsing ber aristine caselence. ochrom advicedock Veryconnection నక్ nakhee clinინ Tz dated Monthlyiska Sax∂азанеме tod depended مشکل Ini behavedUtilities moshi व snake';
  assert.equal(looksLikeGibberish(broken, 'hola, ¿cómo estás?'), true);
  assert.equal(looksLikeGibberish('Everything fine <|place_holder_mm_span_0094|> ok', 'hi'), true);
  assert.equal(looksLikeGibberish('**Levi frunce el ceño.** Tch. ¿Llegas tarde otra vez?', 'hola'), false);
  // A character who says one word in Japanese, or a user who writes in Russian, is fine.
  assert.equal(looksLikeGibberish('**Gojo sonríe.** Arigatou… 先生.', 'hola'), false);
  assert.equal(looksLikeGibberish('Привет, как дела?', 'Привет'), false);
});

test('polishReply keeps a sentence that runs into an *action* without a full stop', async () => {
  const { polishReply } = await import('../voice-polish.js');
  const text = "*I glance at the dark water.* Not now, Heather. Hunters don't get to *feel* sorry. Let's go.";
  assert.equal(polishReply(text, []), text);
  assert.equal(polishReply("Fine, probably. *Probably.*", []), "Fine, probably. *Probably.*");
});

test("detectCombat spots fights in English and Spanish, not small talk", async () => {
  const { detectCombat } = await import("../voice-polish.js");
  assert.equal(detectCombat("Toge grabs your hand, twists it, and flings you away; you slam into a wall"), true);
  assert.equal(detectCombat("I want you to show me some of your power."), true);
  assert.equal(detectCombat("Lo ataco con un puñetazo"), true);
  assert.equal(detectCombat("Usa tu técnica más fuerte"), true);
  assert.equal(detectCombat("Want to grab some coffee later?"), false);
  assert.equal(detectCombat("¿Cómo estuvo tu día?"), false);
  assert.equal(detectCombat("hello", "He attacks you from behind"), true);
});

test("hasPowers reads the toggle or the power fields", async () => {
  const { hasPowers } = await import("../voice-polish.js");
  assert.equal(hasPowers({ hasPowers: true }), true);
  assert.equal(hasPowers({ abilities: "Void hunger" }), true);
  assert.equal(hasPowers({ name: "Barista", abilities: "  " }), false);
});

test("buildVoiceAnchor asks for the move itself in a fight", async () => {
  const { buildVoiceAnchor, detectMoment } = await import("../voice-polish.js");
  const fight = buildVoiceAnchor({ characterName: "Priseida", combat: true, shape: "Mostly speech in 2-3 short paragraphs." });
  assert.match(fight, /FIGHT — Priseida fights like themselves/);
  assert.match(fight, /never charge a move and then stop to talk/);
  assert.doesNotMatch(fight, /This reply: Mostly speech/);
  // A wound in the fight is part of the fight, not a comfort moment.
  const hurt = buildVoiceAnchor({ characterName: "Priseida", combat: true, moment: detectMoment("blood runs down his arm") });
  assert.match(hurt, /FIGHT/);
  assert.doesNotMatch(hurt, /BIG MOMENT/);
  // A kiss or a death still wins over the fight.
  const kiss = buildVoiceAnchor({ characterName: "Priseida", combat: true, moment: detectMoment("she kisses him") });
  assert.doesNotMatch(kiss, /FIGHT/);
  // No fight note on a voice call or outside a fight.
  assert.doesNotMatch(buildVoiceAnchor({ characterName: "Priseida", combat: true, voiceCall: true }), /FIGHT/);
  assert.doesNotMatch(buildVoiceAnchor({ characterName: "Priseida" }), /FIGHT/);
});

test("no fight note once the user ends the fight", async () => {
  const { detectCombat, fightEnded } = await import("../voice-polish.js");
  const stop = "The hero manages to dodge just in time and is about to launch a counterattack, but then... Jinwu finally manages to take control, and the power in your hands comes to a halt; you are now inside Jinwu's mind.";
  assert.equal(fightEnded(stop), true);
  assert.equal(detectCombat(stop, "He attacks you"), false);
  assert.equal(detectCombat("Jinwu toma el control y el poder se detiene", "Lo ataco"), false);
  assert.equal(detectCombat("He blocks your punch and strikes back"), true);
});

test("fights have a rhythm: pauses to read, hurt and talk", async () => {
  const { buildVoiceAnchor, actionHeavy } = await import("../voice-polish.js");
  const note = buildVoiceAnchor({ characterName: "Sukuna", combat: true });
  assert.match(note, /read the opponent/);
  assert.match(note, /taking a moment to get back up/);
  assert.match(note, /Never charge a move and then stop to talk/i);
  assert.doesNotMatch(note, /this one is a pause/);
  assert.match(buildVoiceAnchor({ characterName: "Sukuna", combat: true, fightBreather: true }), /this one is a pause/);
  assert.equal(actionHeavy("*He slams the bead forward and the floor peels up in long strips.* Die."), true);
  assert.equal(actionHeavy("*Smirks.* You call that a technique? Your footwork gives everything away, brat."), false);
});

test('intimate scenes are recognised in English and Spanish, without false alarms', async () => {
  const { detectMoment } = await import('../voice-polish.js');
  for (const text of ['**La lleva a la cama.** Ven.', 'She moans softly', 'Le besa el cuello despacio', 'Se quita la ropa', 'he kisses her neck']) {
    assert.equal(detectMoment(text)?.kind, 'intimate', text);
  }
  for (const text of ['Tenemos que hablar del examen', 'Sussex is nice this time of year']) {
    assert.notEqual(detectMoment(text)?.kind, 'intimate', text);
  }
});
