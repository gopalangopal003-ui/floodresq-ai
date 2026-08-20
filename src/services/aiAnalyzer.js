// -----------------------------------------------------------------------------
// AI Analyzer
// -----------------------------------------------------------------------------
// This file decides how urgent a flood emergency is, based on the free-text
// description the victim types in.
//
// It ALWAYS returns the same shape of object:
// {
//   priority: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW",
//   emergency_type: string,
//   reason: string,
//   required_resources: string[]
// }
//
// It NEVER throws — if the real AI API key is missing or the API call fails
// for any reason, it silently falls back to the rule-based analyzer below.
// This guarantees the hackathon demo always works, with or without internet.
// -----------------------------------------------------------------------------

const AI_API_KEY = import.meta.env.VITE_AI_API_KEY;

// -----------------------------------------------------------------------------
// 1. Keyword dictionaries for the rule-based fallback analyzer
// -----------------------------------------------------------------------------

const CRITICAL_KEYWORDS = [
  "trapped",
  "unconscious",
  "bleeding",
  "injured",
  "drowning",
  "elderly",
  "child",
  "children",
  "pregnant",
  "water rising",
  "rising water",
  "urgent medicine",
  "can't breathe",
  "cannot breathe",
  "heart attack",
  "roof",
  "stuck",
];

const HIGH_KEYWORDS = [
  "food shortage",
  "drinking water",
  "stranded",
  "no electricity",
  "medical help",
  "no power",
  "no food",
  "sick",
  "fever",
  "flooded",
];

const MEDIUM_KEYWORDS = ["safe", "minor flooding", "need information", "precaution", "monitoring"];

// Keywords that hint at *what kind* of help is needed, independent of priority
const TYPE_KEYWORDS = {
  Medical: ["sick", "medicine", "injured", "bleeding", "fever", "pregnant", "unconscious", "medical", "heart"],
  Rescue: ["trapped", "stuck", "rising water", "water rising", "drowning", "roof", "stranded", "boat"],
  Food: ["food", "hungry", "starving", "ration"],
  Water: ["drinking water", "no water", "clean water", "thirsty"],
};

const RESOURCE_MAP = {
  Medical: "Medical assistance",
  Rescue: "Rescue team",
  Food: "Food supplies",
  Water: "Drinking water",
};

function includesAny(text, keywords) {
  return keywords.some((k) => text.includes(k));
}

function detectTypes(text) {
  const types = Object.entries(TYPE_KEYWORDS)
    .filter(([, keywords]) => includesAny(text, keywords))
    .map(([type]) => type);
  return types.length > 0 ? types : ["General Assistance"];
}

/**
 * Rule-based fallback analyzer. Pure keyword matching — no external calls.
 * This is what runs when there is no AI API key configured, or the AI call fails.
 */
export function analyzeWithRules(description, helpRequired = [], peopleCount = 1) {
  const text = (description || "").toLowerCase();

  let priority = "LOW";
  let reason = "No urgent keywords were detected. This case will be reviewed in normal order.";

  if (includesAny(text, CRITICAL_KEYWORDS)) {
    priority = "CRITICAL";
    reason =
      "The description mentions signs of immediate danger to life (such as being trapped, injured, or a vulnerable person like an elderly, pregnant, or a child at risk). This requires an urgent response.";
  } else if (includesAny(text, HIGH_KEYWORDS)) {
    priority = "HIGH";
    reason =
      "The description indicates a serious but not immediately life-threatening situation, such as shortage of essential supplies or a stranded group needing help soon.";
  } else if (includesAny(text, MEDIUM_KEYWORDS)) {
    priority = "MEDIUM";
    reason = "The situation appears to be stable for now, but assistance or monitoring is still needed.";
  } else if (helpRequired?.length > 0) {
    // No strong keyword signal, but the person did select help categories —
    // treat as MEDIUM rather than LOW so real requests are never buried.
    priority = "MEDIUM";
    reason = "Specific help was requested. Priority set to Medium pending further review.";
  }

  // Large groups bump priority up by one level — more people affected = more urgent.
  if (peopleCount >= 8 && priority === "MEDIUM") {
    priority = "HIGH";
    reason += " A large number of people are affected, which raised the priority.";
  }
  if (peopleCount >= 8 && priority === "HIGH") {
    priority = "CRITICAL";
    reason += " A large number of people are affected, which raised the priority further.";
  }

  const detectedTypes = detectTypes(text);
  const emergency_type = detectedTypes.join(" + ");

  // Combine resources inferred from text with anything explicitly selected
  // in the "Help Required" checkboxes on the form.
  const inferredResources = detectedTypes.map((t) => RESOURCE_MAP[t]).filter(Boolean);
  const selectedResources = (helpRequired || []).map((h) => {
    if (h === "Rescue") return "Rescue team";
    if (h === "Medical") return "Medical assistance";
    if (h === "Medicine") return "Medicine";
    if (h === "Food") return "Food supplies";
    if (h === "Water") return "Drinking water";
    return h;
  });

  const required_resources = Array.from(new Set([...selectedResources, ...inferredResources]));

  if (required_resources.length === 0) {
    required_resources.push("General assistance");
  }

  return {
    priority,
    emergency_type,
    reason,
    required_resources,
  };
}

// -----------------------------------------------------------------------------
// 2. Real AI call (Gemini). Only used if VITE_AI_API_KEY is set.
// -----------------------------------------------------------------------------

const GEMINI_ENDPOINT =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";

function buildPrompt(description, helpRequired, peopleCount) {
  return `You are an emergency triage assistant for a flood disaster-response platform.
Analyze the emergency report below and respond with ONLY a raw JSON object
(no markdown fences, no extra text) in exactly this shape:

{
  "priority": "CRITICAL" | "HIGH" | "MEDIUM" | "LOW",
  "emergency_type": "short label, e.g. Medical + Rescue",
  "reason": "one or two sentence explanation of why this priority was chosen",
  "required_resources": ["Resource 1", "Resource 2"]
}

Emergency report:
Description: "${description}"
People affected: ${peopleCount}
Help requested by reporter: ${helpRequired?.join(", ") || "not specified"}`;
}

async function analyzeWithGemini(description, helpRequired, peopleCount) {
  const response = await fetch(`${GEMINI_ENDPOINT}?key=${AI_API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: buildPrompt(description, helpRequired, peopleCount) }],
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`AI API responded with status ${response.status}`);
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) throw new Error("AI API returned an empty response");

  const cleaned = rawText.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(cleaned);

  // Basic shape validation — if the AI didn't follow instructions, fall back.
  if (!parsed.priority || !parsed.emergency_type || !parsed.reason) {
    throw new Error("AI API response was missing required fields");
  }
  if (!Array.isArray(parsed.required_resources)) {
    parsed.required_resources = [];
  }

  return parsed;
}

// -----------------------------------------------------------------------------
// 3. Public entry point used by the app
// -----------------------------------------------------------------------------

/**
 * Analyze an emergency description and return a structured priority result.
 * Tries the real AI API first (if a key is configured), and ALWAYS falls
 * back to the local rule-based analyzer on any failure.
 */
export async function analyzeEmergency(description, helpRequired = [], peopleCount = 1) {
  if (AI_API_KEY) {
    try {
      const result = await analyzeWithGemini(description, helpRequired, peopleCount);
      return { ...result, source: "ai" };
    } catch (err) {
      console.warn("AI analysis failed, using fallback rule-based analyzer:", err.message);
    }
  }

  const result = analyzeWithRules(description, helpRequired, peopleCount);
  return { ...result, source: "fallback" };
}
