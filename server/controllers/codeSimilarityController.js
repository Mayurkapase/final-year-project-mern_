
const axios = require("axios");


function preprocessCode(code) {
  code = code.replace(/\/\/.*$/gm, "");         // single-line comments
  code = code.replace(/\/\*[\s\S]*?\*\//g, ""); // multi-line comments
  return code.replace(/\s+/g, " ").trim();      // extra whitespace
}

// --- Normalize tokens (unique per snippet) ---
function normalize(code) {
  code = preprocessCode(code);

  const tokenize = (c) => c.match(/[A-Za-z_]\w*|\d+\.\d+|\d+|[^\s]/g) || [];

  const keywords = new Set([
    "int", "bool", "string", "char", "float", "double", "long", "short",
    "return", "if", "else", "while", "for", "switch", "case", "break", "continue",
    "true", "false", "void", "class", "struct", "public", "private", "protected",
    "include", "using", "namespace", "new", "delete", "try", "catch", "throw"
  ]);

  const tokens = tokenize(code);

  let varMap = new Map();
  let funcMap = new Map();
  let varCounter = 1, funcCounter = 1;

  return tokens.map((tok, idx) => {
    if (/^\d+$/.test(tok)) return "NUM";
    if (/^\d+\.\d+$/.test(tok)) return "FLOAT";
    if (keywords.has(tok)) return tok;

    if (/^[A-Za-z_]\w*$/.test(tok)) {
      if (tokens[idx + 1] === "(") {
        if (!funcMap.has(tok)) funcMap.set(tok, `FUNC${funcCounter++}`);
        return funcMap.get(tok);
      }
      if (!varMap.has(tok)) varMap.set(tok, `VAR${varCounter++}`);
      return varMap.get(tok);
    }
    return tok;
  });
}

// --- Build n-grams ---
function buildNgrams(tokens, n = 3) {
  let ngrams = {};
  for (let i = 0; i <= tokens.length - n; i++) {
    const gram = tokens.slice(i, i + n).join(" ");
    ngrams[gram] = (ngrams[gram] || 0) + 1;
  }
  return ngrams;
}

// --- Cosine similarity ---
function cosineSimilarity(mapA, mapB) {
  let dot = 0, normA = 0, normB = 0;
  const allKeys = new Set([...Object.keys(mapA), ...Object.keys(mapB)]);
  for (let key of allKeys) {
    const a = mapA[key] || 0;
    const b = mapB[key] || 0;
    dot += a * b;
    normA += a * a;
    normB += b * b;
  }
  return normA && normB ? dot / (Math.sqrt(normA) * Math.sqrt(normB)) : 0;
}

// --- Single comparison similarity ---
function calculateSimilarity(code1, code2) {
  const norm1 = normalize(code1);
  const norm2 = normalize(code2);

  const grams1 = buildNgrams(norm1, 3);
  const grams2 = buildNgrams(norm2, 3);

  return cosineSimilarity(grams1, grams2) * 100;
}

// --- Categorize plagiarism across multiple codes ---
function categorizePlagiarism(userCode, allCodes) {
  if (!userCode || !Array.isArray(allCodes) || allCodes.length === 0) {
    return {
      status: "Not Copied",
      avgSimilarity: 0,
      minPartial: null,
      maxCopied: null
    };
  }

  let similarities = [];
  let minPartial = Infinity;
  let maxCopied = -Infinity;

  for (let code of allCodes) {
    const similarity = calculateSimilarity(userCode, code);
    similarities.push(similarity);

    if (similarity >= 85) {
      maxCopied = Math.max(maxCopied, similarity);
    } else if (similarity >= 60) {
      minPartial = Math.min(minPartial, similarity);
    }
  }

  const avgSimilarity = similarities.reduce((a, b) => a + b, 0) / similarities.length;

  // Final status by highest similarity
  const maxSimilarity = Math.max(...similarities);
  let status = "Not Copied";
  if (maxSimilarity >= 95) status = "Copied";
  else if (maxSimilarity >= 80) status = "Partially Copied";

  return {
    status,
    avgSimilarity: avgSimilarity.toFixed(2),
    minPartial: minPartial === Infinity ? null : minPartial.toFixed(2),
    maxCopied: maxCopied === -Infinity ? null : maxCopied.toFixed(2),
    allSimilarities: similarities.map(s => s.toFixed(2))
  };
}

/**
 * evaluateCodeQuality(code: string) -> {
 *   score: Number (0-100),
 *   category: "poor"|"average"|"excellent"|"unrated",
 *   metrics: { detailed metric values and subscores... }
 * }
 *
 * Heuristics-based; not a compiler. Works best as part of
 * an automated grading/feedback pipeline to rank and triage student submissions.
 */
// Your Gemini API key

// evaluator.js
require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');

// Initialize Gemini client
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function evaluateCodeQualityAI(code, assignmentTitle, assignmentDescription = "") {
  if (!code || typeof code !== "string") return { score: 0, category: "unrated" };
  if (!assignmentTitle || typeof assignmentTitle !== "string") assignmentTitle = "Function";

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `
You are a C++ expert evaluating student assignments.

Assignment Title: ${assignmentTitle}
Assignment Description: ${assignmentDescription}
Student's submitted code:
${code}

Instructions:
1. Check if the code correctly implements the expected assignment functionality based on the title and description.
2. Evaluate the code quality: readability, naming, complexity, and structure.
3. Provide a JSON output ONLY with:
{
  "score": number (0-100),
  "category": "poor", "average", or "excellent"
}

- If the code does NOT match the assignment purpose, it must be rated "poor".
- Use "excellent" for fully correct, clean, well-structured code.
- Use "average" for partially correct or messy code.
      `,
      config: { thinkingConfig: { thinkingBudget: 0 } }
    });

    const text = response.text.trim();
    try {
      const parsed = JSON.parse(text);
      if (parsed.score !== undefined && parsed.category) return parsed;
    } catch {
      const scoreMatch = text.match(/(\d{1,3})/);
      const score = scoreMatch ? parseInt(scoreMatch[1], 10) : 0;
      let category = "poor";
      if (/excellent/i.test(text)) category = "excellent";
      else if (/average/i.test(text)) category = "average";
      return { score, category };
    }

    return { score: 0, category: "unrated" };
  } catch (err) {
    console.error("Error calling Gemini API:", err.message);
    return { score: 0, category: "unrated" };
  }
}

module.exports = { evaluateCodeQualityAI,categorizePlagiarism };
