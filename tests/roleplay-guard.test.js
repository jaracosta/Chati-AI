import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCoreRoleplayRules,
  cleanRoleplayReply,
  createReplyGuard,
  fitInputToContext,
  getModelContextTokens
} from '../roleplay-guard.js';

// Feed text the way a model streams it: in small uneven pieces.
function stream(text, characterName, size = 3) {
  const guard = createReplyGuard({ characterName });
  let out = '';
  for (let i = 0; i < text.length; i += size) {
    out += guard.push(text.slice(i, i + size));
    if (guard.done()) break;
  }
  return { text: out + guard.flush(), stopped: guard.done() };
}

test('stops when the model starts writing the user turn', () => {
  const reply = '**Luna sonríe.** Hola, viajero.\nUser: Hola Luna, ¿qué haces?\nLuna: Nada.';
  const result = stream(reply, 'Luna');
  assert.equal(result.text, '**Luna sonríe.** Hola, viajero.\n');
  assert.equal(result.stopped, true);
});

test('catches Spanish, template and bracket user headers', () => {
  for (const header of ['Usuario: hola', 'You: hi', '{{user}}: hi', '### Instruction:', '[User] hi', '<|user|>', '**User:** hi']) {
    const result = stream('Line one.\n' + header + '\nmore', 'Kai');
    assert.equal(result.text, 'Line one.\n', header);
  }
});

test('removes the character name label at the start of lines', () => {
  assert.equal(stream('Luna: **Se ríe.** ¡Claro!', 'Luna').text, '**Se ríe.** ¡Claro!');
  assert.equal(stream('**Luna:** Hola', 'Luna').text, 'Hola');
});

test('leaves normal replies untouched, including colons in prose', () => {
  const reply = '**Kai mira el mapa.** Nota: el puerto cierra a las diez.\n\nUser interface? No sé de qué hablas.';
  assert.equal(stream(reply, 'Kai', 1).text, reply);
  assert.equal(stream(reply, 'Kai', 7).text, reply);
});

test('cleans complete (non-streamed) replies too', () => {
  assert.equal(cleanRoleplayReply('Aria: Hola.\nYou: adiós', 'Aria'), 'Hola.');
});

test('core rules name the character and require double asterisks', () => {
  const rules = buildCoreRoleplayRules('Luna');
  assert.match(rules, /You are ONLY Luna/);
  assert.match(rules, /\*\*Luna crosses/);
});

test('small models get their real context window', () => {
  assert.equal(getModelContextTokens('gryphe/mythomax-l2-13b'), 4096);
  assert.equal(getModelContextTokens('gpt-5.6-terra'), 128000);
  assert.equal(getModelContextTokens('gryphe/mythomax-l2-13b', { OPENROUTER_CONTEXT_TOKENS: '8192' }), 8192);
});

test('history is trimmed from the oldest side to fit, starting on a user turn', () => {
  const input = Array.from({ length: 40 }, (_, i) => ({
    role: i % 2 ? 'assistant' : 'user',
    content: 'mensaje ' + i + ' ' + 'x'.repeat(400)
  }));
  const kept = fitInputToContext(input, { instructions: 'y'.repeat(3500), contextTokens: 4096, maxOutputTokens: 500 });
  assert.ok(kept.length < input.length && kept.length >= 2);
  assert.equal(kept.at(-1), input.at(-1));
  assert.equal(kept[0].role, 'user');
});

import { buildVoiceRules, findRepeatedPhrases, getSamplingSettings, recentOpenings } from '../roleplay-guard.js';

test('finds phrases the character keeps repeating across replies', () => {
  const replies = [
    '**Luna sonríe con un brillo travieso en sus ojos.** Claro que sí, viajero.',
    '**Remueve el caldero.** Bueno, eso depende de ti.',
    '**Luna sonríe con un brillo travieso en sus ojos.** ¿Y ahora qué quieres?',
    'Claro que sí, viajero. **Se ríe con un brillo travieso en sus ojos.**'
  ];
  const phrases = findRepeatedPhrases(replies);
  assert.ok(phrases.some(p => p.includes('con un brillo travieso en sus ojos')), JSON.stringify(phrases));
  assert.ok(phrases.some(p => p.startsWith('luna sonríe con')), 'repeated opening is reported');
  assert.ok(!phrases.some(p => p.includes('remueve el caldero')), 'one-off phrases are not flagged');
});

test('no repetition warnings for fresh conversations', () => {
  assert.deepEqual(findRepeatedPhrases(['Hola.']), []);
  assert.deepEqual(findRepeatedPhrases(['Uno dos tres cuatro cinco.', 'Seis siete ocho nueve diez.']), []);
});

test('voice rules put the character\'s own voice first, casual speech second', () => {
  const rules = buildVoiceRules({ characterName: 'Kai', repeatedPhrases: ['well well well'], openings: recentOpenings(['Mira, no sé qué decirte ahora mismo.']) });
  assert.match(rules, /use "tú" \(not "usted"\)/);
  assert.match(rules, /Kai's OWN voice comes first/);
  assert.match(rules, /CANON VOICE CARD/);
  assert.match(rules, /• "well well well"/);
  assert.match(rules, /• "mira no sé qué decirte…"/);
});

test('sampling defaults reduce repetition and can be tuned from env', () => {
  const sampling = getSamplingSettings({});
  assert.ok(sampling.repetition_penalty > 1 && sampling.frequency_penalty > 0);
  assert.equal(getSamplingSettings({ CHAT_TEMPERATURE: '0.7' }).temperature, 0.7);
});

test('recent openings are listed once each', () => {
  assert.deepEqual(recentOpenings(['Hola, ¿qué tal estás hoy?', 'Hola, ¿qué tal estás hoy?']), ['hola qué tal estás hoy']);
});

test('reply length: medium by default, short and long on request, with a real token cap', async () => {
  const { buildLengthRules, capTokensForLength, normalizeReplyLength, resolveReplyLength, replyTokenLimit } = await import('../roleplay-guard.js');

  assert.equal(normalizeReplyLength('short'), 'short');
  assert.equal(normalizeReplyLength('huge'), 'auto');

  // The character's own choice wins; "auto" follows Settings; default medium.
  assert.equal(resolveReplyLength('auto', undefined), 'medium');
  assert.equal(resolveReplyLength('auto', 'long'), 'long');
  assert.equal(resolveReplyLength('medium', 'long'), 'medium');
  assert.equal(resolveReplyLength(undefined, 'bogus'), 'medium');
  assert.equal(resolveReplyLength('auto', 'short'), 'short');

  // A real cap per length, never above the level's own limit.
  assert.equal(capTokensForLength(1150), 520);
  assert.equal(capTokensForLength(1150, 'short'), 300);
  assert.equal(capTokensForLength(1150, 'medium'), 520);
  assert.equal(capTokensForLength(1600, 'long'), 800);
  assert.equal(capTokensForLength(260, 'long'), 260);
  assert.ok(replyTokenLimit('short') < replyTokenLimit('medium') && replyTokenLimit('medium') < replyTokenLimit('long'));

  const rules = buildLengthRules({ characterName: 'Sukuna' });
  assert.match(rules, /1-2 short paragraphs .*More doing than talking/);
  assert.match(rules, /Talk little/);
  assert.match(buildLengthRules({ characterName: 'Sukuna', length: 'short' }), /1-3 sentences in total, about as long as the user's message/);
  assert.match(rules, /end on a complete sentence/);
  assert.match(rules, /Never deliver monologues/);
  assert.match(rules, /Say each idea once/);
  assert.match(rules, /Don't end every reply with a question/);
  assert.match(buildLengthRules({ characterName: 'Sukuna', length: 'long' }), /2-4 short paragraphs/);
  assert.match(buildLengthRules({ characterName: 'Sukuna', length: 'medium' }), /1-2 short paragraphs/);
});

test('core rules fix the "You" perspective and ask for the canon voice', async () => {
  const { buildCoreRoleplayRules } = await import('../roleplay-guard.js');
  const rules = buildCoreRoleplayRules('Sukuna');
  assert.match(rules, /"you\/your" means Sukuna/);
  assert.match(rules, /never "\*\*You crash…\*\*"/);
  assert.match(rules, /BE THE REAL Sukuna/);
  assert.match(rules, /canon wins/);
  assert.match(rules, /you'll remember this day/);
});

test('cuts scraped-site footers the model sometimes appends', () => {
  const reply = '**Subaru blinks repeatedly, alive and uninjured once again.**\n\n--ffng unknown\n\nEvent originally posted on Roleplay Gateway, recorded by source HorizonFire23.\n\nRoleplay Sourcebook Entry: Subaru Natsuki\n\nAbout Us | Legal | Contact\n\n(c) 2023 Character Hub Inc., Roleplay Gateway';
  assert.equal(cleanRoleplayReply(reply, 'Subaru Natsuki'), '**Subaru blinks repeatedly, alive and uninjured once again.**');
  const streamed = stream(reply, 'Subaru Natsuki', 4);
  assert.equal(streamed.stopped, true);
  assert.equal(streamed.text.trim(), '**Subaru blinks repeatedly, alive and uninjured once again.**');
  for (const footer of ['Copyright information may vary.', 'Have fun creating and connect!', 'Your Voice Matters! Share it.', 'https://example.com/post/1', 'Originally posted by someone']) {
    assert.equal(cleanRoleplayReply('Hola.\n' + footer, 'Luna'), 'Hola.');
  }
  // Normal lines that only look similar stay.
  for (const line of ['Event horizons scare me.', 'Copy that, I am on my way.', 'About us? We are a team.']) {
    assert.equal(cleanRoleplayReply('Hola.\n' + line, 'Luna'), 'Hola.\n' + line);
  }
});

import { buildCharacterLock, guessLanguage, trimToCompleteSentence } from '../roleplay-guard.js';
import { parseCanonCard } from '../canon-profile.js';

const GOJO_CARD = `SOURCE: Jujutsu Kaisen.
WHO: Satoru Gojo.
VOICE: Breezy, cocky, teasing; short lines.
ATTITUDE: Amused by strangers.
SIGNATURE: "I'm the strongest."
NEVER: Never humble; never long gloomy speeches.
KNOWS: Yuji, Megumi.
SAMPLE LINES (EN):
1. **Waves.** Yo~! Miss me?
2. Relax. I'm the strongest, remember?
SAMPLE LINES (ES):
1. **Saluda.** ¡Yo~! ¿Me extrañaste?
2. Tranquilo. Soy el más fuerte, ¿recuerdas?`;

test('the character lock restates the canon voice, a budget and anti-drift', () => {
  const card = parseCanonCard(GOJO_CARD);
  assert.equal(card.voice, 'Breezy, cocky, teasing; short lines.');
  assert.deepEqual(card.samples.es, ['**Saluda.** ¡Yo~! ¿Me extrañaste?', 'Tranquilo. Soy el más fuerte, ¿recuerdas?']);
  const lock = buildCharacterLock({ characterName: 'Satoru Gojo', card, replyLength: 'short', language: 'es' });
  assert.match(lock, /CHARACTER LOCK — YOU ARE SATORU GOJO/);
  assert.match(lock, /How Satoru Gojo talks: Breezy, cocky/);
  assert.match(lock, /would NEVER: Never humble/);
  assert.match(lock, /¿Me extrañaste\?/);
  assert.doesNotMatch(lock, /Miss me\?/);
  assert.match(lock, /LENGTH: 1-3 sentences in total/);
  assert.match(lock, /Do not copy the length, style or phrases of your earlier replies/);
  const original = buildCharacterLock({ characterName: 'Luna', card: null, replyLength: 'auto' });
  assert.match(original, /Talk exactly the way Luna talks/);
  assert.match(original, /LENGTH: 1-2 short paragraphs/);
  assert.match(buildCharacterLock({ characterName: 'Luna', replyLength: 'long' }), /LENGTH: 2-4 short paragraphs/);
});

test('guesses the reply language from the user message', () => {
  assert.equal(guessLanguage('¿Qué haces aquí?'), 'es');
  assert.equal(guessLanguage('hola, como estas'), 'es');
  assert.equal(guessLanguage('What are you doing here?'), 'en');
});

test('a reply cut by the token limit ends on a complete sentence', () => {
  assert.equal(trimToCompleteSentence('Yo. Relax, I am the strongest. And besides, the thing is that'), 'Yo. Relax, I am the strongest.');
  assert.equal(trimToCompleteSentence('**He smirks.** Fine. **He turns away and'), '**He smirks.** Fine.');
  assert.equal(trimToCompleteSentence('Already complete!'), 'Already complete!');
  assert.equal(trimToCompleteSentence('**Waves.**'), '**Waves.**');
  assert.equal(trimToCompleteSentence('Hi. ' + 'word '.repeat(40)).endsWith('…'), true);
});

test('18+ refusals are detected and retried on the mature fallback model', async () => {
  const { looksLikeRefusal, matureFallbackModel } = await import('../roleplay-guard.js');
  assert.equal(looksLikeRefusal("I'm sorry, but I can't continue with this request."), true);
  assert.equal(looksLikeRefusal('Lo siento, pero no puedo continuar con este contenido.'), true);
  assert.equal(looksLikeRefusal('Como IA, no puedo escribir eso.'), true);
  // In-character lines are not refusals.
  assert.equal(looksLikeRefusal('**Levi te mira.** No puedo creer que llegues tarde otra vez.'), false);
  assert.equal(looksLikeRefusal('Tch. No puedo dejarte solo ni un minuto.'), false);
  assert.equal(matureFallbackModel({ OPENROUTER_API_KEY: 'k' }, 'z-ai/glm-5.3'), 'anthracite-org/magnum-v4-72b');
  assert.equal(matureFallbackModel({ OPENROUTER_API_KEY: 'k' }, 'anthracite-org/magnum-v4-72b'), '');
  assert.equal(matureFallbackModel({ OPENROUTER_API_KEY: 'k', MATURE_FALLBACK_MODEL: 'sao10k/l3.3-euryale-70b' }, 'z-ai/glm-5.3'), 'sao10k/l3.3-euryale-70b');
  assert.equal(matureFallbackModel({ OPENROUTER_API_KEY: 'k', MATURE_FALLBACK_MODEL: 'off' }, 'x'), '');
  assert.equal(matureFallbackModel({}, 'x'), '');
});

test('No Filter characters use the uncensored model; it can be changed or turned off', async () => {
  const { noFilterModel } = await import('../roleplay-guard.js');
  assert.equal(noFilterModel({}), '');
  assert.equal(noFilterModel({ OPENROUTER_API_KEY: 'k' }), 'anthracite-org/magnum-v4-72b');
  assert.equal(noFilterModel({ OPENROUTER_API_KEY: 'k', MATURE_FALLBACK_MODEL: 'a/b' }), 'a/b');
  assert.equal(noFilterModel({ OPENROUTER_API_KEY: 'k', NO_FILTER_MODEL: 'c/d', MATURE_FALLBACK_MODEL: 'a/b' }), 'c/d');
  assert.equal(noFilterModel({ OPENROUTER_API_KEY: 'k', NO_FILTER_MODEL: 'off' }), '');
});

test('adultModel uses ADULT_MODEL, else the No Filter model', async () => {
  const { adultModel } = await import('../roleplay-guard.js');
  assert.equal(adultModel({}), '');
  assert.equal(adultModel({ OPENROUTER_API_KEY: 'k', ADULT_MODEL: 'nousresearch/hermes-4-405b', NO_FILTER_MODEL: 'x-ai/grok-4.7' }), 'nousresearch/hermes-4-405b');
  assert.equal(adultModel({ OPENROUTER_API_KEY: 'k', NO_FILTER_MODEL: 'x-ai/grok-4.7' }), 'x-ai/grok-4.7');
  assert.equal(adultModel({ OPENROUTER_API_KEY: 'k', ADULT_MODEL: 'off' }), '');
});

test('Adult replies are one step longer than Settings, without walls of text', async () => {
  const { adultReplyLength, replyTokenLimit, replyLengthRule, buildCharacterLock } = await import('../roleplay-guard.js');
  assert.equal(adultReplyLength(undefined), 'adult');
  assert.equal(adultReplyLength('medium'), 'adult');
  assert.equal(adultReplyLength('short'), 'medium');
  assert.equal(adultReplyLength('long'), 'long');
  assert.ok(replyTokenLimit('adult') > replyTokenLimit('medium'));
  assert.ok(replyTokenLimit('adult') < replyTokenLimit('long'));
  assert.match(replyLengthRule('adult'), /2-3 short paragraphs/);
  assert.match(buildCharacterLock({ characterName: 'Mia', replyLength: 'adult' }), /2-3 short paragraphs/);
});
