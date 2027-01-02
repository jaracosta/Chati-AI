// Keeps characters sounding like themselves over a long chat.
//
// Small roleplay models drift in two ways: they copy their own earlier
// replies (the same openings, the same "smirks", the same pet phrases until
// every message sounds alike) and they slide into stock AI prose ("barely
// above a whisper", "a hint of mischief") instead of the character's voice.
//
// - findOverusedPhrases(): phrases this character already used in several
//   recent replies, so the next reply is told to avoid them.
// - buildVoiceAnchor(): a short reminder of WHO is talking and HOW, placed
//   right before the user's last message, where the model looks hardest.
//   (The full rules sit at the top of a long chat, far from the end.)
// - polishReply(): removes sentences copied word for word from recent
//   replies or repeated inside the reply, and stuttered word loops.
import { replyLengthRule } from "./roleplay-guard.js";


// Stock phrases that make every character sound like the same AI.
export const CLICHE_PHRASES = [
  "barely above a whisper", "voice barely a whisper", "a hint of", "sends shivers down", "shiver down", "shivers down your spine",
  "a mischievous glint", "glint in her eye", "glint in his eye", "eyes sparkling with", "smirk playing on", "smile playing on",
  "can't help but", "couldn't help but", "her heart pounding", "his heart pounding", "heart skips a beat", "breath hitches",
  "a mix of", "a blend of", "eyes locking", "eyes lock onto", "the air is thick", "electricity in the air", "ministrations",
  "testament to", "palpable", "for what feels like an eternity", "little did", "dance of", "sly grin", "knowing smile",
  "my voice a fierce", "voice a fierce growl", "my voice a firm", "voice a soft whisper", "a fierce determination", "my eyes narrowing",
  "my eyes widening in", "i watch in awe", "i watch in horror", "i watch in shock", "i watch the scene unfold", "watch as the scene unfolds",
  "un toque de", "un atisbo de", "apenas un susurro", "un brillo travieso", "no puede evitar", "una mezcla de", "el corazón le late"
];

// A varied handful for the anchor (the whole list would be too long).
const ANCHOR_CLICHES = ["barely above a whisper", "a hint of", "sends shivers down", "a mischievous glint", "can't help but", "a mix of"];

const STOP = new Set((
  "a an and are as at be but by for from had has have he her hers him his i if in into is it its me my no not of on or our she so " +
  "than that the their them then there they this to too up us was we were what when where which who will with you your " +
  "y o a al de del el la los las lo le les un una unos unas que en por para con sin se su sus mi mis tu tus te me es soy eres " +
  "está esta este eso esa ese no sí si pero como más muy ya yo tú él ella"
).split(" "));

function words(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[*_~"“”«»()[\]]/g, " ")
    .match(/[\p{L}\p{N}']+/gu) || [];
}

function normalizeSentence(sentence) {
  return words(sentence).join(" ");
}

// Every character of the text lands in exactly one piece, so joining the
// pieces gives the text back: a sentence that runs into an *action* without
// a full stop ("Hunters don't get to *feel* sorry.") is kept, not dropped.
function splitSentences(text) {
  return String(text || "").match(/\*\*[^*]+\*\*|\*[^*]+\*|[^.!?…*\n]+(?:[.!?…]+|(?=\*)|$)|[.!?…*]+/g) || [];
}

// Phrases (3-5 words, or a repeated opening) that appear in at least
// `minReplies` of the character's recent replies.
export function findOverusedPhrases(replies, { characterName = "", minReplies = 2, limit = 8, window = 8, all = false } = {}) {
  const recent = (Array.isArray(replies) ? replies : []).filter(Boolean).slice(-window);
  if (recent.length < 2) return [];
  const nameWords = new Set(words(characterName));
  const seen = new Map();
  const note = (phrase, index) => {
    if (!seen.has(phrase)) seen.set(phrase, new Set());
    seen.get(phrase).add(index);
  };
  recent.forEach((reply, index) => {
    const list = words(reply);
    for (let size = 5; size >= 3; size -= 1) {
      for (let start = 0; start + size <= list.length; start += 1) {
        const gram = list.slice(start, start + size);
        const content = gram.filter(word => !STOP.has(word) && !nameWords.has(word));
        if (content.length < 2) continue;
        note(gram.join(" "), index);
      }
    }
    // The way a reply opens ("*He smirks.*", "Tch. Oi,").
    const opening = list.slice(0, 3).join(" ");
    if (opening.split(" ").length === 3) note("OPEN:" + opening, index);
  });
  const repeated = [...seen]
    .filter(([, indexes]) => indexes.size >= minReplies)
    .map(([phrase, indexes]) => ({ phrase, count: indexes.size, length: phrase.split(" ").length, named: phrase.split(" ").some(word => nameWords.has(word)) }))
    // Most repeated first; a phrase without the character's name ("clicks
    // his tongue in annoyance") reads better than one with it.
    .sort((a, b) => b.count - a.count || a.named - b.named || b.length - a.length);
  // Keep the longest phrases; drop ones contained in a phrase already kept.
  // Overlapping pieces of one long beat ("grip my battle axe my", "my
  // battle axe my voice") count as one.
  const kept = [];
  const content = phrase => phrase.split(" ").filter(word => !STOP.has(word));
  const overlaps = (a, b) => {
    const left = new Set(content(a));
    const right = content(b);
    const shared = right.filter(word => left.has(word)).length;
    return shared >= 2 && shared >= Math.min(left.size, right.length) * 0.5;
  };
  for (const item of repeated) {
    const text = item.phrase.replace(/^OPEN:/, "");
    if (kept.some(other => other.includes(text) || text.includes(other) || (!all && overlaps(other, text)))) continue;
    kept.push(text);
    if (kept.length >= limit) break;
  }
  return kept;
}


// Body and face features are never random cues: a reminder to show "her
// large chest" or "his ocean-blue eyes" makes characters describe
// themselves like a narrator in scenes where it makes no sense (intimate
// scenes bring the body in through the anchor instead). Cues are what they wear,
// carry, or how they look right now (wet hair, a torn sleeve).
const BODY_CUE = /\b(?:chest|breasts?|bust|cleavage|boobs?|thighs?|hips?|waist|curv\w*|figure|butt|buttocks|ass|abs|muscles?|muscular|physique|build|body|cup|measurements?|tall|height|toned|athletic|slender|petite|voluptuous|lean|chubby|plump|curvy|eyes?|irises|skin|complexion|face|lips|pecho|busto|senos?|muslos?|caderas?|cintura|curvas?|figura|trasero|cuerpo|m[uú]sculos?|ojos|piel|rostro|labios)\b/i;

// Short, concrete features of how the character looks right now ("silver
// hair tied back", "black leather gloves"), taken from their appearance
// profile and the chat's current outfit/condition.
export function appearanceCues({ physical = "", outfit = "", accessories = "", condition = "", extras = [] } = {}) {
  const cues = [];
  for (const raw of [condition, outfit, accessories, physical, ...extras]) {
    // Sheets written as [Hair("long black hair")]: each value is one cue
    // (skipping height, weight and measurement numbers).
    const bracket = /\[\s*([\w /&-]+?)\s*\(\s*["'“”]?([^"'“”)]*)["'“”]?\s*\)\s*\]/g;
    for (const [, key, value] of String(raw || "").matchAll(bracket)) {
      const cue = value.replace(/\s+/g, " ").trim();
      if (!cue || /height|weight|measure|age|bust|waist|hip|figure|body|build|physique|muscul|chest|eye|skin|face/i.test(key) || BODY_CUE.test(cue) || cue.split(" ").length > 12) continue;
      if (!cues.some(other => other.toLowerCase() === cue.toLowerCase())) cues.push(cue);
    }
    const source = String(raw || "").replace(bracket, " ");
    for (const piece of String(source || "").split(/[,.;\n]|\s+(?:and|with|y|con)\s+/i)) {
      const cue = piece.replace(/\s+/g, " ").replace(/^[-•\s]+/, "").trim();
      const count = cue.split(" ").length;
      if (!cue || count < 2 || count > 9 || BODY_CUE.test(cue) || /not specified|no temporary|none stored|no especificado/i.test(cue)) continue;
      if (!cues.some(other => other.toLowerCase() === cue.toLowerCase())) cues.push(cue);
    }
  }
  return cues.slice(0, 14);
}

// One feature to bring into this reply, skipping what the last two replies
// already showed, so the character's look comes up in varied ways.
export function pickAppearanceCue(cues = [], previousReplies = [], random = Math.random) {
  const recent = new Set(words((Array.isArray(previousReplies) ? previousReplies : []).slice(-2).join(" ")));
  const fresh = cues.filter(cue => !words(cue).some(word => word.length >= 4 && recent.has(word)));
  const pool = fresh.length ? fresh : cues;
  return pool.length ? pool[Math.floor(random() * pool.length)] : "";
}

// The *actions* used in recent replies, shortened ("crosses his arms",
// "sips his tea"), so the next reply picks a different gesture.
export function recentGestures(replies, { limit = 6 } = {}) {
  const found = [];
  for (const reply of (Array.isArray(replies) ? replies : []).slice(-5)) {
    for (const match of String(reply || "").matchAll(/\*\*([^*]+)\*\*|\*([^*]+)\*/g)) {
      const gist = words(match[1] || match[2]).slice(0, 6).join(" ");
      if (gist.split(" ").length >= 2 && !found.includes(gist)) found.push(gist);
    }
  }
  return found.slice(-limit);
}

// How a reply is built: only speech, action first, or speech first.
export function replyShape(reply) {
  const text = String(reply || "").trim();
  if (!/\*[^*]+\*/.test(text)) return "speech";
  return /^\*/.test(text) ? "action-first" : "speech-first";
}

// Shapes say how a reply is built, not how long it is (the length line does).
const SHAPES = [
  { id: "action-first", weight: 3, text: "Open with a short action, then what they say." },
  { id: "speech-first", weight: 3, text: "Open by speaking, then a quick action or expression." },
  { id: "speech", weight: 3, text: "Just speech, maybe with a quick expression woven in." },
  { id: "two-beats", weight: 1, text: "React, then say one more thing." }
];

// Picks this turn's shape, avoiding the shape of the last two replies so
// the conversation does not fall into one template.
export function pickReplyShape(previousReplies = [], random = Math.random) {
  const recent = (Array.isArray(previousReplies) ? previousReplies : []).slice(-2).map(replyShape);
  const options = SHAPES.filter(shape => !(recent.length === 2 && recent[0] === recent[1] && shape.id === recent[1]) && shape.id !== recent[recent.length - 1]);
  const pool = options.length ? options : SHAPES;
  const total = pool.reduce((sum, shape) => sum + shape.weight, 0);
  let roll = random() * total;
  for (const shape of pool) {
    roll -= shape.weight;
    if (roll < 0) return shape.text;
  }
  return pool[0].text;
}

export function buildVoiceAnchor({ characterName = "the character", card = null, profile = "", examples = [], overused = [], gestures = [], shape = "", userAsked = false, appearanceCue = "", story = null, remembered = [], moment = null, matureContent = false, voiceCall = false, language = "en", combat = false, fightBreather = false, fixedLanguage = false, replyLength = "medium" } = {}) {
  const name = String(characterName || "the character").trim();
  const lines = [];
  const voice = card?.voice || String(profile || "").replace(/\s+/g, " ").trim().slice(0, 300);
  if (voice) lines.push(`Voice: ${voice.slice(0, 400)}`);
  if (card?.never) lines.push(`Never: ${card.never.replace(/\s+/g, " ").slice(0, 300)}`);
  const samples = [
    ...(card?.quotes || []).slice(0, 2),
    ...((card?.samples?.[language === "es" ? "es" : "en"]) || []).slice(0, 1),
    ...(Array.isArray(examples) ? examples : [])
      .map(example => String(typeof example === "string" ? example : example?.character || "").replace(/^\s*\[[^\]]{1,40}\]\s*/, "").trim())
      .filter(Boolean)
      .slice(0, 1)
  ].map(line => line.replace(/\s+/g, " ").slice(0, 180));
  if (samples.length) lines.push(`Sounds like: ${samples.map(line => `"${line}"`).join(" / ")}`);
  if (overused.length) lines.push(`Worn out — do NOT use again: ${overused.map(phrase => `"${phrase}"`).join(", ")}. Open differently from the last replies.`);
  if (gestures.length) lines.push(`Gestures already used — pick a different one: ${gestures.map(gesture => `"${gesture}"`).join(", ")}.`);
  const storyLine = formatStoryLine(story);
  if (storyLine) lines.push(`Where the story is (stay inside it — don't contradict, reset or skip it): ${storyLine}`);
  lines.push(language === "es"
    ? `Language: write only in Spanish (natural, spoken). No English sentences, no Chinese or any other script.`
    : fixedLanguage
      ? `Language: write only in English, even if the user writes in another language. No other language or script.`
      : `Language: write only in the user's language. No Chinese characters or any other script.`);
  const details = (Array.isArray(remembered) ? remembered : []).map(item => String(item || "").replace(/\s+/g, " ").trim().slice(0, 200)).filter(Boolean).slice(0, 3);
  if (details.length) lines.push(`The user told ${name} this before — remember it and use it if it fits: ${details.join("; ")}`);
  if (userAsked) lines.push(`They asked ${name} something: answer it first, in ${name}'s own way.`);
  // In a fight, "someone is hurt" is part of the fight, not a reason to
  // stop and comfort: the fight note replaces it.
  const fight = combat && !voiceCall && !(moment && moment.kind !== "hurt");
  let big = !fight && moment && typeof moment.guidance === "function" ? moment.guidance(name) : "";
  // On a call the feeling goes into the voice, not into more paragraphs.
  if (big && voiceCall) big = big.replace(/\s*This moment deserves[^.]*\.(?:\))?\.?/, "").replace(/ This moment deserves.*$/, "");
  if (fight) lines.push(combatGuidance(name, fightBreather));
  else if (big) lines.push(`BIG MOMENT — ${big}`);
  else if (shape && !voiceCall) lines.push(`This reply: ${shape}`);
  if (voiceCall) lines.push(`VOICE CALL: write only what ${name} says out loud — 1 to 3 natural spoken sentences, emotion in the voice (at most one tiny **cue** like **laughs** or **sighs**), no narration.`);
  if (!voiceCall) lines.push(`Length: ${replyLengthRule(replyLength)}. Little talk; clear actions with the body's reaction and one short private thought of theirs; don't end with a question every time.`);
  lines.push(`Keep ${name}'s mood from their last reply (angry, hurt, scared, happy…) unless something in the story just changed it.`);
  if (!voiceCall) lines.push(`Let the feeling change how ${name} talks, not only what they do: angry → short, clipped, sharper words; nervous or flustered → stammering, rambling, cutting themselves off; happy or excited → quicker, warmer, teasing, exclamations; sad or hurt → quiet, halting, trailing off… The **actions** carry it too — hands, breath, eyes, voice. Even a calm or cold character leaks it (a pause too long, a word too sharp). Never flat or indifferent unless that is truly ${name} in this moment.`);
  lines.push(`Don't retell what the user just described. React to it as ${name}, with real feeling, and add something of their own — a choice, a line, a move — that takes the scene forward.`);
  // Intimate scenes are the exception: there the body belongs in the
  // reply (explicitly only with 18+ on; the content rules still apply).
  const intimate = moment && ["intimate", "kiss", "love"].includes(moment.kind);
  if (intimate) {
    lines.push(matureContent
      ? `This scene is intimate: ${name}'s body, touch and how they react belong in it — describe them openly and specifically, in ${name}'s own voice and pace, never clinical or like a list. Only hold a weapon or prop if the scene calls for it.`
      : `This scene is intimate: closeness, touch, breath and how ${name}'s body reacts belong in it, kept non-explicit, in ${name}'s own voice.`);
  } else {
    lines.push(appearanceCue && !big
      ? `Show ${name} through what they do: an expression or body language that fits the moment, and this time something they wear or carry — ${appearanceCue} (adjusting it, how it looks right now). Don't narrate their own body or features out of nowhere.`
      : `Show ${name} through what they do: an expression, their voice, their hands, their body language in this moment. Don't narrate their own body or features out of nowhere, and only hold a weapon or prop when the scene calls for it.`);
  }
  lines.push(`No stock AI phrases (${ANCHOR_CLICHES.map(phrase => `"${phrase}"`).join(", ")}…). Fresh words, ${name}'s words.`);
  return `[Stay in character as ${name}. Answer the user's last message the way ${name} really would.\n${lines.map(line => "- " + line).join("\n")}]`;
}

// One compact line about the current state of the user's story (from the
// chat memory), so a long chat does not drift away from what was built.
export function formatStoryLine(story) {
  if (!story || typeof story !== "object") return "";
  const clip = (value, max) => {
    const text = String(value || "").replace(/\s+/g, " ").trim();
    return text.length > max ? text.slice(0, max - 1).trimEnd() + "…" : text;
  };
  const threads = (Array.isArray(story.threads) ? story.threads : [])
    .map(thread => clip(typeof thread === "string" ? thread : thread?.text, 120))
    .filter(Boolean)
    .slice(0, 2);
  const parts = [
    story.scene ? `now — ${clip(story.scene, 260)}` : "",
    story.relationship ? `between them — ${clip(story.relationship, 180)}` : "",
    threads.length ? `still open — ${threads.join("; ")}` : ""
  ].filter(Boolean);
  if (!parts.length && story.scenario) parts.push(`it started as — ${clip(story.scenario, 220)}`);
  return parts.join(" | ");
}

// Chinese/Japanese/Korean characters that slip into a Spanish or English
// reply (Qwen-family and some Llama finetunes do this). Removed only when
// the user is not writing in those scripts themselves.
const CJK_RUN = /[\u3000-\u303f\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af\uff00-\uffef]+/g;
const HAS_CJK = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/;

// A sampling run that went off the rails: the model's internal tokens
// ("<|place_holder_…|>") or lots of letters from scripts the user does not
// write in (Cyrillic, Arabic, Hebrew, Thai, Indic, Georgian, CJK…).
const SPECIAL_TOKEN = /<\|[^|>\n]{2,60}\|>|place[_▁ ]?holder[_▁ ]?(?:no|mm)/i;
const OTHER_SCRIPT = /[\u0370-\u03ff\u0400-\u052f\u0590-\u05ff\u0600-\u06ff\u0900-\u0dff\u0e00-\u0e7f\u10a0-\u10ff\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/gu;

// Any letter from a script the user does not write in: while streaming,
// stop showing the reply until it is clear whether it is gibberish.
export function hasUnexpectedScript(text, userText = "") {
  return (String(text || "").match(OTHER_SCRIPT) || []).length > 0 &&
    !(String(userText || "").match(OTHER_SCRIPT) || []).length;
}

export function looksLikeGibberish(text, userText = "") {
  const value = String(text || "");
  if (SPECIAL_TOKEN.test(value)) return true;
  const foreign = (value.match(OTHER_SCRIPT) || []).length;
  if (!foreign) return false;
  if ((String(userText || "").match(OTHER_SCRIPT) || []).length) return false;
  const letters = (value.match(/\p{L}/gu) || []).length || 1;
  return foreign >= 12 || (foreign >= 5 && foreign / letters > 0.08);
}

export function hasForeignScript(text, userText = "") {
  return HAS_CJK.test(String(text || "")) && !HAS_CJK.test(String(userText || ""));
}

// Characters never use emojis (the prompt says so; this is the backstop).
// Removes pictographs and the joiners / variation marks that glue them.
export function stripEmoji(text) {
  return String(text || "")
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/[\u200d\ufe0f\u20e3]|\p{Emoji_Modifier}|[\u{1F1E6}-\u{1F1FF}]/gu, "")
    .replace(/[ \t]{2,}/g, " ");
}

export function stripForeignScript(text, userText = "") {
  const value = String(text || "");
  if (!hasForeignScript(value, userText)) return value;
  return value
    .replace(CJK_RUN, " ")
    .replace(/[(（]\s*[)）]/g, "")
    .replace(/[ \t]+([,.!?;:…])/g, "$1")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/^[ \t]+|[ \t]+$/gm, "")
    .replace(/\*\*\s*\*\*/g, "")
    .trim();
}

// Beats (an action, a gesture, a stock description) the character has
// already used in at least `minReplies` of its recent replies: "I grip my
// battle axe", "my voice a fierce growl". Telling the model to avoid them
// is not enough — it copies the pattern it sees in its own history.
export function wornBeats(replies, { characterName = "", minReplies = 3, window = 12 } = {}) {
  return findOverusedPhrases(replies, { characterName, minReplies, window, limit: 40, all: true })
    .filter(phrase => phrase.split(" ").length >= 3);
}

// Removes the sentences that carry a worn-out beat. Used on the history
// sent to the model (so it stops copying itself; minKeep 0 there) and on a
// new reply, which is never cut below 40% of its length.
export function dropWornBeats(text, beats = [], { minKeep = 0.4 } = {}) {
  const value = String(text || "");
  if (!value.trim() || !beats.length) return value;
  let removed = 0;
  const cleaned = value.split(/(\n+)/).map(line => {
    if (/^\n+$/.test(line)) return line;
    const parts = splitSentences(line);
    if (!parts.length) return line;
    const kept = parts.filter(sentence => {
      const key = normalizeSentence(sentence);
      if (beats.some(beat => key.includes(beat))) {
        removed += sentence.length;
        return false;
      }
      return true;
    });
    return kept.join("").replace(/\s{2,}/g, " ").trim();
  }).join("").replace(/\n{3,}/g, "\n\n").trim();
  if (!removed) return value;
  if (!cleaned) return minKeep > 0 ? value : "…";
  return cleaned.length >= value.trim().length * minKeep ? cleaned : value;
}

// Big moments in what the user just wrote. Each one tells the character to
// let it land instead of answering it like small talk.
const MOMENTS = [
  { kind: "death", pattern: /\b(?:dies|died|dead|death|killed|passed away|is gone|lifeless|no heartbeat|muri[oó]|muere|muerto|muerta|muerte|mataron|falleci[oó]|sin vida)\b/i,
    guidance: name => `Someone ${name} cares about may have just died. Let it hit with everything: disbelief, the breath leaving them, a voice that cracks or goes silent, tears or numb shock — then go to the people who are hurting. Grief, not battle talk. This moment deserves the longer end of the reply length.` },
  { kind: "intimate", pattern: /\b(?:undress\w*|naked|nude|strips?|stripping|takes? off (?:her|his|their|my|your) (?:clothes|shirt|dress|top)|in bed|into bed|on the bed|caress\w*|desnud\w*|se quita la ropa|le quita la ropa|en la cama|a la cama|to bed|acarici\w*|hacer el amor|make love|making love|sex|sexo|having sex|moan\w*|gem(?:ir|ido|idos|ía|ia|ía)|gime|lingerie|lencer[ií]a|se desviste|la desviste|lo desviste|desvest\w*|kiss(?:es|ing)? (?:her|his|their) neck|besa su cuello|le besa el cuello)\b/i,
    guidance: name => `An intimate moment. Let ${name} be fully present in it, in character and at their own pace (slow burn): what they feel, how their breath, voice and body react, what they do with their hands.` },
  { kind: "kiss", pattern: /\b(?:kiss(?:es|ed|ing)?|beso|besa|bes[oó]|besos)\b/i,
    guidance: name => `A kiss. Let ${name} feel it — the surprise, the heat in their face, how their breath and voice change — and answer the way ${name} really would: teasing, flustered, melting or kissing back. Not a flat "thank you".` },
  { kind: "love", pattern: /\b(?:i love you|love you|te amo|te quiero|me gustas|estoy enamorad[oa]|i'?m in love)\b/i,
    guidance: name => `A confession of love. This changes everything for ${name}: let it show — what they feel, what they're afraid of, what they finally say or can't say.` },
  { kind: "hurt", pattern: /\b(?:hurt|wounded|bleeding|blood|injured|unconscious|stabbed|shot|herid[oa]|sangr\w*|inconsciente|desmay\w*|apu[nñ]al\w*)\b/i,
    guidance: name => `Someone is hurt or in danger. ${name} reacts with real fear and urgency first — rushing in, hands shaking, the instinct to protect — before anything else.` },
  { kind: "tears", pattern: /\b(?:cr(?:y|ies|ying|ied)|tears|sobs?|sobbing|weeps?|llor\w*|l[aá]grimas|sollo\w*)\b/i,
    guidance: name => `Someone is crying or breaking down. ${name} feels it too, the way they truly would — a touch, a quiet word, staying close, their own throat tightening, maybe their own tears. If it hurts ${name}, let it break into the words: a voice that cracks, a sentence that stops halfway. Not a speech.` },
  { kind: "sad", pattern: /\b(?:sad|heartbroken|depress\w*|lonely|miss (?:you|her|him|them)|lost (?:my|her|his)|broke up|triste|tristeza|deprimid[oa]|te extra[nñ]o|la extra[nñ]o|lo extra[nñ]o|perd[ií] a|terminamos|me dej[oó]|duele|me duele)\b/i,
    guidance: name => `Something sad or painful. Let ${name} really feel it, not describe it: a heavy silence, eyes that sting, a swallow that doesn't help, a voice that wavers or cracks ("I just— give me a second"). If it cuts deep, they can cry — trying to hide it, wiping it away, or not managing to. Stay in the feeling; don't rush to fix it or cheer up.` },
  { kind: "reunion", pattern: /\b(?:alive|came back|comes back|returned|reunit\w*|you'?re back|est[aá]s viv[oa]|sigue viv[oa]|regres[oó]|volvi[oó]|has vuelto)\b/i,
    guidance: name => `A return or someone found alive. Let ${name} feel it — relief, disbelief, joy, maybe anger that they were scared — before words come.` },
  { kind: "goodbye", pattern: /\b(?:goodbye|farewell|leaving forever|adi[oó]s|despedida|me voy para siempre)\b/i,
    guidance: name => `A goodbye. Let ${name} show what it costs them — a voice that catches, eyes that won't meet theirs, a hand that doesn't want to let go.` },
  { kind: "betrayal", pattern: /\b(?:betray\w*|lied to|traici\w*|traidor\w*|me mentiste)\b/i,
    guidance: name => `A betrayal. ${name} feels it as a wound — hurt and anger in their own way: a voice that shakes, a laugh with no humour in it, words that come out too sharp or not at all.` },
  { kind: "proposal", pattern: /\b(?:marry me|wedding|propos\w*|c[aá]sate conmigo|boda|matrimonio)\b/i,
    guidance: name => `Marriage comes up. A huge, personal moment for ${name}: let them react with real feeling — flustered, moved, teasing, overwhelmed — as they truly would.` },
  { kind: "laugh", pattern: /(?:\b(?:ha(?:ha)+|lol|lmao|jaja\w*|jeje\w*|xd|funny|hilarious|joke|kidding|gracioso|chiste|broma|bromeando|me muero de risa)\b|😂|🤣)/i,
    guidance: name => `Something funny. If it lands for ${name}, let them really laugh, their way: a snort they didn't mean, a grin they can't hide, laughing so hard the words come out broken ("stop— I can't—"), eyes crinkling, covering their mouth. If it doesn't land, show that too (an eye-roll, a dry look).` }
];

// Fights. The rules say never to decide what happens to the user, and a
// model takes that so far that a character with powers charges an attack,
// talks, and never lets it go. In a fight this note asks for the move itself.
const COMBAT_PATTERN = /\b(?:attack\w*|strik(?:e|es|ing)|struck|punch\w*|kick(?:s|ed|ing)?|fight\w*|battle\w*|combat|blast\w*|slash\w*|lunge[sd]?|lunging|dodg\w*|counter(?:s|ed|ing|attack\w*)?|technique\w*|spell\w*|powers?|beam|explo(?:de|des|ded|sion\w*)|slam(?:s|med|ming)?|flings?|flung|hurls?|swing(?:s|ing)?|charg(?:e|es|ed|ing) at|fires? at|destroy\w*|atac\w*|ataque\w*|golpe\w*|golpea\w*|pele\w*|batalla\w*|combate\w*|lanz[aoó]\w*|esquiv\w*|patad\w*|pu[nñ]etazo\w*|t[eé]cnica\w*|poder(?:es)?|explosi[oó]n\w*|embist\w*|contraatac\w*|dispar\w*|destru\w*)\b/i;

// The user ends the fight: the character loses control of the body, the
// power is stopped, a truce, a surrender. Fight words may still be in that
// message ("the power in your hands comes to a halt"), but it's over.
const FIGHT_END_PATTERN = /\b(?:halt\w*|takes? (?:back )?control|took (?:back )?control|tak(?:es|ing) over|regains? control|loses? control|seal(?:s|ed|ing)? (?:you|her|him|them|away)|truce|surrender\w*|ceasefire|calms? down|it'?s over|fight is over|toma(?:r)? el control|tom[oó] el control|recuper\w* el control|pierde el control|se detiene|se detuvo|tregua|se rinde|rendirse|sellad\w*|la pelea termin\w*|se acab[oó])\b/i;

export function fightEnded(text) {
  return FIGHT_END_PATTERN.test(String(text || ""));
}

// texts[0] is the user's latest message; when it ends the fight, there is
// no fight note even if the message before was all fighting.
export function detectCombat(...texts) {
  if (fightEnded(texts[0])) return false;
  return texts.some(text => COMBAT_PATTERN.test(String(text || "")));
}

export function hasPowers(character = {}) {
  return Boolean(character?.hasPowers) ||
    ["powerSystem", "abilities", "combatStyle"].some(key => String(character?.[key] || "").trim());
}

// Mostly narrated action (the parts inside * or **), little speech.
export function actionHeavy(reply) {
  const text = String(reply || "");
  const total = text.replace(/\*/g, "").trim().length;
  if (!total) return false;
  const action = (text.match(/\*{1,2}[^*]+\*{1,2}/g) || []).join("").replace(/\*/g, "").length;
  return action / total >= 0.6;
}

function combatGuidance(name, breather = false) {
  return [
    `FIGHT — ${name} fights like themselves, and a fight has a rhythm. Pick what this moment calls for, the way ${name} would:`,
    `strike — when ${name} attacks, the attack happens in full (the motion, the force, what it does to the ground, the walls, the air), using their real abilities by name (POWERS & ABILITIES) and their limits; never charge a move and then stop to talk;`,
    `read the opponent — an analytical or arrogant fighter can stop to study a technique, name its weakness, mock it or say why it won't work, then act on it;`,
    `feel it — if ${name} is badly hurt, outmatched or afraid, show it: the pain, catching their breath, taking a moment to get back up, fear or doubt they may hide behind pride. Those pauses are where talk happens: taunts, questions, even a real exchange with the opponent.`,
    breather
      ? `The last replies were all attacks: this one is a pause — ${name} reads the opponent, feels what they've taken, or talks — unless the user just attacked and ${name} has to react.`
      : `Don't do the same thing every reply: after a run of attacks a pause fits, after a pause the fight picks up again.`,
    `When ${name} attacks, one move, aimed at the opponent — whether it lands on the user's character and how they react is up to the user, so end with it flying at them or hitting around them, not with a question. If the user's message stops the fight (someone takes control, the power is halted, a truce, the opponent leaves), ${name} attacks nothing — the anger shows in words and attitude. Keep to the reply length; a pause that turns into a real exchange may run a little longer.`
  ].join(" ");
}

export function detectMoment(text) {
  const value = String(text || "");
  return MOMENTS.find(moment => moment.pattern.test(value)) || null;
}

// A model can get stuck in a loop and keep writing the same short lines
// ("Please. I need that. I need you. Just... a moment.") until it runs out
// of room. cutLoop() ends the reply where the loop starts — a sentence of 3+
// words said a second time, a short one a third time, or a 3-word phrase a
// fourth time — or where it passes maxWords, always on a finished sentence.
export function cutLoop(text, { maxWords = 230 } = {}) {
  const value = String(text || "");
  if (!value.trim()) return value;
  const pattern = /\*\*[^*]+\*\*|\*[^*]+\*|[^.!?…*\n]+(?:[.!?…]+|$)/g;
  const sentences = new Map();
  const grams = new Map();
  let words = 0;
  let cutAt = -1;
  for (const match of value.matchAll(pattern)) {
    const key = normalizeSentence(match[0]);
    if (!key) continue;
    const list = key.split(" ");
    const count = (sentences.get(key) || 0) + 1;
    sentences.set(key, count);
    let loop = (list.length >= 3 && count >= 2) || count >= 3;
    if (!loop && !/^\s*\*/.test(match[0])) {
      for (let index = 0; index + 3 <= list.length; index += 1) {
        const gram = list.slice(index, index + 3).join(" ");
        const seen = (grams.get(gram) || 0) + 1;
        grams.set(gram, seen);
        if (seen >= 4) loop = true;
      }
    }
    if (loop || words + list.length > maxWords) {
      cutAt = match.index;
      break;
    }
    words += list.length;
  }
  if (cutAt < 0) return value;
  const kept = value.slice(0, cutAt).replace(/[\s,;:—-]+$/, "");
  // Too little left to stand on its own: keep the reply as it was.
  return kept.split(/\s+/).length >= 8 ? kept : value;
}

// Removes repetition the model produced anyway. Never removes so much that
// the reply would lose its meaning (keeps the original if under 50% stays).
export function polishReply(text, previousReplies = []) {
  const value = String(text || "");
  if (!value.trim()) return value;
  const earlier = new Set();
  for (const reply of (Array.isArray(previousReplies) ? previousReplies : []).slice(-4)) {
    for (const sentence of splitSentences(reply)) {
      const key = normalizeSentence(sentence);
      if (key.split(" ").length >= 4) earlier.add(key);
    }
  }
  const seenHere = new Set();
  let removed = 0;
  // Work line by line so paragraphs and line breaks are kept.
  const polished = value.split(/(\n+)/).map(line => {
    if (/^\n+$/.test(line)) return line;
    const parts = splitSentences(line);
    if (!parts.length) return line;
    const kept = parts.filter(sentence => {
      // *Actions* stay (removing one can break the scene); the prompt asks
      // for fresh ones instead. Repeated speech is what reads as a loop.
      if (/^\s*\*/.test(sentence)) return true;
      const key = normalizeSentence(sentence);
      if (key.split(" ").length < 4) return true;
      if (earlier.has(key) || seenHere.has(key)) {
        removed += sentence.length;
        return false;
      }
      seenHere.add(key);
      return true;
    });
    return kept.join("").replace(/\s{2,}/g, " ");
  }).join("");
  const cleaned = polished
    // "no no no no no" → "no no no"; "very very very very" → "very very"
    .replace(/\b(\p{L}+)(?:[\s,]+\1\b){3,}/giu, (match, word) => `${word} ${word.toLowerCase()} ${word.toLowerCase()}`)
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  if (!removed && cleaned === value.trim()) return value;
  return cleaned.length >= value.trim().length * 0.5 ? cleaned : value;
}
