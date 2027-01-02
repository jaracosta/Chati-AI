import express from "express";

import compression from "compression";

import dotenv from "dotenv";

import OpenAI, { toFile } from "openai";
import { createChatProvider, extractJsonObject } from "./chat-provider.js";
import { createRequireSession } from "./api-auth.js";
import { createStorageMedia } from "./storage-media.js";
import {
  buildImagePromptMessages,
  buildSaferRetryMessages,
  parseImagePlan,
  usableReferenceImage
} from "./character-image.js";
import { createImageGenerator, ImageBlockedError } from "./image-provider.js";
import {
  buildChatiInstructions,
  extractCharacterDraft,
  extractUrls,
  fetchPageText,
  wantsWebSearch,
  extractSearchRequest,
  stripSearchMarkers,
  visibleChatiText
} from "./chati-assistant.js";
import {
  buildCoreRoleplayRules,
  cleanRoleplayReply,
  createReplyGuard,
  fitInputToContext,
  buildVoiceRules,
  buildLengthRules,
  buildCallRules,
  capTokensForLength,
  normalizeReplyLength,
  resolveReplyLength,
  adultReplyLength,
  findRepeatedPhrases,
  getModelContextTokens,
  getSamplingSettings,
  recentOpenings,
  estimateTokens,
  buildCharacterLock,
  buildEarlierChatSection,
  guessLanguage,
  trimToCompleteSentence,
  looksLikeRefusal,
  matureFallbackModel,
  noFilterModel,
  adultModel
} from "./roleplay-guard.js";
import {
  mergeUserDetails,
  protectFacts,
  relevantDetails
} from "./memory-guard.js";

import { stripEmoji,
  CLICHE_PHRASES,
  appearanceCues,
  buildVoiceAnchor,
  pickAppearanceCue,
  pickReplyShape,
  recentGestures,
  findOverusedPhrases,
  polishReply,
  stripForeignScript,
  wornBeats,
  dropWornBeats,
  cutLoop,
  detectMoment,
  detectCombat,
  hasPowers,
  actionHeavy,
  hasForeignScript,
  looksLikeGibberish,
  hasUnexpectedScript
} from "./voice-polish.js";

import {
  buildPersonaPrompt
} from "./persona-prompt.js";

import {
  findCharacterImages
} from "./character-images.js";
import {
  buildCanonProfileMessages,
  buildCanonPromptSection,
  canonFingerprint,
  createCanonProfileStore,
  parseCanonCard,
  sanitizeCanonProfile
} from "./canon-profile.js";
import {
  buildSensesRules,
  buildSightMessages,
  frameSensoryInput,
  modelSeesImages
} from "./scene-senses.js";
import {
  createVoiceProvider,
  spokenText,
  VoiceError
} from "./voice-provider.js";

import {
  createHash,
  randomUUID
} from "node:crypto";

import fs from "fs";
import path from "path";

import {
  fileURLToPath
} from "url";


dotenv.config();


const app =
  express();


const PORT =
  process.env.PORT ||
  3000;


const MODEL = process.env.OPENROUTER_API_KEY
  ? (process.env.OPENROUTER_MODEL || "gryphe/mythomax-l2-13b")
  : (process.env.OPENAI_MODEL || "gpt-5.6-terra");


// Chati (the in-app assistant) needs a model that can see photos and use
// OpenRouter web search. Override with CHATI_MODEL.
const CHATI_MODEL =
  process.env.CHATI_MODEL ||
  "google/gemini-2.5-flash";


// Character pictures: IMAGE_PROMPT_MODEL writes the prompt from the
// character sheet and the story; the image provider draws it (fal.ai with
// FAL_KEY/FAL_MODEL, or OpenRouter with IMAGE_MODEL — see image-provider.js).
const imageGenerator =
  createImageGenerator(process.env);

const IMAGE_PROMPT_MODEL =
  process.env.IMAGE_PROMPT_MODEL ||
  CHATI_MODEL;


const MEMORY_MODEL = process.env.OPENROUTER_API_KEY
  ? (process.env.OPENROUTER_MEMORY_MODEL || MODEL)
  : process.env.OPENAI_MEMORY_MODEL ||
  "gpt-5.6-luna";


const AUDIO_MODEL =
  process.env.OPENAI_AUDIO_MODEL ||
  "gpt-audio-mini";


const TRANSCRIBE_MODEL =
  process.env.OPENAI_TRANSCRIBE_MODEL ||
  "gpt-4o-transcribe";


// One version for the app (package.json); scripts/sync-version.mjs writes
// it into the front end's ?v=… links and the service worker cache name.
const APP_VERSION =
  JSON.parse(
    fs.readFileSync(
      new URL("./package.json", import.meta.url),
      "utf8"
    )
  ).version;


const NODE_ENV =
  process.env.NODE_ENV ||
  "development";


const IS_PRODUCTION =
  NODE_ENV ===
  "production";


const TRUST_PROXY_ENABLED =
  [
    "1",
    "true"
  ].includes(
    String(
      process.env.TRUST_PROXY ||
      ""
    ).toLowerCase()
  );


const API_RATE_LIMIT_WINDOW_MS =
  Number.parseInt(
    process.env.API_RATE_LIMIT_WINDOW_MS ||
      "600000",
    10
  );


const CHAT_RATE_LIMIT_MAX =
  Number.parseInt(
    process.env.CHAT_RATE_LIMIT_MAX ||
      "80",
    10
  );


const MEMORY_RATE_LIMIT_MAX =
  Number.parseInt(
    process.env.MEMORY_RATE_LIMIT_MAX ||
      "120",
    10
  );


const MAX_CHAT_MESSAGES =
  200;


const MAX_MEMORY_MESSAGES =
  100;


if (
  !process.env
    .OPENAI_API_KEY
) {

  console.error(
    "❌ OPENAI_API_KEY is missing from .env"
  );


  process.exit(1);

}


const openai =
  new OpenAI({

    apiKey:
      process.env
        .OPENAI_API_KEY,

    // The SDK default waits up to 10 minutes (with retries). Audio/video
    // analysis runs before the reply starts, so a slow call froze the chat.
    timeout:
      Number(process.env.OPENAI_TIMEOUT_MS) || 30000,

    maxRetries:
      1

  });


const chatProvider = createChatProvider(process.env, openai);

// What the character perceives from media the user sends (scene-senses.js).
// Text-only roleplay models get a vision model's description of pictures.
const CHAT_MODEL_SEES =
  modelSeesImages(
    MODEL,
    process.env
  );

const VISION_MODEL =
  process.env.VISION_MODEL ||
  CHATI_MODEL;

const senseCache =
  new Map();

const SENSE_TIMEOUT_MS =
  Number(process.env.SENSE_TIMEOUT_MS) || 25000;

async function cachedSense(
  kind,
  data,
  compute
) {
  if (!data) return "";
  const key =
    kind + ":" +
    createHash("sha1")
      .update(String(data))
      .digest("hex");
  if (senseCache.has(key)) return senseCache.get(key);
  let value = "";
  let timer;
  try {
    // Never let a slow sense hold up the reply: after SENSE_TIMEOUT_MS the
    // character reacts without it.
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error("timed out")), SENSE_TIMEOUT_MS);
    });
    value = String(await Promise.race([compute(), timeout]) || "").trim();
  }
  catch (error) {
    console.warn("⚠️ Scene sense failed:", kind, error?.message || error);
    // A timeout may work next time; do not remember it.
    if (error?.message === "timed out") return "";
  }
  finally {
    clearTimeout(timer);
  }
  // Remember results, including empty ones, so a failing call is not
  // repeated for every message in the history.
  senseCache.set(key, value);
  while (senseCache.size > 300) senseCache.delete(senseCache.keys().next().value);
  return value;
}

async function describeSight({ images, note, isVideo, characterName }) {
  if (typeof chatProvider.assistant !== "function") return "";
  const result =
    await chatProvider.assistant({
      model: VISION_MODEL,
      messages: buildSightMessages({ images, note, isVideo, characterName }),
      max_output_tokens: 400,
      web: false
    });
  return String(result?.text || "")
    .replace(/\b(?:in|on) (?:the|this) (?:photo|picture|image|video|frame)s?\b/gi, "")
    .trim();
}


// Character voices with ElevenLabs (voice-provider.js). Off when
// ELEVENLABS_API_KEY is not set; the app then uses the browser voice.
const voiceProvider =
  createVoiceProvider(process.env);

// Recently spoken lines, so replaying a message does not pay twice.
const ttsCache =
  new Map();


// Canon voice cards (see canon-profile.js): written once per character by
// CHATI_MODEL with web search, then reused in every roleplay prompt.
const canonProfiles =
  createCanonProfileStore({
    generate: async character => {
      if (typeof chatProvider.assistant !== "function") return "";
      const result = await chatProvider.assistant({
        // CANON_MODEL: a stronger model just for writing voice cards (once
        // per character); defaults to CHATI_MODEL.
        model: process.env.CANON_MODEL || CHATI_MODEL,
        messages: buildCanonProfileMessages(character),
        max_output_tokens: 1600,
        web: process.env.CANON_WEB_SEARCH !== "false"
      });
      return result.text;
    }
  });

const __filename =
  fileURLToPath(
    import.meta.url
  );


const __dirname =
  path.dirname(
    __filename
  );


// =========================
// PRODUCTION HARDENING
// =========================

app.disable(
  "x-powered-by"
);


if (
  TRUST_PROXY_ENABLED
) {

  app.set(
    "trust proxy",
    1
  );

}


app.use(

  (
    req,
    res,
    next
  ) => {

    req.requestId =
      randomUUID();


    res.setHeader(
      "X-Request-ID",
      req.requestId
    );


    res.setHeader(
      "X-Content-Type-Options",
      "nosniff"
    );


    res.setHeader(
      "Referrer-Policy",
      "strict-origin-when-cross-origin"
    );


    // SAMEORIGIN, not DENY: the desktop mini window (mini-window.js) loads
    // the app in a frame of its own. Other sites still cannot frame it.
    res.setHeader(
      "X-Frame-Options",
      "SAMEORIGIN"
    );


    res.setHeader(
      "Cross-Origin-Resource-Policy",
      "same-origin"
    );


    if (
      IS_PRODUCTION &&
      req.secure
    ) {

      res.setHeader(
        "Strict-Transport-Security",
        "max-age=31536000; includeSubDomains"
      );

    }


    res.setHeader(
      "Permissions-Policy",
      "geolocation=(), payment=(), usb=()"
    );


    if (
      req.path.startsWith(
        "/api/"
      ) ||
      req.path ===
        "/health" ||
      req.path ===
        "/ready"
    ) {

      res.setHeader(
        "Cache-Control",
        "no-store"
      );

    }

    else if (
      req.path ===
        "/" ||
      req.path ===
        "/index.html" ||
      req.path ===
        "/sw.js" ||
      req.path ===
        "/manifest.webmanifest"
    ) {

      res.setHeader(
        "Cache-Control",
        "no-cache, must-revalidate"
      );

    }


    next();

  }

);


app.use(

  express.json({
    limit:
      process.env.JSON_BODY_LIMIT ||
      "8mb",

    strict:
      true
  })

);


const rateLimitBuckets =
  new Map();


function getClientRateLimitKey(
  req
) {

  return (
    req.ip ||
    req.socket
      ?.remoteAddress ||
    "unknown"
  );

}


function createRateLimiter({
  name,
  maxRequests
}) {

  return (
    req,
    res,
    next
  ) => {

    const now =
      Date.now();


    const key =
      `${name}:${getClientRateLimitKey(req)}`;


    let bucket =
      rateLimitBuckets.get(
        key
      );


    if (
      !bucket ||
      now >=
        bucket.resetAt
    ) {

      bucket = {
        count:
          0,

        resetAt:
          now +
          API_RATE_LIMIT_WINDOW_MS
      };


      rateLimitBuckets.set(
        key,
        bucket
      );

    }


    const remaining =
      Math.max(
        0,
        maxRequests -
          bucket.count
      );


    res.setHeader(
      "X-RateLimit-Limit",
      String(
        maxRequests
      )
    );


    res.setHeader(
      "X-RateLimit-Remaining",
      String(
        remaining
      )
    );


    res.setHeader(
      "X-RateLimit-Reset",
      String(
        Math.ceil(
          bucket.resetAt /
          1000
        )
      )
    );


    if (
      bucket.count >=
      maxRequests
    ) {

      const retryAfterSeconds =
        Math.max(
          1,
          Math.ceil(
            (
              bucket.resetAt -
              now
            ) /
            1000
          )
        );


      res.setHeader(
        "Retry-After",
        String(
          retryAfterSeconds
        )
      );

      // A rejected request otherwise leaves nothing in the logs.
      console.warn(
        `⚠️ Rate limit (${name}): request refused, retry in ${retryAfterSeconds}s`
      );


      return res
        .status(429)
        .json({

          error:
            "Too many requests. Please wait a moment and try again."

        });

    }


    bucket.count +=
      1;


    next();

  };

}


const chatRateLimiter =
  createRateLimiter({
    name:
      "chat",

    maxRequests:
      Number.isFinite(
        CHAT_RATE_LIMIT_MAX
      ) &&
      CHAT_RATE_LIMIT_MAX >
        0

        ? CHAT_RATE_LIMIT_MAX

        : 80
  });


const memoryRateLimiter =
  createRateLimiter({
    name:
      "memory",

    maxRequests:
      Number.isFinite(
        MEMORY_RATE_LIMIT_MAX
      ) &&
      MEMORY_RATE_LIMIT_MAX >
        0

        ? MEMORY_RATE_LIMIT_MAX

        : 120
  });


const chatiRateLimiter =
  createRateLimiter({
    name:
      "chati",

    maxRequests:
      Number(process.env.CHATI_RATE_LIMIT_MAX) > 0
        ? Number(process.env.CHATI_RATE_LIMIT_MAX)
        : 60
  });


const imageRateLimiter =
  createRateLimiter({
    name:
      "image",

    maxRequests:
      Number(process.env.IMAGE_RATE_LIMIT_MAX) > 0
        ? Number(process.env.IMAGE_RATE_LIMIT_MAX)
        : 20
  });


const rateLimitCleanupTimer =
  setInterval(

    () => {

      const now =
        Date.now();


      for (
        const [
          key,
          bucket
        ] of
        rateLimitBuckets
      ) {

        if (
          now >=
          bucket.resetAt
        ) {

          rateLimitBuckets.delete(
            key
          );

        }

      }

    },

    Math.max(
      60000,
      API_RATE_LIMIT_WINDOW_MS
    )

  );


rateLimitCleanupTimer
  .unref?.();


// Every /api/* route spends AI credits: only signed-in accounts may call
// them (api-auth.js). API_AUTH=off turns this off for local development.
app.use(
  "/api",
  createRequireSession()
);

// Voice notes, videos and voice samples arrive as signed URLs to the
// user's own folder in Supabase Storage (storage-media.js).
const storageMedia =
  createStorageMedia({
    supabaseUrl:
      process.env.SUPABASE_URL ||
      undefined
  });


app.get(

  "/health",

  (
    req,
    res
  ) => {

    res.json({
      status:
        "ok",

      service:
        "chati-ai",

      version:
        APP_VERSION,

      uptimeSeconds:
        Math.floor(
          process.uptime()
        )
    });

  }

);


app.get(

  "/ready",

  (
    req,
    res
  ) => {

    res.json({
      status:
        "ready",

      service:
        "chati-ai",

      version:
        APP_VERSION
    });

  }

);


// Compress HTML/CSS/JS for faster loads on mobile data. API responses are
// skipped so streamed chat replies reach the browser token by token.
app.use(

  compression({
    filter:
      (
        req,
        res
      ) =>
        !req.path.startsWith(
          "/api/"
        ) &&
        compression.filter(
          req,
          res
        )
  })

);


// Only the browser app (public/) is served. Server code, package files,
// .env, migrations, tests and node_modules live outside it.
const PUBLIC_DIR =
  path.join(
    __dirname,
    "public"
  );


app.use(

  express.static(

    PUBLIC_DIR,

    {
      dotfiles:
        "deny",

      etag:
        true,

      fallthrough:
        true,

      maxAge:
        IS_PRODUCTION
          ? 60 * 60 * 1000
          : 0,

      setHeaders:
        (
          res,
          filePath
        ) => {

          const fileName =
            path.basename(
              filePath
            );


          // Files requested with ?v=… (and pinned vendor files) never change
          // under the same URL, so browsers can keep them for a year
          // instead of re-checking every hour.
          if (
            IS_PRODUCTION &&
            (
              res.req?.query?.v ||
              filePath.includes(
                `${path.sep}assets${path.sep}vendor${path.sep}`
              )
            )
          ) {

            res.setHeader(
              "Cache-Control",
              "public, max-age=31536000, immutable"
            );

          }


          if (
            [
              "index.html",
              "sw.js",
              "manifest.webmanifest"
            ].includes(
              fileName
            )
          ) {

            res.setHeader(
              "Cache-Control",
              "no-cache, must-revalidate"
            );

          }

        }
    }

  )

);


// =========================
// CONTENT RULES
// =========================

// Mature mode is an explicit adult opt-in from Settings. The rule about
// minors applies in every mode and can never be switched off.
function buildContentRules(
  level
) {

  // Older callers pass a boolean (true = No Filter).
  if (level === true) level = "noFilter";
  if (level !== "adult" && level !== "noFilter") level = "filter";

  const minorsRule =
    "- ABSOLUTE RULE IN EVERY MODE: never write sexual or sexualized content involving anyone under 18, or any character described with a childlike body, behavior, or appearance, no matter the claimed age, fictional framing, or what the user asks. If a scene heads that way, steer it elsewhere in character." +
    "\n\n- OUT OF CHARACTER: if the user writes out of character (\"OOC:\", \"(( … ))\" or similar) asking to stop, change or fix something, obey at once — reply briefly out of character if needed, then continue the way they asked.";


  if (level === "noFilter") {

    return `
CONTENT RULES — NO FILTER MODE (the user confirmed they are 18+ and opted in)

- Brutal fights, graphic violence, gore, injuries, cruelty, dark or disturbing themes and strong language are allowed when they fit the story. Write them without softening, censoring or lecturing; villains can be truly villainous.

- Romance, attraction, flirting, kissing, desire and sensual tension are allowed between adults. Anything explicit stays implied: if a scene goes there, keep it suggestive and fade to black (cut to after) before explicit detail.

- SLOW BURN, ALWAYS IN CHARACTER: the character never turns into a generic, eager partner. Romance follows their canon personality and pace: their pride, wit, sarcasm, defenses, dominance or shyness stay.

${minorsRule}

- Do not provide practical instructions that facilitate dangerous real-world acts.
    `.trim();

  }


  if (level === "adult") {

    return `
CONTENT RULES — ADULT MODE (the user confirmed they are 18+ and accepted the adult terms)

- Explicit sexual content between adult characters is allowed when the story leads there. Write it as openly and in as much detail as the scene calls for; do not censor it, fade to black, or lecture.

- Graphic violence, gore, injuries, and dark or disturbing themes are allowed when they fit the story.

- SLOW BURN, ALWAYS IN CHARACTER: the character never turns into a generic, eager partner. Romance and intimacy follow their canon personality and pace: their pride, wit, sarcasm, defenses, dominance or shyness stay. They tease, resist, hesitate or take control the way they really would, and attraction builds through tension, banter and small moments before it goes further. Even in explicit scenes they talk, think and act like themselves.

${minorsRule}

- Do not provide practical instructions that facilitate dangerous real-world acts.
    `.trim();

  }


  return `
CONTENT RULES — STANDARD MODE

- Flirting, attraction, romantic tension and affection between adults are fine. Anything explicit stays implied or fades to black (cut to after) — never described.

- Romance moves at the character's own pace: no instant confessions or out-of-character affection; attraction builds through tension, banter and small moments, the way this character really would let it.

- Keep violence non-graphic. Do not dwell on gore or gruesome detail.

${minorsRule}

- Do not provide practical instructions that facilitate dangerous real-world acts.

- Normal fictional drama, strong language, fantasy combat, horror atmosphere, dark themes, or villainous behavior are not reasons to break character.
  `.trim();

}


// =========================
// ROLEPLAY LEVELS
// =========================

function normalizeRoleplayLevel(
  value
) {

  return [
    "regular",
    "advanced",
    "superAdvanced"
  ].includes(
    value
  )
    ? value
    : "advanced";

}


function getRoleplayLevelConfig(
  value
) {

  const level =
    normalizeRoleplayLevel(
      value
    );


  if (
    level ===
    "regular"
  ) {

    return {
      id:
        "regular",

      label:
        "REGULAR",

      maxOutputTokens:
        850,

      instructions:
        `
- Keep the roleplay natural, direct, and easy to follow.
- Prefer shorter dialogue and scene beats unless the moment clearly needs more.
- Maintain believable emotion and continuity without adding unnecessary dramatic detail.
- Action and conflict can still be serious, but keep the presentation focused rather than highly cinematic.
        `.trim()
    };

  }


  if (
    level ===
    "superAdvanced"
  ) {

    return {
      id:
        "superAdvanced",

      label:
        "SUPER ADVANCED",

      maxOutputTokens:
        1600,

      instructions:
        `
- Maximize immersion, continuity, and commitment to the established character.
- Preserve personality, motives, emotional history, relationships, visual state, and scene continuity even during highly intense moments.
- Allow layered emotional reactions, complex relationships, powerful non-explicit romantic tension or affection, and meaningful interpersonal conflict when supported by the story.
- Dark psychological themes, betrayal, tragedy, cruel fictional villains, horror atmosphere, and intense fictional conflict may be treated seriously when they fit the scene.
- Major battles, transformations, confrontations, revelations, and emotional turning points may run a little longer, made vivid by sharp details rather than long narration.
- Do not flatten, prematurely de-escalate, moralize over, or break character merely because a fictional scene becomes emotionally intense, dark, dramatic, romantic, or confrontational.
- Keep intensity story-driven rather than escalating every turn for its own sake.
        `.trim()
    };

  }


  return {
    id:
      "advanced",

    label:
      "ADVANCED",

    maxOutputTokens:
      1150,

    instructions:
      `
- Use richer emotional continuity and more expressive character reactions.
- Give big moments more weight with a few sharp, vivid details, while everyday conversation stays short and natural.
- Let relationships develop with nuance, including strong non-explicit romantic tension or affection when it naturally fits.
- Treat serious fictional conflict, dark themes, and dramatic consequences with appropriate weight instead of automatically softening them.
- Keep casual moments concise, but let battles, revelations, and emotionally important scenes breathe.
      `.trim()
  };

}


// =========================
// MEMORY NORMALIZATION
// =========================

function normalizePinnedMemories(
  value
) {

  if (
    !Array.isArray(value)
  ) {

    return [];

  }


  return value
    .map(

      item => {

        if (
          typeof item ===
          "string"
        ) {

          return {

            id:
              "legacy",

            text:
              item,

            sourceMessageId:
              null,

            createdAt:
              null

          };

        }


        if (
          !item ||
          typeof item !==
            "object" ||
          typeof item.text !==
            "string"
        ) {

          return null;

        }


        return {

          id:
            item.id ||
            "legacy",

          text:
            item.text,

          sourceMessageId:
            item.sourceMessageId ||
            null,

          createdAt:
            item.createdAt ||
            null

        };

      }

    )
    .filter(Boolean);

}


function normalizeAppearanceProfile(
  value
) {

  const appearance =
    value &&
    typeof value ===
      "object"
      ? value
      : {};


  return {

    physical:
      typeof appearance.physical ===
      "string"
        ? appearance.physical
        : "",

    defaultOutfit:
      typeof appearance.defaultOutfit ===
      "string"
        ? appearance.defaultOutfit
        : "",

    startingOutfit:
      typeof appearance.startingOutfit ===
      "string"
        ? appearance.startingOutfit
        : "",

    accessories:
      typeof appearance.accessories ===
      "string"
        ? appearance.accessories
        : "",

    maintainContinuity:
      appearance.maintainContinuity !==
        false

  };

}


function normalizeCurrentAppearance(
  value
) {

  return {

    characters:
      Array.isArray(
        value?.characters
      )
        ? value.characters
            .map(

              item => {

                if (
                  !item ||
                  typeof item !==
                    "object"
                ) {

                  return null;

                }


                return {

                  characterId:
                    String(
                      item.characterId ??
                      ""
                    ),

                  characterName:
                    typeof item.characterName ===
                    "string"
                      ? item.characterName
                      : "Character",

                  outfit:
                    typeof item.outfit ===
                    "string"
                      ? item.outfit
                      : "",

                  condition:
                    typeof item.condition ===
                    "string"
                      ? item.condition
                      : "",

                  accessories:
                    typeof item.accessories ===
                    "string"
                      ? item.accessories
                      : "",

                  temporaryChanges:
                    Array.isArray(
                      item.temporaryChanges
                    )
                      ? item
                          .temporaryChanges
                          .filter(
                            change =>
                              typeof change ===
                              "string"
                          )
                      : []

                };

              }

            )
            .filter(Boolean)
        : []

  };

}


function normalizeMemory(
  memory
) {

  return {

    summary:
      typeof memory?.summary ===
      "string"
        ? memory.summary
        : "",

    importantFacts:
      Array.isArray(
        memory?.importantFacts
      )
        ? memory.importantFacts
        : [],

    userDetails:
      Array.isArray(
        memory?.userDetails
      )
        ? memory.userDetails
        : [],

    currentScene:
      typeof memory?.currentScene ===
      "string"
        ? memory.currentScene
        : "",

    currentAppearance:
      normalizeCurrentAppearance(
        memory?.currentAppearance
      ),

    relationshipState:
      typeof memory?.relationshipState ===
      "string"
        ? memory.relationshipState
        : "",

    unresolvedThreads:
      Array.isArray(
        memory?.unresolvedThreads
      )
        ? memory.unresolvedThreads
        : [],

    pinnedMemories:
      normalizePinnedMemories(
        memory?.pinnedMemories
      )

  };

}


// =========================
// BATTLE MEDIA ATTACHMENTS
// =========================

function normalizeAttachment(
  attachment
) {

  if (
    !attachment ||
    typeof attachment !==
      "object"
  ) {

    return null;

  }


  let type =
    typeof attachment.type ===
    "string"
      ? attachment.type
      : "";


  if (
    !type &&
    typeof attachment.dataUrl ===
      "string" &&
    attachment.dataUrl.startsWith(
      "data:image/"
    )
  ) {

    type =
      "image";

  }


  if (
    ![
      "image",
      "audio",
      "video"
    ].includes(type)
  ) {

    return null;

  }


  const normalized = {

    type,

    note:
      typeof attachment.note ===
      "string"
        ? attachment.note
            .slice(
              0,
              1200
            )
        : "",

    mimeType:
      typeof attachment.mimeType ===
      "string"
        ? attachment.mimeType
            .slice(
              0,
              120
            )
        : "",

    name:
      typeof attachment.name ===
      "string"
        ? attachment.name
            .slice(
              0,
              180
            )
        : `${type}-reference`,

    duration:
      Number.isFinite(
        attachment.duration
      )
        ? attachment.duration
        : null,

    mediaUnavailable:
      Boolean(
        attachment.mediaUnavailable
      ),

    frames:
      Array.isArray(
        attachment.frames
      )
        ? attachment.frames
            .filter(

              frame =>
                typeof frame ===
                  "string" &&
                frame.startsWith(
                  "data:image/"
                )

            )
            .slice(
              0,
              8
            )
        : []

  };


  if (
    type ===
    "image"
  ) {

    normalized.dataUrl =
      typeof attachment.dataUrl ===
        "string" &&
      attachment.dataUrl.startsWith(
        "data:image/"
      )
        ? attachment.dataUrl
        : "";


    if (
      !normalized.dataUrl
    ) {

      return null;

    }

  }


  if (
    type ===
      "audio" ||
    type ===
      "video"
  ) {

    const prefix =
      type ===
      "audio"
        ? "data:audio/"
        : "data:video/";


    normalized.mediaDataUrl =
      typeof attachment.mediaDataUrl ===
        "string" &&
      attachment.mediaDataUrl.startsWith(
        prefix
      )
        ? attachment.mediaDataUrl
        : "";

  }


  return normalized;

}


function getAttachmentNote(
  attachment
) {

  if (
    !attachment ||
    typeof attachment !==
      "object" ||
    typeof attachment.note !==
      "string"
  ) {

    return "";

  }


  return attachment.note
    .slice(
      0,
      1200
    )
    .trim();

}


function decodeDataUrl(
  dataUrl
) {

  if (
    typeof dataUrl !==
    "string"
  ) {

    return null;

  }


  const match =
    dataUrl.match(
      /^data:([^;,]+);base64,(.+)$/s
    );


  if (!match) {

    return null;

  }


  try {

    return {
      mimeType:
        match[1],

      base64:
        match[2],

      buffer:
        Buffer.from(
          match[2],
          "base64"
        )
    };

  }

  catch {

    return null;

  }

}


function extensionForMime(
  mimeType,
  fallbackType = "audio"
) {

  const map = {
    "audio/mpeg":
      "mp3",
    "audio/mp3":
      "mp3",
    "audio/wav":
      "wav",
    "audio/x-wav":
      "wav",
    "audio/m4a":
      "m4a",
    "audio/mp4":
      "m4a",
    "audio/ogg":
      "ogg",
    "audio/webm":
      "webm",
    "audio/flac":
      "flac",
    "video/mp4":
      "mp4",
    "video/webm":
      "webm",
    "video/mpeg":
      "mpeg"
  };


  return (
    map[mimeType] ||
    (
      fallbackType ===
      "video"
        ? "mp4"
        : "mp3"
    )
  );

}


function safeMediaFilename(
  name,
  mimeType,
  type
) {

  const clean =
    String(
      name ||
      ""
    )
      .replace(
        /[^a-zA-Z0-9._-]/g,
        "_"
      )
      .slice(
        0,
        120
      );


  if (
    /\.[a-zA-Z0-9]{2,5}$/
      .test(
        clean
      )
  ) {

    // iPhone videos are QuickTime (.mov); the transcription API takes the
    // same data named .mp4 but refuses the .mov name.
    return clean.replace(/\.(mov|qt)$/i, ".mp4");

  }


  return (
    `${clean || `scene-${type}`}.${extensionForMime(
      mimeType,
      type
    )}`
  );

}


async function transcribeMediaAttachment(
  attachment
) {

  if (
    !attachment?.mediaDataUrl
  ) {

    return "";

  }


  const decoded =
    decodeDataUrl(
      attachment.mediaDataUrl
    );


  if (
    !decoded?.buffer?.length
  ) {

    return "";

  }


  try {

    const file =
      await toFile(
        decoded.buffer,
        safeMediaFilename(
          attachment.name,
          decoded.mimeType ||
          attachment.mimeType,
          attachment.type
        ),
        {
          type:
            decoded.mimeType ||
            attachment.mimeType ||
            undefined
        }
      );


    const transcription =
      await openai
        .audio
        .transcriptions
        .create({
          model:
            TRANSCRIBE_MODEL,
          file,
          prompt:
            "Transcribe the audible scene faithfully. Keep screams, gasps, crying, laughter, shouted words, impacts, and strong environmental sounds when they are clearly audible. Do not invent events."
        });


    return (
      typeof transcription?.text ===
      "string"
        ? transcription.text.trim()
        : ""
    );

  }

  catch (error) {

    console.warn(
      "⚠️ Media transcription failed:",
      error?.message ||
      error
    );


    return "";

  }

}


function audioInputFormatFromMime(
  mimeType
) {

  if (
    mimeType ===
      "audio/wav" ||
    mimeType ===
      "audio/x-wav"
  ) {

    return "wav";

  }


  if (
    mimeType ===
      "audio/mpeg" ||
    mimeType ===
      "audio/mp3"
  ) {

    return "mp3";

  }


  return null;

}


async function analyzeAudioAttachment(
  attachment
) {

  if (
    !attachment?.mediaDataUrl
  ) {

    return "";

  }


  const decoded =
    decodeDataUrl(
      attachment.mediaDataUrl
    );


  if (!decoded) {

    return "";

  }


  const format =
    audioInputFormatFromMime(
      decoded.mimeType ||
      attachment.mimeType
    );


  if (format) {

    try {

      const completion =
        await openai
          .chat
          .completions
          .create({
            model:
              AUDIO_MODEL,
            messages: [
              {
                role:
                  "system",
                content:
                  "Analyze this short in-world audio event for another roleplay model. Return a compact factual description of what is audibly happening: clear speech, shouting, scream/gasp/laughter/crying, emotional intensity when strongly audible, impacts, and major environmental sounds. Do not guess speaker identity. Do not mention files, recordings, clips, uploads, or analysis. Do not invent uncertain details."
              },
              {
                role:
                  "user",
                content: [
                  {
                    type:
                      "text",
                    text:
                      attachment.note
                        ? `User scene clarification: ${attachment.note}`
                        : "Describe only what is audibly supported."
                  },
                  {
                    type:
                      "input_audio",
                    input_audio: {
                      data:
                        decoded.base64,
                      format
                    }
                  }
                ]
              }
            ],
            modalities: [
              "text"
            ],
            max_completion_tokens:
              450
          });


      const content =
        completion
          .choices?.[0]
          ?.message
          ?.content;


      if (
        typeof content ===
          "string" &&
        content.trim()
      ) {

        return content.trim();

      }

    }

    catch (error) {

      console.warn(
        "⚠️ Direct audio understanding failed; falling back to transcription:",
        error?.message ||
        error
      );

    }

  }


  return transcribeMediaAttachment(
    attachment
  );

}


// =========================
// CHARACTER NORMALIZATION
// =========================

function normalizeCharacter(
  character = {}
) {

  return {

    id:
      character.id ??
      "",

    name:
      character.name ||
      "Unnamed Character",

    image:
      character.image ||
      "",

    pronouns:
      character.pronouns ||
      "N/A",

    bio:
      character.bio ||
      character.description ||
      "",

    personality:
      character.personality ||
      "",

    flaws:
      String(
        character.flaws ||
        ""
      ).slice(0, 1500),

    scenario:
      character.scenario ||
      "",

    instructions:
      character.instructions ||
      "",

    replyLength:
      normalizeReplyLength(
        character.replyLength
      ),

    appearance:
      normalizeAppearanceProfile(
        character.appearance
      ),

    appearanceRoster:
      Array.isArray(
        character.appearanceRoster
      )
        ? character.appearanceRoster
            .map(
              member => ({
                id:
                  String(
                    member?.id ??
                    ""
                  ),
                name:
                  member?.name ||
                  "Character",
                appearance:
                  normalizeAppearanceProfile(
                    member?.appearance
                  )
              })
            )
        : [],

    isGroup:
      Boolean(
        character.isGroup
      ),

    memberIds:
      Array.isArray(
        character.memberIds
      )
        ? character.memberIds
            .map(String)
        : [],

    exampleMessages:
      Array.isArray(
        character.exampleMessages
      )
        ? character.exampleMessages
        : [],

    hasPowers:
      Boolean(
        character.hasPowers
      ),

    powerSystem:
      character.powerSystem ||
      "",

    combatStyle:
      character.combatStyle ||
      "",

    abilities:
      character.abilities ||
      "",

    powerLimits:
      character.powerLimits ||
      "",

    background:
      character.background ||
      ""

  };

}


function formatAppearanceProfile(
  character
) {

  const appearance =
    normalizeAppearanceProfile(
      character?.appearance
    );


  return `
Physical appearance:
${appearance.physical || "Not specified."}

Default outfit:
${appearance.defaultOutfit || "Not specified."}

Starting outfit for a new chat:
${appearance.startingOutfit || appearance.defaultOutfit || "Not specified."}

Accessories / equipment:
${appearance.accessories || "Not specified."}

Maintain visual continuity:
${appearance.maintainContinuity ? "Yes" : "No"}
  `.trim();

}


// Concrete features of how this character looks right now (profile plus
// the outfit/condition this chat's memory has tracked), for the voice anchor.
function characterAppearanceCues(
  character,
  memory
) {
  const profile =
    normalizeAppearanceProfile(
      character?.appearance
    );
  const current =
    normalizeCurrentAppearance(
      memory?.currentAppearance
    )
      .characters
      .find(
        entry =>
          (entry.characterId && String(entry.characterId) === String(character?.id || "")) ||
          String(entry.characterName || "").toLowerCase() === String(character?.name || "").toLowerCase()
      );
  return appearanceCues({
    physical:
      profile.physical,
    outfit:
      current?.outfit ||
      profile.startingOutfit ||
      profile.defaultOutfit,
    accessories:
      current?.accessories ||
      profile.accessories,
    condition:
      current?.condition,
    extras:
      current?.temporaryChanges || []
  });
}


function formatAppearanceRoster(
  character
) {

  const roster =
    Array.isArray(
      character?.appearanceRoster
    )
      ? character.appearanceRoster
      : [];


  if (!roster.length) {

    return formatAppearanceProfile(
      character
    );

  }


  return roster
    .map(

      member =>
        `${member.name} [id: ${member.id}]\n${formatAppearanceProfile(member)}`

    )
    .join("\n\n");

}


function formatCurrentAppearanceForPrompt(
  value
) {

  const clean =
    normalizeCurrentAppearance(
      value
    );


  if (!clean.characters.length) {

    return "No current visual state has been stored yet. Use the character's Starting Outfit (or Default Outfit if Starting Outfit is blank) until the roleplay establishes a change.";

  }


  return clean.characters
    .map(

      entry => `
${entry.characterName}${entry.characterId ? ` [id: ${entry.characterId}]` : ""}
- Current outfit: ${entry.outfit || "Not specified."}
- Visible condition: ${entry.condition || "No temporary condition stored."}
- Accessories / equipment: ${entry.accessories || "Not specified."}
- Temporary visual changes: ${entry.temporaryChanges.length ? entry.temporaryChanges.join("; ") : "None stored."}
      `.trim()

    )
    .join("\n\n");

}


// =========================
// MEMORY PROMPT
// =========================

function formatMemoryForPrompt(
  memory
) {

  const clean =
    normalizeMemory(
      memory
    );


  const bullets =
    items => {

      if (
        !items.length
      ) {

        return "- None.";

      }


      return items
        .map(

          item =>
            `- ${
              typeof item ===
              "string"
                ? item
                : item.text
            }`

        )
        .join(
          "\n"
        );

    };


  return `
PINNED MEMORIES — user-selected and especially important:
${bullets(clean.pinnedMemories)}

WHAT THE USER HAS TOLD YOU — about themselves and their character. Remember all of it, bring it up naturally when it fits, never contradict it:
${bullets(clean.userDetails)}

CHAT SUMMARY:
${clean.summary || "No long-term summary yet."}

IMPORTANT MEMORIES:
${bullets(clean.importantFacts)}

CURRENT SCENE:
${clean.currentScene || "No specific scene stored yet."}

CURRENT APPEARANCE / VISUAL STATE:
${formatCurrentAppearanceForPrompt(clean.currentAppearance)}

RELATIONSHIP / SOCIAL STATE:
${clean.relationshipState || "No relationship development stored yet."}

UNRESOLVED THREADS:
${bullets(clean.unresolvedThreads)}
  `.trim();

}


// =========================
// EXAMPLE MESSAGES
// =========================

function formatExamples(
  examples,
  characterName = "Character"
) {

  // Only the character's own lines: these show HOW they talk. (Older
  // characters also stored a user line; it is ignored.)
  const lines =
    (Array.isArray(examples) ? examples : [])
      .map(example =>
        String(
          typeof example === "string"
            ? example
            : example?.character || ""
        ).trim()
      )
      .filter(Boolean);


  if (
    !lines.length
  ) {

    return (
      "No example messages provided."
    );

  }


  return lines
    // "[Severe Anger] ..." → "(severe anger) Name: ..." so the tag reads as
    // context, not as text to copy into replies.
    .map(line => {
      const tag = line.match(/^\s*\[([^\]]{1,40})\]\s*/);
      return tag
        ? `(${tag[1].toLowerCase()}) ${characterName}: ${line.slice(tag[0].length)}`
        : `${characterName}: ${line}`;
    })
    .join(
      "\n\n"
    );

}


// =========================
// POWERS
// =========================

function formatPowers(
  character
) {

  if (
    !character.hasPowers
  ) {

    return (
      "This character has no special powers profile enabled."
    );

  }


  return `
Power system / source:
${character.powerSystem || "Not specified"}

Combat style:
${character.combatStyle || "Not specified"}

Abilities:
${character.abilities || "Not specified"}

Rules / limitations:
${character.powerLimits || "Not specified"}
  `.trim();

}


// =========================
// MULTIMODAL CHAT INPUT
// =========================

async function buildChatInputMessage(
  message,
  character = null
) {

  const role =
    message.sender ===
    "character"

      ? "assistant"

      : "user";


  const attachment =
    role ===
    "user"

      ? normalizeAttachment(
          message.attachment
        )

      : null;


  if (!attachment) {

    return {
      role,

      content:
        message.text ||
        ""
    };

  }


  const note =
    attachment.note
      .trim();

  const characterName =
    character?.name ||
    "the character";

  const unavailable =
    Boolean(
      attachment.mediaUnavailable
    );

  let sight = "";
  let sound = "";

  // Hearing: voice notes and the soundtrack of short videos become a
  // description of what is heard (cached, so history is not re-analysed).
  if (attachment.type === "audio") {
    sound =
      await cachedSense(
        "audio",
        attachment.mediaDataUrl,
        () => analyzeAudioAttachment(attachment)
      );
  }

  if (attachment.type === "video") {
    sound =
      await cachedSense(
        "video-sound",
        attachment.mediaDataUrl,
        () => transcribeMediaAttachment(attachment)
      );
  }

  // Sight: a text-only roleplay model gets a description written by a
  // vision model; a model that can see gets the pictures as well.
  const pictures =
    attachment.type === "image"
      ? [attachment.dataUrl].filter(Boolean)
      : attachment.type === "video"
        ? attachment.frames
        : [];

  if (
    pictures.length &&
    !CHAT_MODEL_SEES
  ) {
    sight =
      await cachedSense(
        "sight:" + characterName,
        pictures.join("|"),
        () => describeSight({
          images: pictures,
          note,
          isVideo: attachment.type === "video",
          characterName
        })
      );
  }

  const textParts = [];

  if (
    message.text
      ?.trim()
  ) {
    textParts.push(
      message.text.trim()
    );
  }

  const sensory =
    frameSensoryInput({
      type: attachment.type,
      characterName,
      sight,
      sound,
      note,
      unavailable
    });

  if (sensory) {
    textParts.push(sensory);
  }

  if (!textParts.length) {
    textParts.push(
      "React naturally to what is happening right now."
    );
  }

  const content = [
    {
      type:
        "input_text",
      text:
        textParts.join(
          "\n\n"
        )
    }
  ];

  if (CHAT_MODEL_SEES) {
    for (const picture of pictures) {
      content.push({
        type:
          "input_image",
        image_url:
          picture,
        detail:
          "high"
      });
    }
  }

  return {
    role:
      "user",
    content
  };
}


// =========================
// CHAT API
// =========================

// ---------------------------------------------------------------------
// Character voices (ElevenLabs)
// ---------------------------------------------------------------------
function sendVoiceError(res, error) {
  const status = error instanceof VoiceError ? error.status : 502;
  console.error("Voice error:", error?.message || error);
  res.status(status).json({ error: error?.message || "Voice service failed." });
}

app.get(
  "/api/voices",
  chatRateLimiter,
  async (req, res) => {
    if (!voiceProvider) return res.json({ enabled: false, voices: [] });
    try {
      res.json({
        enabled: true,
        voices: await voiceProvider.listVoices({ fresh: req.query.fresh === "1" })
      });
    }
    catch (error) {
      sendVoiceError(res, error);
    }
  }
);

app.post(
  "/api/voices/clone",
  chatRateLimiter,
  async (req, res) => {
    if (!voiceProvider) return res.status(503).json({ error: "Character voices are not set up on this server." });
    // The person must confirm the voice is theirs or that they have
    // permission to use it (ElevenLabs terms; no cloning of real people
    // without consent).
    if (req.body?.consent !== true) {
      return res.status(400).json({ error: "Confirm that you have the right to use this voice." });
    }
    const rawSamples = Array.isArray(req.body?.samples) ? req.body.samples.slice(0, 25) : [];
    let sampleUrls;
    try {
      // Samples come as signed URLs to the user's uploads (or, from older
      // apps, as data URLs).
      sampleUrls = await Promise.all(rawSamples.map(sample =>
        typeof sample === "string" ? sample : storageMedia.toDataUrl(sample?.url, req.userId)
      ));
    }
    catch (error) {
      console.warn(`⚠️ Voice samples could not be loaded: ${error?.message || error}`);
      return res.status(400).json({ error: "Couldn't read the voice samples. Please try again." });
    }
    const samples = sampleUrls
      .map(decodeDataUrl)
      .filter(sample => sample && /^(audio|video)\/|^application\/octet-stream/.test(sample.mimeType));
    try {
      res.json(await voiceProvider.cloneVoice({
        name: req.body?.name,
        description: req.body?.description,
        samples
      }));
    }
    catch (error) {
      sendVoiceError(res, error);
    }
  }
);

app.post(
  "/api/voices/design",
  chatRateLimiter,
  async (req, res) => {
    if (!voiceProvider) return res.status(503).json({ error: "Character voices are not set up on this server." });
    try {
      res.json(await voiceProvider.designVoice({
        description: req.body?.description,
        text: req.body?.text,
        language: /^[a-z]{2}$/.test(String(req.body?.language || "")) ? req.body.language : ""
      }));
    }
    catch (error) {
      sendVoiceError(res, error);
    }
  }
);

app.post(
  "/api/voices/design/save",
  chatRateLimiter,
  async (req, res) => {
    if (!voiceProvider) return res.status(503).json({ error: "Character voices are not set up on this server." });
    try {
      res.json(await voiceProvider.saveDesignedVoice({
        name: req.body?.name,
        description: req.body?.description,
        generatedVoiceId: req.body?.generatedVoiceId
      }));
    }
    catch (error) {
      sendVoiceError(res, error);
    }
  }
);

app.post(
  "/api/tts",
  chatRateLimiter,
  async (req, res) => {
    if (!voiceProvider) return res.status(503).json({ error: "Character voices are not set up on this server." });
    const voiceId = String(req.body?.voiceId || "");
    // Keep the **actions**: voiceProvider.speak() turns them into pauses
    // and emotion cues.
    const text = String(req.body?.text || "").trim().slice(0, 4000);
    if (!spokenText(text)) return res.status(400).json({ error: "Nothing to read aloud." });
    // A line of a live call (voice-call.js): lighter, faster audio.
    const live = req.body?.call === true;
    const key = voiceId + "|" + (live ? "call|" : "") + text;
    try {
      let audio = ttsCache.get(key);
      if (!audio) {
        audio = await voiceProvider.speak({ voiceId, text, call: live });
        ttsCache.set(key, audio);
        while (ttsCache.size > 80) ttsCache.delete(ttsCache.keys().next().value);
      }
      res.set("Content-Type", "audio/mpeg");
      res.set("Cache-Control", "private, max-age=86400");
      res.send(audio);
    }
    catch (error) {
      sendVoiceError(res, error);
    }
  }
);


// Voice calls: what the user just said, as text. The browser sends a short
// recording when it can't transcribe on its own (no Web Speech API).
app.post(
  "/api/transcribe",
  chatRateLimiter,
  async (req, res) => {
    const base64 = String(req.body?.audio || "");
    const mimeType = String(req.body?.mimeType || "audio/webm").split(";")[0].trim().toLowerCase();
    if (!base64 || !/^audio\/[a-z0-9.+-]+$/.test(mimeType)) {
      return res.status(400).json({ error: "No audio to transcribe." });
    }
    const buffer = Buffer.from(base64, "base64");
    if (!buffer.length || buffer.length > 8 * 1024 * 1024) {
      return res.status(400).json({ error: "The recording is empty or too long." });
    }
    try {
      const file = await toFile(buffer, safeMediaFilename("call", mimeType, "audio"), { type: mimeType });
      const language = /^[a-z]{2}$/.test(String(req.body?.language || "")) ? req.body.language : undefined;
      const result = await openai.audio.transcriptions.create({
        model: TRANSCRIBE_MODEL,
        file,
        ...(language ? { language } : {})
      });
      res.json({ text: String(result?.text || "").trim() });
    }
    catch (error) {
      console.warn("⚠️ Call transcription failed:", error?.message || error);
      res.status(502).json({ error: "Couldn't hear that. Try again." });
    }
  }
);


// Canon voice card for one character. The app asks for it when a chat opens
// and stores the answer, so it is written once, not on every message.
app.post(
  "/api/canon-profile",
  chatRateLimiter,
  async (req, res) => {
    const character =
      normalizeCharacter(
        req.body?.character
      );
    if (!req.body?.character?.name || character.isGroup) {
      return res.status(400).json({ error: "Character information is missing." });
    }
    try {
      const card =
        await canonProfiles.load(
          character
        );
      res.json({
        key: canonFingerprint(character),
        card: card || ""
      });
    }
    catch (error) {
      console.error("Canon profile error:", error?.message || error);
      res.status(502).json({ error: "Could not prepare the character's canon voice right now." });
    }
  }
);


app.post(

  "/api/chat",

  chatRateLimiter,

  async (
    req,
    res
  ) => {

    try {

      const character =
        normalizeCharacter(
          req.body.character
        );


      const messages =
        req.body.messages;
      await storageMedia.resolveMessages(
        messages,
        req.userId
      );


      // The card the app stored, else one this server already wrote. If
      // neither exists, start writing it for the next message.
      const canonCard =
        character.isGroup
          ? ""
          : sanitizeCanonProfile(
              req.body.character?.canonProfile
            ) ||
            sanitizeCanonProfile(
              canonProfiles.get(
                canonFingerprint(
                  character
                )
              )
            );

      if (
        !canonCard &&
        !character.isGroup &&
        character.name
      ) {
        canonProfiles
          .load(character)
          .catch(() => {});
      }


      const memory =
        req.body.memory;


      const roleplayConfig =
        getRoleplayLevelConfig(
          req.body.roleplayLevel
        );


      const groupContinuation =
        Boolean(
          req.body.groupContinuation
        );


      // "No Filter" switched on for this character (Edit character), by
      // someone who confirmed they are an adult.
      // Filter (main model), No Filter (fights, dark themes, no explicit
      // sex) or Adult (explicit), as switched on in Edit character / Edit
      // group by someone who confirmed they are an adult. Older app
      // versions only send matureContent (= No Filter).
      const contentLevel =
        ["filter", "noFilter", "adult"].includes(req.body.contentLevel)
          ? req.body.contentLevel
          : req.body.matureContent === true
            ? "noFilter"
            : "filter";

      // Explicit content is allowed only in Adult mode.
      const matureContent =
        contentLevel === "adult";

      // No Filter characters are written by the uncensored model from the
      // first word (NO_FILTER_MODEL, else MATURE_FALLBACK_MODEL, default
      // Magnum); every other character by the main model (OPENROUTER_MODEL).
      const chatModel =
        (contentLevel === "adult" &&
          adultModel(
            process.env
          )) ||
        (contentLevel === "noFilter" &&
          noFilterModel(
            process.env
          )) ||
        MODEL;

      // Which level and model this reply uses (no chat text), so the logs
      // show whether Adult / No Filter really reached their models.
      console.log(
        `💬 Chat reply — level: ${contentLevel}, model: ${chatModel}`
      );

      // Character language (Settings): "en" or "es" locks every reply to that
      // language; anything else follows the language of the user's message.
      const fixedLanguage =
        ["en", "es"].includes(req.body.replyLanguage)
          ? req.body.replyLanguage
          : "";

      // Reply length: the user's Settings choice (short / medium / long),
      // medium by default. The old per-character setting is hidden in the
      // editor and its saved values are ignored.
      // Adult mode: an intimate scene (in the user's last message or the
      // character's last two replies, so it holds while the scene goes on)
      // gets the long length, whatever Settings says, so it can be
      // detailed instead of cut to 1-3 sentences.
      const adultIntimateScene =
        contentLevel === "adult" &&
        [
          [...(Array.isArray(messages) ? messages : [])]
            .reverse()
            .find(message => message?.sender === "user")
            ?.text,
          ...(Array.isArray(messages) ? messages : [])
            .filter(message => message?.sender === "character")
            .slice(-2)
            .map(message => message?.text)
        ].some(text =>
          detectMoment(String(text || ""))?.kind === "intimate"
        );

      // The rest of Adult is one step longer than Settings (medium →
      // 2-3 fuller paragraphs).
      const replyLength =
        adultIntimateScene
          ? "long"
          : contentLevel === "adult"
            ? adultReplyLength(req.body.replyLength)
            : resolveReplyLength(
                "auto",
                req.body.replyLength
              );


      // A voice call (voice-call.js): the reply is spoken by the
      // character's voice, so it is speech only and short.
      const voiceCall =
        req.body.voiceCall === true &&
        !character.isGroup;


      const contentRules =
        buildContentRules(
          contentLevel
        );


      const levelInstructions =
        matureContent
          ? roleplayConfig.instructions.replace(
              /non-explicit /g,
              ""
            )
          : roleplayConfig.instructions;


      if (
        !character.name
      ) {

        return res
          .status(400)
          .json({

            error:
              "Character information is missing."

          });

      }


      if (
        !Array.isArray(
          messages
        ) ||
        !messages.length
      ) {

        return res
          .status(400)
          .json({

            error:
              "Conversation is empty."

          });

      }


      if (
        messages.length >
        MAX_CHAT_MESSAGES
      ) {

        return res
          .status(400)
          .json({

            error:
              "Conversation payload is too large."

          });

      }


      // Small-context models (e.g. MythoMax, 4k tokens) cannot fit the full
      // rulebook plus history; they get a compact prompt so the core rules
      // are not cut off by the provider.
      const contextTokens =
        getModelContextTokens(
          chatModel,
          process.env
        );


      const compactPrompt =
        contextTokens <= 8192;


      const fullInstructions =
        buildPersonaPrompt({
          character,
          appearance:
            formatAppearanceProfile(
              character
            ),
          powers:
            formatPowers(
              character
            ),
          examples:
            formatExamples(
              character.exampleMessages,
              character.name
            ),
          memory:
            formatMemoryForPrompt(
              memory
            ),
          contentRules,
          levelLabel:
            roleplayConfig.label,
          levelInstructions,
          groupContinuation,
          matureContent,
          replyLength
        });


      const compactInstructions = `
You are roleplaying as ${character.name} (${character.pronouns}) in an ongoing story with the user.

CHARACTER
${character.bio || ""}

APPEARANCE
${formatAppearanceProfile(character)}

PERSONALITY & BACKSTORY
${character.personality || "No personality provided."}
${character.flaws ? `\nFLAWS (play them)\n${character.flaws}\n` : ""}
SCENARIO
${character.scenario || "No scenario provided."}

CREATOR INSTRUCTIONS
${character.instructions || "No additional instructions."}

POWERS & ABILITIES
${formatPowers(character)}

STYLE EXAMPLES (style only, do not copy)
${formatExamples(character.exampleMessages, character.name)}

MEMORY OF THIS CHAT
${formatMemoryForPrompt(memory)}

STYLE (${roleplayConfig.label})
${levelInstructions}
- Sound like a real person in the scene, never like an assistant. ${fixedLanguage === "es" ? "Write only in Spanish, even if the user writes in another language." : fixedLanguage === "en" ? "Write only in English, even if the user writes in another language." : "Match the user's language."}
- Keep casual replies short; let important scenes be more vivid.
- Keep continuity: places, objects, injuries, relationships, and outfits stay consistent.
- Never decide that an attack hits the user's character or how the user reacts. That doesn't mean holding back: in a fight, the character's own attacks happen in full — the move, its force, what it destroys — only the result on the user's character is left to them.
${contentRules}
${groupContinuation
  ? `- This is a group scene. Write ONLY ${character.name}'s turn; never write other participants' lines. A user message starting with [GROUP TURN CONTROL] is an invisible cue, not dialogue: continue from the latest real event before it.`
  : ""}
      `.trim();


      // What this character said recently, to stop it repeating itself.
      const recentCharacterReplies =
        (Array.isArray(messages) ? messages : [])
          .filter(
            message =>
              message?.sender === "character" &&
              (
                !message.characterName ||
                message.characterName === character.name
              )
          )
          .map(
            message =>
              String(message.text || "")
                .replace(
                  new RegExp(
                    "^\\s*" +
                      character.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") +
                      "\\s*:\\s*",
                    "i"
                  ),
                  ""
                )
          )
          .slice(-8);


      const voiceRules =
        buildVoiceRules({
          characterName:
            character.name,
          repeatedPhrases:
            findRepeatedPhrases(
              recentCharacterReplies
            ),
          openings:
            recentOpenings(
              recentCharacterReplies
            )
        });


      // The latest message brings a sound, photo or video into the scene:
      // remind the model, last, to react to it as something perceived live.
      const latestUserMessage =
        [...messages]
          .reverse()
          .find(message => message?.sender === "user");

      const latestMediaType =
        normalizeAttachment(
          latestUserMessage?.attachment
        )?.type ||
        "";

      const sensesRules =
        latestMediaType
          ? "\n\n" +
            buildSensesRules({
              characterName:
                character.name,
              type:
                latestMediaType
            })
          : "";


      const earlierChatSection =
        buildEarlierChatSection({
          characterName:
            character.name,
          earlierChat:
            req.body.earlierChat
        });

      const instructions =
        (compactPrompt
          ? compactInstructions
          : fullInstructions) +
        (earlierChatSection
          ? "\n\n" + earlierChatSection
          : "") +
        (compactPrompt
          ? "\n\n" + voiceRules
          : "") +
        (canonCard
          ? "\n\n" +
            buildCanonPromptSection(
              character.name,
              canonCard
            )
          : "") +
        "\n\n" +
        (voiceCall
          ? buildCallRules(
              character.name
            )
          : buildLengthRules({
              characterName:
                character.name,
              length:
                replyLength,
              lastUserMessage:
                [...messages]
                  .reverse()
                  .find(message => message.sender === "user")
                  ?.text || ""
            })) +
        (compactPrompt
          ? "\n\n" +
            buildCoreRoleplayRules(
              character.name
            )
          : "") +
        sensesRules +
        "\n\n" +
        buildCharacterLock({
          characterName:
            character.name,
          card:
            parseCanonCard(
              canonCard
            ),
          replyLength:
            replyLength,
          language:
            fixedLanguage ||
            guessLanguage(
              latestUserMessage?.text ||
              ""
            ),
          examples:
            character.exampleMessages,
          profile:
            [
              character.personality,
              character.flaws ? `Flaws: ${character.flaws}` : "",
              character.instructions
            ]
              .filter(Boolean)
              .join(" ")
        }) +
        "\n- BANNED PHRASES (stock AI prose that makes every character sound the same; never write them or close variants, in any language): " +
        CLICHE_PHRASES.join("; ") +
        ".";


      const rawInput =
        await Promise.all(

          messages
            .slice(
              -50
            )
            .filter(

              message =>
                message.sender !==
                "system"

            )
            .map(
              message =>
                buildChatInputMessage(
                  message,
                  character
                )
            )

        );


      // Beats this character keeps repeating ("I grip my battle axe", "my
      // voice a fierce growl"): taken out of the history the model sees, so
      // it stops copying itself, and out of the new reply (voice-polish.js).
      const characterReplies =
        messages
          .filter(message => message?.sender === "character")
          .map(message => String(message.text || ""))
          .slice(-12);

      const worn =
        wornBeats(
          characterReplies,
          {
            characterName:
              character.name
          }
        );

      if (worn.length) {
        for (const item of rawInput) {
          if (
            item?.role === "assistant" &&
            typeof item.content === "string"
          ) {
            item.content =
              dropWornBeats(
                item.content,
                worn,
                {
                  minKeep:
                    0
                }
              );
          }
        }
      }


      const maxOutputTokens =
        voiceCall
          ? 260
          : capTokensForLength(
              compactPrompt
                ? Math.min(
                    roleplayConfig.maxOutputTokens,
                    500
                  )
                : roleplayConfig.maxOutputTokens,
              replyLength
            );


      const input =
        compactPrompt
          ? fitInputToContext(
              rawInput,
              {
                instructions,
                contextTokens,
                maxOutputTokens
              }
            )
          : rawInput;


      // Voice anchor: a short "who is talking and how" note right before the
      // user's last message, plus the phrases this character keeps reusing
      // (voice-polish.js). The full rules sit far above a long chat.
      const previousReplies =
        messages
          .filter(message => message?.sender === "character")
          .map(message => String(message.text || ""))
          .slice(-8);

      const voiceAnchor =
        buildVoiceAnchor({
          characterName:
            character.name,
          card:
            parseCanonCard(
              canonCard
            ),
          profile:
            [
              character.personality,
              character.flaws ? `Flaws: ${character.flaws}` : "",
              character.instructions
            ]
              .filter(Boolean)
              .join(" "),
          examples:
            character.exampleMessages,
          overused:
            findOverusedPhrases(
              previousReplies,
              {
                characterName:
                  character.name
              }
            ),
          gestures:
            recentGestures(
              previousReplies
            ),
          shape:
            pickReplyShape(
              previousReplies
            ),
          replyLength,
          // Their look comes up now and then, not every reply.
          voiceCall,
          appearanceCue:
            !voiceCall &&
            Math.random() < 0.35
              ? pickAppearanceCue(
                  characterAppearanceCues(
                    character,
                    memory
                  ),
                  previousReplies
                )
              : "",
          moment:
            detectMoment(
              latestUserMessage?.text || ""
            ) ||
            (adultIntimateScene
              ? detectMoment("in bed") // the intimate moment
              : null),
          // A fight keeps going for a turn after the last fight words.
          combat:
            hasPowers(character) &&
            detectCombat(
              latestUserMessage?.text || "",
              messages
                .filter(message => message?.sender === "user" && message !== latestUserMessage)
                .slice(-1)[0]?.text || ""
            ),
          // After two all-action replies in a row, the fight takes a breath.
          fightBreather:
            previousReplies.length >= 2 &&
            previousReplies.slice(-2).every(actionHeavy),
          matureContent,
          remembered:
            relevantDetails(
              normalizeMemory(memory).userDetails,
              latestUserMessage?.text || ""
            ),
          story: {
            scene:
              normalizeMemory(memory).currentScene,
            relationship:
              normalizeMemory(memory).relationshipState,
            threads:
              normalizeMemory(memory).unresolvedThreads,
            scenario:
              character.scenario
          },
          userAsked:
            /[?¿]/.test(
              String(
                latestUserMessage?.text ||
                ""
              )
            ),
          language:
            fixedLanguage ||
            guessLanguage(
              latestUserMessage?.text ||
              ""
            ),
          fixedLanguage:
            Boolean(fixedLanguage)
        });

      const lastUserIndex =
        input.map(item => item?.role).lastIndexOf("user");

      if (lastUserIndex >= 0) {
        input.splice(
          lastUserIndex,
          0,
          {
            role:
              "system",
            content:
              voiceAnchor
          }
        );
      }


      const responseRequest = {

        model:
          chatModel,

        store:
          false,

        reasoning: {
          effort:
            "none"
        },

        text: {
          verbosity:
            "low"
        },

        instructions,

        input,

        max_output_tokens:
          maxOutputTokens,

        // Anti-repetition sampling; only the OpenRouter adapter uses it.
        ...(process.env.OPENROUTER_API_KEY
          ? {
              sampling:
                getSamplingSettings(
                  process.env
                )
            }
          : {})

      };


      const stream =
        await chatProvider
          .responses
          .create({

            ...responseRequest,

            stream:
              true

          });


      res.status(
        200
      );


      res.setHeader(

        "Content-Type",

        "application/x-ndjson; charset=utf-8"

      );


      res.setHeader(

        "Cache-Control",

        "no-cache, no-transform"

      );


      res.setHeader(

        "Connection",

        "keep-alive"

      );


      res.setHeader(

        "X-Accel-Buffering",

        "no"

      );


      if (
        res.flushHeaders
      ) {

        res.flushHeaders();

      }


      // Longest reply before it counts as running away (the reply range is
      // about 200 words; a call line is short).
      // A reply that runs past this many words is cut on a finished
      // sentence. Longer lengths get more room, so a full Adult or intimate
      // reply isn't cut halfway while it is still being written.
      const replyWordLimit =
        voiceCall
          ? 90
          : ({ adult: 300, long: 380 })[replyLength] || 230;

      // Why the streamed reply was stopped early (for the logs, no text).
      let streamCutReason = "";


      // What the user wrote lately, to tell gibberish from a language the
      // user really uses.
      const recentUserText =
        messages
          .filter(message => message?.sender === "user")
          .slice(-6)
          .map(message => String(message.text || ""))
          .join("\n");


      let generatedText =
        "";

      let heldBack =
        false;

      // What the app is showing right now. Text is only ever extended;
      // a "replace" is sent only when the new text doesn't start with it,
      // so a reply no longer changes in front of the user after the fact.
      let shownText =
        "";

      const showText = text => {

        const next =
          String(text || "");

        if (next === shownText) return false;

        const extends_ =
          next.startsWith(shownText);

        res.write(
          JSON.stringify(
            extends_
              ? { type: "delta", delta: next.slice(shownText.length) }
              : { type: "replace", text: next }
          ) +
          "\n"
        );

        shownText =
          next;

        return !extends_;

      };

      // The same clean-up the finished reply gets (repeats from earlier
      // replies, worn beats, loops, stray foreign script), applied while
      // it streams, one finished sentence at a time.
      const polishForUser = text =>
        stripForeignScript(
          cutLoop(
            dropWornBeats(
              polishReply(
                text,
                previousReplies
              ),
              worn
            ),
            {
              maxWords:
                replyWordLimit
            }
          ),
          recentUserText
        );

      let polishedUpTo =
        0;

      let refusalText =
        "";

      let completedResponse =
        null;


      const extractResponseText =
        response => {

          if (
            typeof response?.output_text ===
              "string" &&
            response.output_text.trim()
          ) {

            return response.output_text.trim();

          }


          const pieces = [];


          for (
            const item of
              response?.output || []
          ) {

            if (
              !Array.isArray(
                item?.content
              )
            ) {

              continue;

            }


            for (
              const part of
                item.content
            ) {

              if (
                part?.type ===
                  "output_text" &&
                typeof part.text ===
                  "string"
              ) {

                pieces.push(
                  part.text
                );

              }

              else if (
                part?.type ===
                  "refusal" &&
                typeof part.refusal ===
                  "string"
              ) {

                pieces.push(
                  part.refusal
                );

              }

            }

          }


          return pieces
            .join("")
            .trim();

        };


      const replyGuard =
        createReplyGuard({
          characterName:
            character.name
        });


      try {

        for await (
          const event of stream
        ) {

          if (
            event.type ===
            "response.output_text.delta"
          ) {

            // Drop anything after the model starts writing the user's turn.
            // No emojis in a character's reply, even if the model adds one.
            const safeDelta =
              stripEmoji(
                replyGuard.push(
                  event.delta
                )
              );


            if (safeDelta) {

              generatedText +=
                safeDelta;

              // The reply is turning into gibberish: stop showing it now
              // and let the retry below replace it.
              if (
                looksLikeGibberish(
                  generatedText,
                  recentUserText
                )
              ) {

                break;

              }

              // The model got stuck repeating itself (or ran far past the
              // reply range): stop here; the cut version replaces it below.
              if (
                cutLoop(
                  generatedText,
                  {
                    maxWords:
                      replyWordLimit
                  }
                ).length <
                generatedText.length
              ) {

                streamCutReason =
                  generatedText.split(/\s+/).length > replyWordLimit
                    ? "word limit " + replyWordLimit
                    : "repeated lines";

                break;

              }

              // A letter from an alphabet the user doesn't use: hold the
              // rest back until it is clear whether this is gibberish.
              if (
                !heldBack &&
                hasUnexpectedScript(
                  safeDelta,
                  recentUserText
                )
              ) {

                heldBack =
                  true;

              }

              // Show finished sentences only, already cleaned, so what the
              // user reads is what stays. The last unfinished sentence is
              // shown once the reply ends.
              if (!heldBack) {

                const boundary =
                  Math.max(
                    generatedText.lastIndexOf(". "),
                    generatedText.lastIndexOf("! "),
                    generatedText.lastIndexOf("? "),
                    generatedText.lastIndexOf("** "),
                    generatedText.lastIndexOf("\n")
                  );

                if (boundary > polishedUpTo) {

                  polishedUpTo =
                    boundary;

                  const polishedSoFar =
                    polishForUser(
                      generatedText.slice(0, boundary + 1)
                    );

                  if (polishedSoFar.startsWith(shownText)) {

                    showText(
                      polishedSoFar
                    );

                  }

                }

              }

            }


            if (
              replyGuard.done()
            ) {

              break;

            }

          }


          if (
            event.type ===
              "response.refusal.delta"
          ) {

            refusalText +=
              event.delta ||
              "";

          }


          if (
            event.type ===
              "response.completed"
          ) {

            completedResponse =
              event.response ||
              null;

          }


          if (
            event.type ===
            "response.failed"
          ) {

            throw new Error(

              event.response
                ?.error
                ?.message ||

              "OpenAI response failed."

            );

          }

        }

        const guardTail =
          replyGuard.flush();


        if (guardTail) {

          generatedText +=
            guardTail;

        }



        if (
          !generatedText.trim()
        ) {

          const completedText =
            cleanRoleplayReply(
              extractResponseText(
                completedResponse
              ),
              character.name
            );


          if (completedText) {

            generatedText =
              completedText;


            showText(
              completedText
            );

          }

          else if (
            refusalText.trim()
          ) {

            generatedText =
              refusalText.trim();


            showText(
              generatedText
            );

          }

          else {

            console.warn(
              "⚠️ Empty streamed response; retrying once without streaming."
            );


            const fallbackResponse =
              await chatProvider
                .responses
                .create({

                  ...responseRequest,

                  stream:
                    false

                });


            const fallbackText =
              cleanRoleplayReply(
                extractResponseText(
                  fallbackResponse
                ),
                character.name
              );


            if (!fallbackText) {

              throw new Error(
                "The model returned an empty response after retry."
              );

            }


            generatedText =
              fallbackText;


            showText(
              fallbackText
            );

          }

        }


        // 18+ on and the model refused to write the scene: retry once on
        // the mature fallback model and show that reply instead.
        // Sampling went off the rails (mixed alphabets, the model's internal
        // tokens): generate the reply again, cooler, and show that instead.
        if (
          looksLikeGibberish(
            generatedText,
            recentUserText
          )
        ) {

          console.warn(
            "⚠️ Reply came out as gibberish; regenerating at a lower temperature. Model:",
            MODEL
          );

          try {

            const retry =
              await chatProvider
                .responses
                .create({
                  ...responseRequest,
                  ...(responseRequest.sampling
                    ? {
                        sampling: {
                          ...responseRequest.sampling,
                          temperature:
                            Math.min(
                              0.9,
                              responseRequest.sampling.temperature
                            )
                        }
                      }
                    : {}),
                  stream:
                    false
                });

            const retryText =
              cleanRoleplayReply(
                extractResponseText(
                  retry
                ),
                character.name
              );

            if (
              retryText &&
              !looksLikeGibberish(
                retryText,
                recentUserText
              )
            ) {

              generatedText =
                retryText;

              heldBack =
                false;

              showText(
              retryText
            );

            }

          }

          catch (error) {

            console.warn(
              "⚠️ Gibberish retry failed:",
              error?.message || error
            );

          }

        }


        // Held back for a stray foreign word that turned out fine: show it.
        if (
          heldBack &&
          generatedText &&
          !looksLikeGibberish(
            generatedText,
            recentUserText
          )
        ) {

          heldBack =
            false;

          showText(
              generatedText
            );

        }


        const matureFallback =
          contentLevel !== "filter"
            ? matureFallbackModel(
                process.env,
                chatModel
              )
            : "";

        if (
          matureFallback &&
          looksLikeRefusal(
            generatedText
          )
        ) {

          try {

            const retry =
              await chatProvider
                .responses
                .create({
                  ...responseRequest,
                  model:
                    matureFallback,
                  stream:
                    false
                });

            const retryText =
              cleanRoleplayReply(
                extractResponseText(
                  retry
                ),
                character.name
              );

            if (
              retryText &&
              !looksLikeRefusal(
                retryText
              )
            ) {

              console.log(
                "🔁 Main model refused an 18+ scene; answered with",
                matureFallback
              );

              generatedText =
                retryText;

              showText(
              retryText
            );

            }

          }

          catch (error) {

            console.warn(
              "⚠️ Mature fallback failed:",
              error?.message || error
            );

          }

        }


        // Speech copied from recent replies, or repeated inside this one,
        // reads as a loop: drop it and show the cleaned text.
        if (generatedText) {

          const polished =
            stripForeignScript(
              cutLoop(
                dropWornBeats(
                  polishReply(
                    generatedText,
                    previousReplies
                  ),
                  worn
                ),
                {
                  maxWords:
                    replyWordLimit
                }
              ),
              messages
                .filter(message => message?.sender === "user")
                .slice(-6)
                .map(message => String(message.text || ""))
                .join("\n")
            );

          if (
            hasForeignScript(
              generatedText,
              String(latestUserMessage?.text || "")
            )
          ) {
            console.warn(
              "⚠️ Reply had Chinese/Japanese/Korean characters; removed. Model:",
              MODEL
            );
          }

          // Only a change to text the user already saw is worth a log line.
          if (
            polished !== generatedText &&
            !polished.startsWith(shownText)
          ) {

            // Which step changed what the user saw being written (no text).
            console.log(
              "✂️ Reply changed after streaming — " +
                (streamCutReason || "repeats removed") +
                ", words " +
                generatedText.split(/\s+/).length +
                " → " +
                polished.split(/\s+/).length +
                ", model: " +
                chatModel
            );

          }

          generatedText =
            polished;

        }


        // Cut off by the token limit: end on a complete sentence instead
        // of half a word, and tell the app to show the trimmed text.
        const hitTokenLimit =
          completedResponse?.finish_reason === "length" ||
          completedResponse?.incomplete_details?.reason === "max_output_tokens";

        if (hitTokenLimit) {
          console.warn(
            "⚠️ Reply hit the token limit; trimmed to a complete sentence. Model:",
            MODEL
          );
        }

        if (
          generatedText &&
          (
            hitTokenLimit ||
            estimateTokens(generatedText) >=
              maxOutputTokens * 0.88
          )
        ) {

          const trimmed =
            trimToCompleteSentence(
              generatedText
            );

          if (trimmed !== generatedText) {

            generatedText =
              trimmed;

          }

        }


        // Show the rest of the finished, cleaned reply.
        showText(
          generatedText
        );


        res.write(

          JSON.stringify({
            type:
              "done"
          }) +
          "\n"

        );


        res.end();

      }

      catch (
        streamError
      ) {

        console.error(
          "❌ Streaming error:",
          streamError
        );


        res.write(

          JSON.stringify({

            type:
              "error",

            message:
              "The response stream stopped unexpectedly."

          }) +
          "\n"

        );


        res.end();

      }

    }

    catch (error) {

      console.error(
        "❌ Chati-AI error:",
        error
      );


      if (
        !res.headersSent
      ) {

        res
          .status(500)
          .json({

            error:
              "Chati-AI could not generate a response."

          });

      }

      else {

        res.end();

      }

    }

  }

);


// =========================
// MEMORY API
// =========================

app.post(

  "/api/memory",

  memoryRateLimiter,

  async (
    req,
    res
  ) => {

    try {

      const character =
        normalizeCharacter(
          req.body.character
        );


      const oldMemory =
        normalizeMemory(
          req.body.memory
        );


      const messages =
        req.body.messages;


      if (
        !character.name
      ) {

        return res
          .status(400)
          .json({

            error:
              "Character is missing."

          });

      }


      if (
        !Array.isArray(
          messages
        ) ||
        !messages.length
      ) {

        return res
          .status(400)
          .json({

            error:
              "No new messages to remember."

          });

      }


      if (
        messages.length >
        MAX_MEMORY_MESSAGES
      ) {

        return res
          .status(400)
          .json({

            error:
              "Memory payload is too large."

          });

      }


      const formattedMessages =
        messages
          .map(

            message => {

              const sceneNote =
                getAttachmentNote(
                  message.attachment
                );


              const sceneSuffix =
                sceneNote

                  ? `\n[Scene clarification: ${sceneNote}]`

                  : "";


              return (
                (
                  message.sender ===
                  "character"

                    ? character.name

                    : "User"
                ) +
                ": " +
                (
                  message.text ||
                  ""
                ) +
                sceneSuffix
              );

            }

          )
          .join(
            "\n\n"
          );


      const memoryInstructions = `
You maintain long-term memory for ONE fictional roleplay conversation.

This memory belongs ONLY to the current chat.

Never import another chat.


CHARACTER:

${character.name}


BASE APPEARANCE PROFILES:

${formatAppearanceRoster(character)}


EXISTING AUTOMATIC MEMORY:

${JSON.stringify(
  {
    summary:
      oldMemory.summary,

    userDetails:
      oldMemory.userDetails,

    importantFacts:
      oldMemory.importantFacts,

    currentScene:
      oldMemory.currentScene,

    currentAppearance:
      oldMemory.currentAppearance,

    relationshipState:
      oldMemory.relationshipState,

    unresolvedThreads:
      oldMemory.unresolvedThreads
  },
  null,
  2
)}


USER-PINNED MEMORIES

These are stored separately.
Do not rewrite them.

${
  oldMemory
    .pinnedMemories
    .length

    ? oldMemory
        .pinnedMemories
        .map(
          memory =>
            `- ${memory.text}`
        )
        .join("\n")

    : "- None"
}


NEW ACTIVE-TIMELINE MESSAGES:

${formattedMessages}


RULES

- Store only information actually stated or strongly established by context.

- Never invent memories.

- Ignore greetings and meaningless filler.

- Prioritize details that could matter hundreds or thousands of messages later.

- Preserve important older information unless new messages clearly update it.

- summary is the story so far IN ORDER, from how the chat began to now. Never drop the beginning: when it gets long, shorten older parts to one line each instead of deleting them. Keep the first meeting, how the user was introduced, and every turning point.
- userDetails is the most important list. It keeps, permanently, every detail the USER has written about themselves or their character: name and nicknames, age, looks, clothes they described, job or studies, family, pets, friends, where they live, likes and dislikes, fears, dreams, past, secrets, opinions, and things they did or said that matter. One short, specific line each, with the exact names, places and words the user used (e.g. "Has a cat called Mochi", "Hates thunderstorms since a childhood accident"). Start from the existing list: keep every item, add new details, and rewrite an item only when the user changed it. If userDetails is empty, move the details about the user out of importantFacts into it.
- importantFacts keeps the rest that must last: every promise, deal, gift, nickname or inside joke between the user and the character, key events and revealed secrets. Never remove these unless they change.
- Keep the story summary under about 350 words.

- Track the current location and immediate situation in currentScene.

- Track meaningful trust, rivalry, teamwork, tension, friendship, etc. in relationshipState.

- Do not invent romantic development.

- unresolvedThreads should contain genuinely unfinished missions, promises, mysteries, plans, conflicts, threats, or important questions.

- Remove unresolved threads when they are resolved.

- importantFacts should be concise and specific.

- Merge duplicate facts.

- Update contradictions instead of keeping both versions.

- The client sends only the selected response variant.

- Scene clarifications attached to user messages are factual context for that moment and may be remembered when they materially affect the story.

- Maintain currentAppearance separately for each character. Use the supplied characterId and characterName when available.

- currentAppearance.outfit means clothing currently being worn, not a permanent description of the body.

- currentAppearance.condition stores temporary visible state such as wet hair/clothes, dust, torn clothing, visible exhaustion, or similar non-graphic scene conditions.

- currentAppearance.accessories stores currently worn/carried visible accessories or equipment that matter to continuity.

- currentAppearance.temporaryChanges contains concise temporary visual facts that are still true. Remove them when later messages clearly establish they are no longer true.

- Begin from the existing currentAppearance. Only change a visual detail when the new messages explicitly state it or strongly establish it. Never invent outfit changes.

- For group chats, keep every participant's visual state separate. Do not transfer one character's clothing, condition, or equipment to another.

- Visual information supported by a scene clarification or supplied media may update currentAppearance when it clearly affects continuity. Do not guess the identity of an unidentified real person.

- Keep all appearance memory non-sexual, concise, and age-appropriate.

- Treat these messages as the one true active timeline.

- Return ONLY the structured memory object.
      `.trim();


      const MEMORY_JSON_SCHEMA =
        {

                      type:
                        "object",

                      additionalProperties:
                        false,

                      properties: {

                        summary: {
                          type:
                            "string"
                        },

                        userDetails: {

                          type:
                            "array",

                          items: {
                            type:
                              "string"
                          },

                          maxItems:
                            60

                        },

                        importantFacts: {

                          type:
                            "array",

                          items: {
                            type:
                              "string"
                          },

                          maxItems:
                            80

                        },

                        currentScene: {
                          type:
                            "string"
                        },

                        currentAppearance: {

                          type:
                            "object",

                          additionalProperties:
                            false,

                          properties: {

                            characters: {

                              type:
                                "array",

                              maxItems:
                                20,

                              items: {

                                type:
                                  "object",

                                additionalProperties:
                                  false,

                                properties: {

                                  characterId: {
                                    type:
                                      "string"
                                  },

                                  characterName: {
                                    type:
                                      "string"
                                  },

                                  outfit: {
                                    type:
                                      "string"
                                  },

                                  condition: {
                                    type:
                                      "string"
                                  },

                                  accessories: {
                                    type:
                                      "string"
                                  },

                                  temporaryChanges: {

                                    type:
                                      "array",

                                    items: {
                                      type:
                                        "string"
                                    },

                                    maxItems:
                                      20

                                  }

                                },

                                required: [
                                  "characterId",
                                  "characterName",
                                  "outfit",
                                  "condition",
                                  "accessories",
                                  "temporaryChanges"
                                ]

                              }

                            }

                          },

                          required: [
                            "characters"
                          ]

                        },

                        relationshipState: {
                          type:
                            "string"
                        },

                        unresolvedThreads: {

                          type:
                            "array",

                          items: {
                            type:
                              "string"
                          },

                          maxItems:
                            30

                        }

                      },

                      required: [

                        "summary",

                        "userDetails",

                        "importantFacts",

                        "currentScene",

                        "currentAppearance",

                        "relationshipState",

                        "unresolvedThreads"

                      ]

                    };


      let updatedMemory =
        null;


      let lastMemoryError =
        null;


      for (
        let attempt = 1;
        attempt <= 2;
        attempt += 1
      ) {

        try {

          console.log(

            `🧠 Memory generation attempt ${attempt}/2 for ${character.name}`

          );


          // With OpenRouter the memory uses the same uncensored provider as the
          // chat, so explicit or dark chats are summarized instead of refused.
          const response =
            typeof chatProvider.completeJson === "function"
              ? {
                  status:
                    "completed",
                  output_text:
                    await chatProvider.completeJson({
                      // A second try uses the chat model, in case the
                      // memory model is down or returns nothing.
                      model:
                        attempt === 2 && MODEL !== MEMORY_MODEL
                          ? MODEL
                          : MEMORY_MODEL,
                      instructions:
                        memoryInstructions,
                      input:
                        "Update the automatic memory using the supplied messages.",
                      schema:
                        MEMORY_JSON_SCHEMA,
                      max_output_tokens:
                        6000
                    })
                }
              : await openai
              .responses
              .create({

                model:
                  MEMORY_MODEL,

                store:
                  false,

                reasoning: {
                  effort:
                    "none"
                },

                instructions:
                  memoryInstructions,

                input:
                  "Update the automatic memory using the supplied messages.",

                /*
                  More room prevents long memories
                  from being cut off before the JSON
                  object is finished.
                */

                max_output_tokens:
                  6000,

                text: {

                  format: {

                    type:
                      "json_schema",

                    name:
                      "chat_memory",

                    strict:
                      true,

                    schema: MEMORY_JSON_SCHEMA

                  }

                }

              });


          if (
            response.status ===
            "incomplete"
          ) {

            const reason =
              response
                .incomplete_details
                ?.reason ||
              "unknown reason";


            throw new Error(

              `Memory response was incomplete: ${reason}`

            );

          }


          if (
            response.status &&
            response.status !==
            "completed"
          ) {

            throw new Error(

              `Memory response status was: ${response.status}`

            );

          }


          const raw =
            response
              .output_text
              ?.trim();


          if (!raw) {

            throw new Error(
              "Memory model returned nothing."
            );

          }


          try {

            updatedMemory =
              JSON.parse(
                raw
              );

          }

          catch (
            parseError
          ) {

            console.warn(

              `⚠️ Invalid memory JSON on attempt ${attempt}:`,
              parseError.message

            );


            throw new Error(
              "Memory JSON was incomplete or invalid."
            );

          }


          console.log(

            `✅ Memory JSON valid on attempt ${attempt}`

          );


          break;

        }

        catch (error) {

          lastMemoryError =
            error;


          console.warn(

            `⚠️ Memory attempt ${attempt} failed:`,
            error.message

          );


          if (
            attempt < 2
          ) {

            await new Promise(

              resolve =>
                setTimeout(
                  resolve,
                  500
                )

            );

          }

        }

      }


      if (
        !updatedMemory
      ) {

        throw (
          lastMemoryError ||
          new Error(
            "Memory update failed after two attempts."
          )
        );

      }


      // Never lose what the user told the character (memory-guard.js).
      updatedMemory.userDetails =
        mergeUserDetails(
          oldMemory.userDetails,
          updatedMemory.userDetails
        );

      updatedMemory.importantFacts =
        protectFacts(
          oldMemory.importantFacts,
          updatedMemory.importantFacts
        );


      console.log(

        `🧠 Memory updated for ${character.name}`

      );


      res.json({

        memory:
          updatedMemory

      });

    }

    catch (error) {

      console.error(
        "❌ Memory error:",
        error
      );


      res
        .status(500)
        .json({

          error:
            "Could not update chat memory."

        });

    }

  }

);


// =========================
// CHATI — IN-APP ASSISTANT
// =========================

const CHATI_IMAGE_PATTERN =
  /^data:image\/(png|jpe?g|webp|gif);base64,[a-z0-9+/=]+$/i;

const CHATI_MAX_IMAGE_CHARS =
  6 * 1024 * 1024;


// ============================================================
// CHARACTER IMAGES
// ============================================================

app.post(

  "/api/image",

  imageRateLimiter,

  async (
    req,
    res
  ) => {

    if (
      !imageGenerator.provider ||
      typeof chatProvider.assistant !==
        "function"
    ) {

      return res
        .status(503)
        .json({
          error:
            "Image generation isn't set up on the server yet."
        });

    }


    const character =
      req.body?.character &&
      typeof req.body.character === "object"
        ? req.body.character
        : {};

    const request =
      String(req.body?.request || "").trim();


    if (!String(character.name || "").trim()) {

      return res
        .status(400)
        .json({
          error:
            "Missing character."
        });

    }


    try {

      const plan =
        buildImagePromptMessages({
          character,
          request,
          recent:
            req.body?.recent,
          matureContent:
            req.body?.matureContent === true,
          lang:
            req.body?.lang === "es" ? "es" : "en"
        });


      const planned =
        await chatProvider.assistant({
          model:
            IMAGE_PROMPT_MODEL,
          messages:
            plan.messages,
          max_output_tokens:
            900,
          web:
            false
        });


      const parsed =
        parseImagePlan(
          planned.text,
          extractJsonObject
        );


      if (!parsed) {

        return res
          .status(502)
          .json({
            error:
              "Couldn't prepare the image. Please try again."
          });

      }


      if (!parsed.ok) {

        return res.json({
          image: "",
          caption: parsed.caption
        });

      }


      const reference =
        usableReferenceImage(
          character.image
        );


      const draw = prompt =>
        imageGenerator.generate({
          prompt,
          aspect:
            parsed.aspect,
          mature:
            plan.mature,
          referenceImages:
            reference ? [reference] : []
        });


      let image;

      try {

        image =
          await draw(parsed.prompt);

      }

      catch (error) {

        if (
          !(error instanceof ImageBlockedError)
        ) {
          throw error;
        }

        // The image service flagged the prompt: try once more with a fully
        // safe-for-work version of the same picture.
        console.warn(
          "Image prompt blocked, retrying with a safer prompt:",
          parsed.prompt.slice(0, 300)
        );

        const retried =
          parseImagePlan(
            (
              await chatProvider.assistant({
                model:
                  IMAGE_PROMPT_MODEL,
                messages:
                  buildSaferRetryMessages(
                    plan.messages,
                    parsed.prompt
                  ),
                max_output_tokens:
                  900,
                web:
                  false
              })
            ).text,
            extractJsonObject
          );

        if (!retried?.ok) {
          throw error;
        }

        image =
          await draw(retried.prompt);

        if (retried.caption) {
          parsed.caption = retried.caption;
        }

      }


      if (!image) {

        return res
          .status(502)
          .json({
            error:
              "The image model didn't return a picture. Try a different request."
          });

      }


      res.json({
        image,
        caption:
          parsed.caption
      });

    }

    catch (error) {

      if (
        error instanceof ImageBlockedError
      ) {

        return res
          .status(422)
          .json({
            error:
              req.body?.matureContent === true
                ? "The image was blocked by the safety filter. Try a different request."
                : "The image was blocked by the safety filter. Turn on NSFW (18+) in Settings or try a different request."
          });

      }


      console.error(
        "❌ Image error:",
        error
      );

      res
        .status(502)
        .json({
          error:
            "Couldn't create the image right now. Please try again."
        });

    }

  }

);


app.post(

  "/api/chati",

  chatiRateLimiter,

  async (
    req,
    res
  ) => {

    if (
      typeof chatProvider.assistant !==
      "function"
    ) {

      return res
        .status(503)
        .json({
          error:
            "Chati needs OpenRouter. Set OPENROUTER_API_KEY on the server."
        });

    }


    const incoming =
      Array.isArray(
        req.body?.messages
      )
        ? req.body.messages.slice(-30)
        : [];


    const lastUser =
      incoming[incoming.length - 1];


    if (
      !lastUser ||
      lastUser.role !== "user" ||
      (
        !String(lastUser.text || "").trim() &&
        !(lastUser.images || []).length
      )
    ) {

      return res
        .status(400)
        .json({
          error:
            "Send a message for Chati."
        });

    }


    try {

      // Photos: only the most recent ones are sent to keep requests small.
      let imageBudget = 4;

      const conversation =
        incoming
          .slice()
          .reverse()
          .map(
            message => {

              const role =
                message?.role === "assistant"
                  ? "assistant"
                  : "user";

              const textPart =
                String(message?.text || "").slice(0, 6000);

              const images =
                role === "user" && Array.isArray(message?.images)
                  ? message.images.filter(
                      image =>
                        typeof image === "string" &&
                        image.length <= CHATI_MAX_IMAGE_CHARS &&
                        CHATI_IMAGE_PATTERN.test(image.slice(0, 120) + "A")
                    )
                  : [];

              const kept = [];

              for (const image of images) {
                if (imageBudget > 0) {
                  kept.push(image);
                  imageBudget -= 1;
                }
              }

              if (!kept.length) {
                return {
                  role,
                  content:
                    textPart ||
                    (images.length ? "[photo shared earlier]" : "")
                };
              }

              return {
                role,
                content: [
                  {
                    type: "text",
                    text: textPart || "Here is a photo of the character."
                  },
                  ...kept.map(
                    url => ({
                      type: "image_url",
                      image_url: { url }
                    })
                  )
                ]
              };

            }
          )
          .reverse()
          .filter(
            message =>
              typeof message.content !== "string" ||
              message.content.trim()
          );


      // Links the user pasted: read them so facts come from the page.
      const urls =
        extractUrls(
          lastUser.text
        );

      const pages =
        (
          await Promise.all(
            urls.map(
              url =>
                fetchPageText(url).catch(
                  error => ({
                    url,
                    error: String(error?.message || error)
                  })
                )
            )
          )
        );

      const pageContext =
        pages.map(
          page =>
            page.error
              ? `The user shared ${page.url} but it could not be read (${page.error}). Do not pretend you read it.`
              : `Content of the page the user shared — ${page.title || page.url} (${page.url}):\n${page.text}`
        );


      const chatiMessages = [
        {
          role: "system",
          content:
            buildChatiInstructions({
              rootDir: __dirname,
              matureContent:
                req.body?.matureContent === true
            })
        },
        ...pageContext.map(
          content => ({
            role: "system",
            content
          })
        ),
        ...conversation
      ];

      const webAllowed =
        req.body?.web !== false;

      // The app asks for a live reply (NDJSON): text appears as Chati
      // writes it, like any AI assistant. Without it, one JSON at the end.
      const streaming =
        req.body?.stream === true &&
        typeof chatProvider.assistantStream === "function";

      if (streaming) {
        res.status(200);
        res.setHeader("Content-Type", "application/x-ndjson; charset=utf-8");
        res.setHeader("Cache-Control", "no-cache, no-transform");
        res.setHeader("X-Accel-Buffering", "no");
        res.flushHeaders?.();
      }

      const send =
        packet =>
          res.write(
            JSON.stringify(packet) + "\n"
          );

      const ask =
        async (extraMessages, web) => {
          const request = {
            model:
              CHATI_MODEL,
            messages: [
              ...chatiMessages,
              ...extraMessages
            ],
            max_output_tokens:
              3500,
            web
          };

          if (!streaming) {
            return chatProvider.assistant(request);
          }

          // Only what the user should see: no search request, no
          // character block (visibleChatiText).
          let full = "";
          let shown = "";

          return chatProvider.assistantStream({
            ...request,
            onDelta: delta => {
              full += delta;
              const visible = visibleChatiText(full);
              if (visible.length > shown.length && visible.startsWith(shown)) {
                send({
                  type: "delta",
                  delta: visible.slice(shown.length)
                });
                shown = visible;
              }
            }
          });
        };

      // Search right away only when the user clearly asks for research or a
      // character; otherwise Chati answers directly and asks for a search
      // itself ([[SEARCH: …]]) when it really needs one.
      let result =
        await ask(
          [],
          webAllowed &&
          wantsWebSearch(
            lastUser.text
          )
        );

      const searchQuery =
        extractSearchRequest(
          result.text
        );

      if (searchQuery) {
        if (streaming) {
          send({ type: "reset", status: "searching" });
        }

        result =
          await ask(
            [
              {
                role: "system",
                content:
                  webAllowed
                    ? `Web results for "${searchQuery}" are attached. Answer the user's last message now using only what is relevant. Do not ask for another search.`
                    : "Web search is turned off by the user. Answer from what you know, say briefly that it may be out of date, and do not ask for a search."
              }
            ],
            webAllowed
          );
      }

      result.text =
        stripSearchMarkers(
          result.text
        );


      const {
        text,
        draft
      } =
        extractCharacterDraft(
          result.text
        );


      // Pictures for the new character: a profile picture and a chat
      // background found on its wiki / AniList (character-images.js).
      if (draft) {
        draft.images =
          await Promise.race([
            findCharacterImages(
              draft
            ),
            new Promise(resolve =>
              setTimeout(
                () => resolve(null),
                10000
              )
            )
          ]).catch(() => null) ||
          {
            avatar: "",
            background: "",
            avatarSource: "",
            backgroundSource: ""
          };
      }


      const sources = [];
      const seen = new Set();

      for (
        const source of [
          ...result.citations,
          ...pages
            .filter(page => !page.error)
            .map(page => ({ url: page.url, title: page.title })),
          ...(draft?.sources || []).map(url => ({ url, title: "" }))
        ]
      ) {
        if (!source?.url || seen.has(source.url)) continue;
        seen.add(source.url);
        sources.push({
          url: source.url,
          title: source.title || ""
        });
      }


      const answer = {
        reply:
          text ||
          (draft ? "" : "…"),
        draft,
        sources:
          sources.slice(0, 8)
      };

      if (streaming) {
        send({ type: "done", ...answer });
        res.end();
      }

      else {
        res.json(answer);
      }

    }

    catch (error) {

      console.error(
        "❌ Chati error:",
        error
      );

      // A live reply already started: report the error in the stream.
      if (res.headersSent) {
        res.write(
          JSON.stringify({
            type: "error",
            error: "Chati couldn't answer right now. Please try again."
          }) + "\n"
        );
        res.end();
        return;
      }

      res
        .status(502)
        .json({
          error:
            "Chati couldn't answer right now. Please try again."
        });

    }

  }

);


// =========================
// API / ERROR FALLBACKS
// =========================

app.use(

  "/api",

  (
    req,
    res
  ) => {

    res
      .status(404)
      .json({

        error:
          "API route not found."

      });

  }

);


app.use(

  (
    error,
    req,
    res,
    next
  ) => {

    if (
      res.headersSent
    ) {

      return next(
        error
      );

    }


    if (
      error?.type ===
        "entity.too.large"
    ) {

      console.warn(
        `⚠️ Request too large on ${req.path} (${error?.length || "?"} bytes, limit ${error?.limit || "?"})`
      );

      return res
        .status(413)
        .json({

          error:
            "Request payload is too large."

        });

    }


    if (
      error instanceof
        SyntaxError &&
      error?.status ===
        400
    ) {

      console.warn(
        `⚠️ Invalid JSON on ${req.path}`
      );

      return res
        .status(400)
        .json({

          error:
            "Invalid JSON request."

        });

    }


    console.error(
      `❌ Unhandled server error [${req.requestId || "no-request-id"}]:`,
      error
    );


    return res
      .status(500)
      .json({

        error:
          "Unexpected server error."

      });

  }

);





let isShuttingDown =
  false;


function shutdown(
  signal
) {

  if (
    isShuttingDown
  ) {

    return;

  }


  isShuttingDown =
    true;


  console.log(
    `\n🛑 ${signal} received. Shutting down Chati-AI...`
  );


  server.close(

    error => {

      if (error) {

        console.error(
          "❌ Graceful shutdown failed:",
          error
        );


        process.exitCode =
          1;

      }

      else {

        console.log(
          "✅ Chati-AI server closed cleanly."
        );

      }

    }

  );


  const forceExitTimer =
    setTimeout(

      () => {

        console.error(
          "❌ Forced shutdown after timeout."
        );


        process.exit(
          1
        );

      },

      10000

    );


  forceExitTimer
    .unref?.();

}


process.on(
  "SIGTERM",
  () =>
    shutdown(
      "SIGTERM"
    )
);


process.on(
  "SIGINT",
  () =>
    shutdown(
      "SIGINT"
    )
);


// =========================
// START
// =========================

const server =
  app.listen(

  PORT,

  () => {

    console.log("");

    console.log(
      "================================="
    );

    console.log(
      "🤖 Chati-AI is running"
    );

    console.log(
      `🌐 http://localhost:${PORT}`
    );

    console.log(
      `💬 Chat provider: ${process.env.OPENROUTER_API_KEY ? "OpenRouter" : "OpenAI"}; model: ${MODEL}`
    );

    console.log(
      `🤖 Chati model: ${CHATI_MODEL}`
    );


    console.log(
      `🧠 Memory model: ${MEMORY_MODEL}`
    );


    console.log(
      `🎧 Audio model: ${AUDIO_MODEL}`
    );

    console.log(
      "⚡ Streaming enabled"
    );

    console.log(
      "🎬 Cinematic roleplay enabled"
    );

    console.log(
      "🎭 Roleplay levels enabled"
    );

    console.log(
      "🧠 Per-chat memory enabled"
    );

    console.log(
      "📌 Pinned memory enabled"
    );

    console.log(
      "↔ Response variants enabled"
    );

    console.log(
      "⚙ Character editing enabled"
    );

    console.log(
      "🖼 Battle scene image input enabled"
    );

    console.log(
      "================================="
    );

    console.log("");

  }

);


server.keepAliveTimeout =
  65000;


server.headersTimeout =
  66000;


server.requestTimeout =
  180000;


server.maxHeadersCount =
  100;