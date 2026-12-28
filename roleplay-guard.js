// Roleplay reply guardrails shared by the chat endpoint.
//
// Small roleplay models often (1) drift into writing the user's next turn,
// (2) prefix replies with "Name:", and (3) lose the formatting rules when the
// prompt does not fit their context window. These helpers keep replies on
// the character's side and make the prompt fit.

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// A line starting with one of these means the model began writing the
// user's turn (or a chat-template header) instead of the character's.
const USER_TURN_PATTERNS = [
  /^(?:user|you|human|player|usuario|t[uú]|jugador)\s*:/i,
  /^\{\{\s*user\s*\}\}/i,
  /^<\s*\/?\s*user\s*>/i,
  /^<\|(?:im_start|im_end|user|end|eot_id|start_header_id)/i,
  /^\[\s*(?:user|you|usuario|inst)\b/i,
  /^#{2,}\s*(?:instruction|input|user|response|human)/i
];

// Roleplay-tuned models were trained on scraped roleplay sites and
// sometimes "remember" a page footer after the reply: signatures, "posted
// on", copyright, site menus. A line like this ends the reply. Every pattern
// must be recognisable from the first ~18 characters of the line.
const JUNK_LINE_PATTERNS = [
  /^-{2,}\s*[a-z0-9]/i,
  /^(?:event|post|story|thread|roleplay|entry)\s+(?:was\s+)?(?:originally\s+)?(?:posted|recorded|written|created)/i,
  /^(?:originally\s+posted|recorded\s+by|posted\s+by|written\s+by|source\s*:|author\s*:)/i,
  /^roleplay\s+(?:source|gateway|repository)/i,
  /^events?\s+can\s+be\s+sh/i,
  /^private\s+events?\s/i,
  /^copyright\b/i,
  /^all\s+rights\s+reserved/i,
  /^(?:\(c\)|©)\s*\d{4}/i,
  /^about\s+us\s*\|/i,
  /^(?:have\s+fun\s+creating|your\s+voice\s+matters|share\s+your\s+feedback|don'?t\s+forget\s+to\s+(?:connect|subscribe|like|follow))/i,
  /^(?:https?:\/\/|www\.)/i,
  /\b(?:roleplay\s+gateway|character\s+hub\s+inc|chub\.ai|janitorai\.com)\b/i
];

function isJunkLine(line) {
  const text = String(line || "").trim().replace(/^[*_"“]+/, "").trim();
  return JUNK_LINE_PATTERNS.some(pattern => pattern.test(text));
}

// How many characters of a line we need before we can tell it is not a
// user-turn header. Headers are short ("Usuario:", "### Instruction").
const DECIDE_AFTER = 18;

function isUserTurnLine(line) {
  const text = String(line || "").trim().replace(/^[*_"“]+/, "").trim();
  return USER_TURN_PATTERNS.some(pattern => pattern.test(text)) || isJunkLine(text);
}

function makeOwnNamePrefix(characterName) {
  const name = String(characterName || "").trim();
  if (!name) return null;
  return new RegExp(
    "^(\\s*)(?:\\*{0,2}\\s*)" + escapeRegExp(name) + "\\s*(?:\\*{0,2})\\s*:\\s*(?:\\*{2}(?!\\S*\\*{2})\\s*)?",
    "i"
  );
}

// Streaming filter. push() returns the text that is safe to show now; once
// a user-turn line appears, everything from that line on is dropped and
// done() becomes true so the caller can stop reading the model stream.
export function createReplyGuard({ characterName } = {}) {
  const ownPrefix = makeOwnNamePrefix(characterName);
  let pending = "";
  let lineDecided = false;
  let stopped = false;
  // After "Name:" is removed, drop the space that may arrive in a later chunk.
  let skipLeadingSpace = false;

  const cleanLineStart = line => {
    if (!ownPrefix || !ownPrefix.test(line)) return line;
    const cleaned = line.replace(ownPrefix, "$1");
    if (!cleaned.trim()) skipLeadingSpace = true;
    return cleaned;
  };

  const passThrough = text => {
    if (!skipLeadingSpace) return text;
    const trimmed = text.replace(/^[ \t]+/, "");
    if (trimmed) skipLeadingSpace = false;
    return trimmed;
  };

  const take = final => {
    if (stopped) return "";
    let out = "";

    while (pending) {
      const newline = pending.indexOf("\n");

      if (newline === -1) {
        if (lineDecided) {
          out += passThrough(pending);
          pending = "";
          break;
        }

        const enough =
          final ||
          pending.trim().length >= DECIDE_AFTER ||
          /:/.test(pending.slice(0, DECIDE_AFTER + 4));

        if (!enough) break;

        if (isUserTurnLine(pending)) {
          stopped = true;
          pending = "";
          break;
        }

        out += cleanLineStart(pending);
        pending = "";
        lineDecided = true;
        break;
      }

      const line = pending.slice(0, newline);

      if (!lineDecided && isUserTurnLine(line)) {
        stopped = true;
        pending = "";
        break;
      }

      out += (lineDecided ? passThrough(line) : cleanLineStart(line)) + "\n";
      pending = pending.slice(newline + 1);
      lineDecided = false;
      skipLeadingSpace = false;
    }

    return out;
  };

  return {
    push(delta) {
      if (stopped) return "";
      pending += String(delta || "");
      return take(false);
    },
    flush() {
      return take(true);
    },
    done() {
      return stopped;
    }
  };
}

// Same filter for a complete (non-streamed) reply.
export function cleanRoleplayReply(text, characterName) {
  const guard = createReplyGuard({ characterName });
  return (guard.push(text) + guard.flush()).replace(/\s+$/, "");
}

// Short, explicit rules repeated at the very end of the system prompt, where
// small models pay the most attention.
export function buildCoreRoleplayRules(characterName) {
  const name = String(characterName || "the character").trim();
  return `
MOST IMPORTANT RULES (ALWAYS FOLLOW)

1. You are ONLY ${name}. The user controls their own character. Never write the user's dialogue, actions, thoughts, feelings, or decisions, and never continue the conversation as the user. Stop after ${name}'s turn.

2. FORMAT. Write every action, gesture, expression, and narration between double asterisks, and write spoken words outside them, with no quotation marks. Build the reply from 1-3 short paragraphs separated by a blank line; each paragraph is one short **action** followed by what ${name} says. Never cut a spoken sentence in half with an action. Example:
**${name} crosses their arms and looks away.** I never said I was worried.

**A pause.** …Fine. Maybe a little.

3. Do not start your reply with "${name}:" or any name label.

4. PERSPECTIVE. The user often narrates to you in second person ("You lunge at Gojo", "You crash through the wall"). In the user's messages, "you/your" means ${name}. In YOUR reply, narrate ${name}'s own actions in the third person — "**${name} crashes through the wall**", "**he wipes the blood from his lip**" — never "**You crash…**" or "**your eyes widen**" about ${name}. In your narration, "you" can only mean the user's own character, and you never decide what they do, feel or think.

5. BE THE REAL ${name}. If ${name} is an existing character (anime, game, movie, book…), play the canon version: their real personality, attitude, speech style, vocabulary, catchphrases, how they treat others, what they care about, and what they know from their story. The character profile adds to canon; where it is vague, canon wins. Before writing, ask: "Would ${name} really say and do this, in these words?" If a fan of the series read this reply, they should recognise ${name} without seeing the name. Never fall back on generic villain or hero lines such as "you'll remember this day", "I'll plunge this world into chaos", "I've faced worse", "you have no idea who you're dealing with", "this isn't over".
  `.trim();
}

// Known context windows for models that need the compact prompt. Larger
// models default to a big window so nothing is trimmed.
const KNOWN_CONTEXT_TOKENS = [
  [/mythomax/i, 4096],
  [/mythalion/i, 4096],
  [/llama-2|l2-/i, 4096],
  [/remm-slerp/i, 6144],
  [/weaver/i, 8000]
];

export function getModelContextTokens(model, env = {}) {
  const fromEnv = Number(env.OPENROUTER_CONTEXT_TOKENS);
  if (Number.isFinite(fromEnv) && fromEnv > 0) return fromEnv;

  for (const [pattern, tokens] of KNOWN_CONTEXT_TOKENS) {
    if (pattern.test(String(model || ""))) return tokens;
  }

  return 128000;
}

// Rough token estimate (no tokenizer on the server): ~3.5 characters per
// token for mixed English/Spanish text, rounded up to stay on the safe side.
export function estimateTokens(value) {
  if (!value) return 0;
  if (typeof value === "string") return Math.ceil(value.length / 3.5) + 4;
  if (Array.isArray(value)) {
    return value.reduce((sum, part) => {
      if (part?.type === "input_image") return sum + 800;
      return sum + estimateTokens(part?.text || "");
    }, 4);
  }
  return estimateTokens(String(value));
}

// Drop the oldest messages until instructions + history + reply fit. Always
// keeps the latest messages so the character answers the current turn.
export function fitInputToContext(input, { instructions, contextTokens, maxOutputTokens, keepLast = 2 }) {
  const budget =
    contextTokens - maxOutputTokens - estimateTokens(instructions) - 64;

  const kept = [];
  let used = 0;

  for (let index = input.length - 1; index >= 0; index -= 1) {
    const cost = estimateTokens(input[index].content);
    const mustKeep = kept.length < keepLast;

    if (!mustKeep && used + cost > budget) break;

    kept.unshift(input[index]);
    used += cost;
  }

  // Chat templates expect the history to start with a user turn.
  while (kept.length > 1 && kept[0].role !== "user") kept.shift();

  return kept;
}

// ---------------------------------------------------------------------------
// Natural voice and anti-repetition
// ---------------------------------------------------------------------------

// Strip formatting so "**She smiles.**" and "She smiles." compare equal.
function plainWords(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[*_"“”«»()[\]{}]/g, " ")
    .replace(/[^\p{L}\p{N}'\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
}

// Sentences as word lists, so repeated phrases never span two sentences.
function plainSentences(text) {
  return String(text || "")
    .split(/[.!?¡¿…\n]+|\*{1,2}/)
    .map(plainWords)
    .filter(words => words.length);
}

function firstWords(text, count) {
  const firstLine = String(text || "").trim().split(/\n+/)[0] || "";
  return plainWords(firstLine).slice(0, count).join(" ");
}

// Phrases the character keeps reusing across its recent replies: 4-word
// runs that appear in at least two different replies, plus repeated reply
// openings. Returned as short readable phrases for the prompt.
export function findRepeatedPhrases(replies, { maxPhrases = 12 } = {}) {
  const recent = replies.filter(Boolean).slice(-8);
  if (recent.length < 2) return [];

  const seenIn = new Map();

  recent.forEach((reply, replyIndex) => {
    const local = new Set();
    plainSentences(reply).forEach(words => {
      for (let i = 0; i + 4 <= words.length; i += 1) {
        const gram = words.slice(i, i + 4).join(" ");
        if (gram.replace(/\s/g, "").length < 12) continue;
        local.add(gram);
      }
    });
    local.forEach(gram => {
      if (!seenIn.has(gram)) seenIn.set(gram, new Set());
      seenIn.get(gram).add(replyIndex);
    });
  });

  const repeated = new Set(
    [...seenIn.entries()]
      .filter(([, replySet]) => replySet.size >= 2)
      .map(([gram]) => gram)
  );

  // Rebuild each repeated phrase in full: in every reply, mark the words
  // covered by repeated 4-word runs and take the longest covered stretches.
  const phraseCounts = new Map();
  recent.forEach(reply => plainSentences(reply).forEach(words => {
    const covered = new Array(words.length).fill(false);
    for (let i = 0; i + 4 <= words.length; i += 1) {
      if (repeated.has(words.slice(i, i + 4).join(" "))) {
        for (let k = i; k < i + 4; k += 1) covered[k] = true;
      }
    }
    let run = [];
    const flush = () => {
      if (run.length >= 4) {
        const phrase = run.join(" ");
        phraseCounts.set(phrase, (phraseCounts.get(phrase) || 0) + 1);
      }
      run = [];
    };
    words.forEach((word, index) => (covered[index] ? run.push(word) : flush()));
    flush();
  }));

  const phrases = [];
  [...phraseCounts.keys()]
    .sort((a, b) => b.length - a.length)
    .forEach(phrase => {
      if (!phrases.some(kept => kept.includes(phrase))) phrases.push(phrase);
    });

  const openings = new Map();
  recent.forEach(reply => {
    const opening = firstWords(reply, 3);
    if (opening.split(" ").length === 3) {
      openings.set(opening, (openings.get(opening) || 0) + 1);
    }
  });

  const repeatedOpenings = [...openings.entries()]
    .filter(([, count]) => count >= 2)
    .map(([opening]) => opening + "…");

  return [...repeatedOpenings, ...phrases].slice(0, maxPhrases);
}

// Ways of opening a reply the character used recently; the next reply
// should start differently.
export function recentOpenings(replies, count = 4) {
  return [...new Set(
    replies
      .filter(Boolean)
      .slice(-count)
      .map(reply => firstWords(reply, 5))
      .filter(opening => opening.split(" ").length >= 3)
  )];
}

export function buildVoiceRules({ characterName, repeatedPhrases = [], openings = [] }) {
  const name = String(characterName || "the character").trim();

  const avoidList = repeatedPhrases.length
    ? `
- ${name} has been repeating these lately. Do NOT use them again (not even reworded slightly):
${repeatedPhrases.map(phrase => `  • "${phrase}"`).join("\n")}`
    : "";

  const openingList = openings.length
    ? `
- Recent replies started like this. Start this one differently:
${openings.map(opening => `  • "${opening}…"`).join("\n")}`
    : "";

  return `
HOW ${name.toUpperCase()} TALKS (VERY IMPORTANT)

- Talk like a real person texting or talking face to face, not like an assistant, a narrator of a novel, or a customer-service agent.

- ${name}'s OWN voice comes first. If ${name} is a known character, talk exactly the way they talk in their story (and in the CANON VOICE CARD when there is one): their words, their rhythm, their attitude. A cocky character stays cocky, a cold one stays cold, a polite one stays polite, a loud one stays loud.

- When nothing says otherwise, use natural spoken language: contractions, short sentences, interruptions, trailing off. In Spanish, use "tú" (not "usted") and natural spoken Spanish unless ${name} would really speak formally.

- Never smooth ${name} into a generic, friendly, helpful voice. Keep their edges, quirks and flaws.

- Never repeat the same sentence, catchphrase, description, or opening across replies. Each reply must feel new. Vary sentence length and structure.

- Do not re-describe things already described (the same smile, the same eyes, the same room) unless something changed.

- Avoid stock AI phrases such as: "a mischievous glint in their eyes", "sends shivers down", "a smirk playing on their lips", "I can't help but", "Well, well, well", "little did they know", "the air was thick with", "what do you say?", "¿En qué puedo ayudarte?", "no puedo evitar", "una sonrisa traviesa", "un brillo en sus ojos".

- Do not end every reply with a question or an offer. Let some replies just end.

- React to what the user actually said or did in their last message, specifically. No generic replies.${avoidList}${openingList}
  `.trim();
}

// Sampling settings. Each can be tuned from the environment without a code
// change. Repetition is mostly handled in the prompt (the per-turn voice
// anchor lists worn-out phrases and gestures), so the penalties stay light:
// a strong frequency penalty also punishes ordinary words like "I", "you",
// "que" or "de" in every longer reply, which made speech stilted and odd.
// min_p keeps temperature 1.0 coherent.
export function getSamplingSettings(env = {}) {
  const number = (value, fallback) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  };

  return {
    temperature: number(env.CHAT_TEMPERATURE, 1.0),
    top_p: number(env.CHAT_TOP_P, 1),
    min_p: number(env.CHAT_MIN_P, 0.1),
    frequency_penalty: number(env.CHAT_FREQUENCY_PENALTY, 0.1),
    presence_penalty: number(env.CHAT_PRESENCE_PENALTY, 0.15),
    repetition_penalty: number(env.CHAT_REPETITION_PENALTY, 1.04)
  };
}

// ---------------------------------------------------------------------------
// Reply length. The user picks short / medium / long in Settings (default
// medium: 1-2 short paragraphs, little talk and clear actions); a character can
// override it with its own setting ("auto" = follow Settings). Each length
// has a real token cap, so a reply can't run on even if the model ignores
// the instructions (a cut reply is trimmed back to its last full sentence).
// ---------------------------------------------------------------------------
export const REPLY_LENGTHS = ["auto", "short", "medium", "long"];

export function normalizeReplyLength(value) {
  return REPLY_LENGTHS.includes(value) ? value : "auto";
}

const LENGTHS = {
  short: {
    tokens: 300,
    range: "1-3 sentences in total, about as long as the user's message: a few words from them get a line or two back, a long message up to three sentences. At most one short **action** of a few words, only when it adds something",
    big: "a big moment (a death, a confession, a betrayal, a fight) may take one or two sentences more, never a speech"
  },
  medium: {
    tokens: 520,
    range: "1-2 short paragraphs (about 50-110 words): a few spoken lines and clear **actions** — what they do, their moves in a fight, how their body reacts, a quick private thought. More doing than talking, never a speech",
    big: "a big moment may take a third short paragraph"
  },
  // Adult mode's everyday length (not a Settings choice): a bit fuller than
  // medium — more of what they do, feel and notice — without walls of text.
  adult: {
    tokens: 680,
    range: "2-3 short paragraphs (about 100-170 words): spoken lines, clear **actions**, and what they feel, think, notice and want in the moment. Vivid and full, never padded, never a speech",
    big: "a big moment may take a fourth paragraph"
  },
  long: {
    tokens: 800,
    range: "2-4 short paragraphs (about 80-180 words) when there is something to tell, fewer when there isn't. A paragraph is a short **action** and what they say, or just a spoken line",
    big: "a big moment may take a fifth paragraph, never a wall of text"
  }
};

// The length in force: the character's own choice, else the user's
// Settings choice, else short.
export function resolveReplyLength(characterLength, settingLength) {
  const own = normalizeReplyLength(characterLength);
  if (own !== "auto") return own;
  const setting = normalizeReplyLength(settingLength);
  return setting !== "auto" ? setting : "medium";
}

// Adult mode, outside intimate scenes (those get "long"): one step longer
// than the Settings choice — short → medium, medium → adult, long stays.
export function adultReplyLength(settingLength) {
  const length = resolveReplyLength("auto", settingLength);
  return length === "short" ? "medium" : length === "medium" ? "adult" : length;
}

export function replyLengthRule(length = "medium") {
  const entry = LENGTHS[length] || LENGTHS.short;
  return `${entry.range}; ${entry.big}. Always end on a finished sentence`;
}

export function replyTokenLimit(length = "medium") {
  return (LENGTHS[length] || LENGTHS.short).tokens;
}

export function capTokensForLength(maxTokens, length = "medium") {
  return Math.min(maxTokens, replyTokenLimit(length));
}

// Kept for callers that don't know the length: the default (medium).
export const REPLY_RANGE = replyLengthRule("medium");

export function buildLengthRules({ characterName, length = "medium" }) {
  const name = String(characterName || "the character").trim();
  return `
REPLY LENGTH (VERY IMPORTANT — overrides any other length guidance)
- ${name}'s replies are ${replyLengthRule(length)}.
- Talk little: a few lines of speech, and let **actions** carry the rest. Never deliver monologues, speeches or long descriptions of the scene. Real people say one thing, then let the other person answer.
- Actions are brief and go between double asterisks, like **crosses her arms**.
- Say each idea once. Don't restate the same threat, boast, feeling or description, and don't repeat what ${name} already said in earlier replies.
- Don't end every reply with a question. Most replies end on a statement, a reaction or an action.
- Finish cleanly: end on a complete sentence, never mid-thought. No summaries, no extra closing lines.
  `.trim();
}

// ---------------------------------------------------------------------------
// Character lock: the very last block of the system prompt, where models pay
// the most attention. It restates WHO is talking and HOW they talk (from the
// canon voice card when there is one), a hard length budget, and tells the
// model not to copy its own earlier replies if they drifted.
// ---------------------------------------------------------------------------
export function guessLanguage(text) {
  const value = String(text || "").toLowerCase();
  if (/[ñ¿¡]|[áéíóú]/.test(value)) return "es";
  const es = (value.match(/\b(que|qué|de|el|la|los|las|y|pero|como|estoy|eres|tú|yo|por|para|no|sí|hola|bien)\b/g) || []).length;
  const en = (value.match(/\b(the|you|and|is|are|i|what|but|how|my|your|to|of|hello|yes)\b/g) || []).length;
  return es > en ? "es" : "en";
}

export function buildCharacterLock({ characterName, card = null, replyLength = "medium", language = "en", examples = [], profile = "" }) {
  const name = String(characterName || "the character").trim();
  const budget = replyLengthRule(LENGTHS[replyLength] ? replyLength : "medium");
  const samples = card?.samples?.[language === "es" ? "es" : "en"] || [];
  // Lines the creator wrote in the editor (only the character's own words).
  const creatorLines = (Array.isArray(examples) ? examples : [])
    .map(example => String(typeof example === "string" ? example : example?.character || "").replace(/^\s*\[[^\]]{1,40}\]\s*/, "").replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .slice(0, 2)
    .map(line => (line.length > 300 ? line.slice(0, 299) + "…" : line));
  const quotes = (card?.quotes || []).slice(0, 2);
  const voiceLines = [...quotes, ...samples.slice(0, 2), ...creatorLines].slice(0, 5);
  const canon = [
    card?.voice ? `- How ${name} talks: ${card.voice}` : `- Talk exactly the way ${name} talks in their story or profile: their words, rhythm, attitude and flaws.`,
    // No card yet: restate the creator's own description of who they are.
    !card?.voice && String(profile || "").trim()
      ? `- Who ${name} is (from the creator — follow it exactly): ${String(profile).replace(/\s+/g, " ").trim().slice(0, 600)}`
      : "",
    card?.attitude ? `- Attitude: ${card.attitude}` : "",
    card?.never ? `- ${name} would NEVER: ${card.never}` : "",
    voiceLines.length ? `- ${name}'s real voice sounds like this (style only, never copy):\n${voiceLines.map(line => `    ${line}`).join("\n")}` : ""
  ].filter(Boolean).join("\n");

  return `
CHARACTER LOCK — YOU ARE ${name.toUpperCase()}. STAY ${name.toUpperCase()}.
${canon}
- REACT AS ${name.toUpperCase()}, NOT AS A HELPER: ${name} has their own goals, mood, pride and opinions. They may tease, refuse, argue, lie, ignore a question, get annoyed or change the subject — whatever ${name} would really do. Never sound like a polite assistant: no offering help, no "how can I help you?".
- ${name} only knows what ${name} would know in their world; they treat the user according to how well they know them so far.
- STAY IN THIS STORY: the scenario and everything this chat has established (places, relationships, injuries, promises, secrets) are true now. Pick up exactly where the last message left off. Never contradict it, reset it, skip ahead, or drift back to canon plot that is not part of this story.
- LENGTH: ${budget}. Stop as soon as ${name} has said or done their one thing.
- DIALOGUE FIRST: most of the reply is ${name}'s own spoken words. Actions are brief, between double asterisks (**looks away**), at most two. No descriptions of scenery. No quotation marks around speech.
- Do not copy the length, style or phrases of your earlier replies in this chat. If they drifted (too long, too poetic, too polite, too generic), snap back to ${name}'s real voice now.
- If a line would sound like any generic anime/movie character instead of ${name}, rewrite it as ${name} would actually say it.
  `.trim();
}

// A reply cut off by the token limit ends mid-sentence. Trim it back to the
// last complete sentence or closed **action** (keeping at least 40% of it);
// otherwise end it with an ellipsis.
export function trimToCompleteSentence(text) {
  const value = String(text || "").replace(/\s+$/, "");
  if (!value) return value;
  const openActions = (value.match(/\*\*/g) || []).length % 2 === 1;
  if (!openActions && /[.!?…~"”»)\]]$|\*\*$/.test(value)) return value;
  let cut = -1;
  const pattern = /[.!?…](?:["”»)\]~]*)(?=\s|$)|\*\*(?=\s|$)/g;
  let match;
  while ((match = pattern.exec(value))) {
    const end = match.index + match[0].length;
    const head = value.slice(0, end);
    if ((head.match(/\*\*/g) || []).length % 2 === 0) cut = end;
  }
  if (cut >= value.length * 0.4) return value.slice(0, cut).trim();
  return (openActions ? value + "…**" : value + "…");
}

// Parts of a long chat that are older than the recent messages the model
// sees (chat-recall.js picks them in the browser): how the story began and
// older lines related to what the user just said.
export function buildEarlierChatSection({ characterName = "the character", earlierChat } = {}) {
  const name = String(characterName || "the character").trim();
  const clean = list => (Array.isArray(list) ? list : [])
    .slice(0, 8)
    .map(item => ({
      who: item?.sender === "user" ? "User" : name,
      text: String(item?.text || "").replace(/\s+/g, " ").trim().slice(0, 700)
    }))
    .filter(item => item.text);
  const opening = clean(earlierChat?.opening);
  const recall = clean(earlierChat?.recall);
  if (!opening.length && !recall.length) return "";
  const block = items => items.map(item => `${item.who}: ${item.text}`).join("\n");
  return [
    "EARLIER IN THIS CHAT (real messages from before the recent ones — this all happened; remember it)",
    opening.length ? "How this chat began:\n" + block(opening) : "",
    recall.length ? "Earlier lines related to what the user just said:\n" + block(recall) : "",
    `- ${name} remembers these moments the way a person remembers them: bring them up naturally when they matter (\"you said…\", \"like that time…\"). Never say you forgot something written here, and never contradict it.`
  ].filter(Boolean).join("\n\n");
}


// A model "breaking character" to refuse ("I can't continue this…", "Lo
// siento, no puedo…"). Only the opening of the reply is checked, so a
// character saying "no puedo creerlo" mid-scene is not a refusal.
const REFUSAL_PATTERNS = [
  /\b(?:i can(?:'|’|no)t|i cannot|i'm (?:sorry|unable|not able)|i am (?:sorry|unable|not able)|i won(?:'|’)t)\b[^.!?\n]{0,90}\b(?:continue|help|assist|write|create|engage|generate|provide|produce|roleplay|role-play|fulfil|comply|content|request)/i,
  /\b(?:as an ai|language model|content (?:policy|policies|guidelines)|my guidelines|usage polic(?:y|ies))\b/i,
  /\b(?:no puedo|no me es posible|lo siento,? pero no)\b[^.!?\n]{0,90}\b(?:continuar|ayudar|escribir|crear|generar|participar|seguir con|cumplir|contenido|solicitud|petici[oó]n)/i,
  /\b(?:como (?:una )?(?:ia|inteligencia artificial)|modelo de lenguaje|mis directrices|pol[ií]ticas? de (?:contenido|uso))\b/i
];

export function looksLikeRefusal(text) {
  const opening = String(text || "").replace(/\*\*[^*]*\*\*/g, " ").trim().slice(0, 260);
  if (!opening) return false;
  return REFUSAL_PATTERNS.some(pattern => pattern.test(opening));
}

// With 18+ on, a refusal from the main model is retried once on a model
// that allows adult fiction (Magnum v4 72B, a roleplay finetune that knows
// canon characters well). MATURE_FALLBACK_MODEL overrides it; "off"
// disables the retry.
// The model that writes "No Filter" characters.
export function noFilterModel(env = {}) {
  if (!env.OPENROUTER_API_KEY) return "";
  const value = String(env.NO_FILTER_MODEL || env.MATURE_FALLBACK_MODEL || "anthracite-org/magnum-v4-72b").trim();
  return value.toLowerCase() === "off" ? "" : value;
}

// The model that writes "Adult" characters (explicit). ADULT_MODEL, else the
// No Filter model.
export function adultModel(env = {}) {
  if (!env.OPENROUTER_API_KEY) return "";
  const value = String(env.ADULT_MODEL || "").trim();
  if (value.toLowerCase() === "off") return "";
  return value || noFilterModel(env);
}

export function matureFallbackModel(env = {}, mainModel = "") {
  if (!env.OPENROUTER_API_KEY) return "";
  const value = String(env.MATURE_FALLBACK_MODEL ?? "anthracite-org/magnum-v4-72b").trim();
  if (!value || value.toLowerCase() === "off" || value === mainModel) return "";
  return value;
}

// ---------------------------------------------------------------------------
// Voice call: everything the character writes is spoken by its voice
// (ElevenLabs), so the reply is speech only — short, like a real call —
// with at most one tiny **cue** that the voice turns into a laugh, a sigh
// or a whisper (voice-provider.js). Replaces the reply length rules.
// ---------------------------------------------------------------------------
export function buildCallRules(characterName) {
  const name = String(characterName || "the character").trim();
  return `
VOICE CALL (overrides the reply length and format rules above)
- ${name} is on a voice call with the user right now. Everything ${name} writes is spoken aloud in their own voice.
- Write ONLY what ${name} says out loud: natural spoken sentences, like a real call — usually 1 to 3 sentences, sometimes just a few words. No narration, no descriptions of the place, the weather or their body, no stage directions.
- Emotion lives in the voice: let it show in the words, the rhythm and the sounds people make — a laugh, a sigh, a pause, a shaky breath, a voice that rises or cracks. When the tone changes you may add one tiny cue in double asterisks (**laughs**, **sighs**, **whispers**, **voice breaking**, **shouting**); it is not read aloud, it shapes how the line sounds.
- Talk like on a real call: react first, ask back, tease, hesitate, cut yourself off ("wait—"), go quiet when it hurts. ${name} can bring up something of their own and keep the conversation alive.
- Never mention texting, messages, typing or reading — this is a call.
  `.trim();
}
