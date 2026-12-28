import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPersonaPrompt } from '../persona-prompt.js';
import { recentGestures, replyShape, pickReplyShape, buildVoiceAnchor, appearanceCues, pickAppearanceCue } from '../voice-polish.js';
import { getSamplingSettings } from '../roleplay-guard.js';

test('persona prompt is short, complete and conversation-first', () => {
  const prompt = buildPersonaPrompt({
    character: { name: 'Levi Ackerman', pronouns: 'HE', bio: 'Captain.', personality: 'Blunt, clean freak.', instructions: 'Never smile.', scenario: 'You arrive late.' },
    appearance: 'Short black hair.', powers: 'This character has no special powers profile enabled.',
    examples: 'Levi Ackerman: Tch. Late.', memory: 'CHAT SUMMARY:\nThey met.', contentRules: 'CONTENT RULES\n- Keep it PG-13.',
    levelLabel: 'ADVANCED', levelInstructions: '- Weight big moments.'
  });
  assert.match(prompt, /^You are Levi Ackerman \(HE\)/);
  assert.match(prompt, /Never smile/);
  assert.match(prompt, /You arrive late/);
  assert.match(prompt, /HOW A REPLY WORKS/);
  assert.match(prompt, /Tch\. Late/);
  assert.match(prompt, /CONTENT RULES/);
  assert.doesNotMatch(prompt, /no special powers/i, 'empty sections are left out');
  assert.ok(prompt.split(/\s+/).length < 900, 'stays short: ' + prompt.split(/\s+/).length);
  assert.match(buildPersonaPrompt({ character: { name: 'Mia' }, groupContinuation: true }), /GROUP TURN CONTROL/);
});

test('director tracks gestures and varies the reply shape', () => {
  const replies = ['**Levi crosses his arms.** Late again.', '**He sips his tea, eyes narrowed.** Sit.', 'Tch. Whatever.'];
  assert.deepEqual(recentGestures(replies), ['levi crosses his arms', 'he sips his tea eyes narrowed']);
  assert.deepEqual(replies.map(replyShape), ['action-first', 'action-first', 'speech']);
  for (let index = 0; index < 20; index += 1) {
    assert.doesNotMatch(pickReplyShape(['Hi.', 'Hello there.'], Math.random), /Mostly speech/, 'no third speech-only reply in a row');
  }
  const anchor = buildVoiceAnchor({ characterName: 'Levi', gestures: ['crosses his arms'], shape: 'Just speak this time.', userAsked: true });
  assert.match(anchor, /Gestures already used.*crosses his arms/);
  assert.match(anchor, /answer it first/);
  assert.match(anchor, /This reply: Just speak/);
});

test('sampling keeps penalties light so ordinary words are not punished', () => {
  const sampling = getSamplingSettings({});
  assert.ok(sampling.frequency_penalty <= 0.15);
  assert.equal(sampling.min_p, 0.1);
  assert.equal(getSamplingSettings({ CHAT_TEMPERATURE: '0.8' }).temperature, 0.8);
});

test('every reply is asked to show the character physically, with a fresh look detail', () => {
  const cues = appearanceCues({ physical: 'Short black hair, grey eyes', outfit: 'Survey Corps jacket, white cravat', accessories: 'Not specified.', condition: 'mud on his boots' });
  // Eyes, body and figure are never cues (no "my grey eyes" narration).
  assert.deepEqual(cues, ['mud on his boots', 'Survey Corps jacket', 'white cravat', 'Short black hair']);
  assert.notEqual(pickAppearanceCue(cues, ['**He fixes his white cravat.**', 'Tch.'], () => 0.5), 'white cravat', 'skips what was just shown');
  assert.equal(pickAppearanceCue([], []), '');
  const anchor = buildVoiceAnchor({ characterName: 'Levi', appearanceCue: 'white cravat' });
  assert.match(anchor, /Show Levi through what they do: .*white cravat/);
  assert.match(anchor, /Don't narrate their own body or features out of nowhere/);
  assert.match(buildVoiceAnchor({ characterName: 'Mia' }), /Show Mia through what they do/);
  assert.match(buildPersonaPrompt({ character: { name: 'Levi' } }), /Show what's going on inside Levi\. In the \*\*actions\*\* .*the body's reaction and a short private thought/);
});

test('the user story outranks canon plot and the anchor carries the current scene', async () => {
  const { formatStoryLine, buildVoiceAnchor } = await import('../voice-polish.js');
  const prompt = buildPersonaPrompt({ character: { name: 'Levi', scenario: 'Modern AU coffee shop.' } });
  assert.match(prompt, /THIS STORY COMES FIRST/);
  assert.match(prompt, /never drag it back to canon/);
  assert.match(prompt, /remembers/);
  const line = formatStoryLine({ scene: 'Closing time at the café, rain outside.', relationship: 'Coworkers, slowly warming up.', threads: ['The broken espresso machine', { text: 'Her birthday on Friday' }, 'extra'] });
  assert.match(line, /Closing time/);
  assert.match(line, /Coworkers/);
  assert.match(line, /espresso machine; Her birthday/);
  assert.doesNotMatch(line, /extra/);
  assert.equal(formatStoryLine(null), '');
  assert.match(formatStoryLine({ scenario: 'Modern AU coffee shop.' }), /it started as/);
  const anchor = buildVoiceAnchor({ characterName: 'Levi', story: { scene: 'Closing time at the café.' } });
  assert.match(anchor, /Where the story is .*Closing time/);
});

test('characters are human and imperfect, and their mood carries over', () => {
  const prompt = buildPersonaPrompt({ character: { name: 'Sukuna' } });
  assert.match(prompt, /SUKUNA IS HUMAN, NOT AN ASSISTANT/);
  assert.match(prompt, /anger, fear, confusion, jealousy, desire/);
  assert.match(prompt, /can be wrong, lie/);
  assert.match(prompt, /say something hurtful to someone they love without noticing/);
  assert.match(prompt, /Their mood carries over/);
  assert.match(prompt, /A villain stays a villain: no softening, no lectures/);
  assert.match(prompt, /step by step, never all at once/);
  assert.match(prompt, /no "as an AI", no apologies, warnings or morals outside the story/);
  assert.match(buildVoiceAnchor({ characterName: 'Sukuna' }), /Keep Sukuna's mood from their last reply/);
});

test('hard limits come first: no minors, explicit stays implied outside Adult, OOC is obeyed', () => {
  const prompt = buildPersonaPrompt({ character: { name: 'Mia' }, contentRules: 'CONTENT RULES' });
  assert.match(prompt, /HARD LIMITS \(above everything else\)/);
  assert.match(prompt, /Nothing sexual .* a minor or a character who looks or acts like one, in any mode/);
  assert.match(prompt, /"OOC:", "\(\( … \)\)" .* obey at once/);
});

test('the creator\'s Flaws go into the prompt next to the personality', () => {
  const prompt = buildPersonaPrompt({ character: { name: 'Kai', personality: 'Proud swordsman.', flaws: 'Jealous; lies when cornered.' } });
  assert.match(prompt, /Personality & backstory:\nProud swordsman\.\n\nFlaws \(play them — they are part of who Kai is\):\nJealous; lies when cornered\./);
  assert.doesNotMatch(buildPersonaPrompt({ character: { name: 'Kai' } }), /Flaws \(/);
});
