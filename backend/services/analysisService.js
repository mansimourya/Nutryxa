const ingredientsRaw = require('../data/ingredients.json');
const additivesRaw = require('../data/additives.json');

/**
 * Build flat lookup map: keys are ingredient/additive names and codes (and aliases).
 * Values: { risk, reason } — reason comes from `description` in JSON files.
 */
const buildIngredientLookup = (ingredientsData, additivesData) => {
  const map = {};

  const put = (key, risk, reason) => {
    if (!key || typeof key !== 'string') return;
    const entry = { risk, reason };
    map[key] = entry;
    const titled = key.replace(/\b\w/g, (c) => c.toUpperCase());
    if (titled !== key) map[titled] = entry;
  };

  if (Array.isArray(ingredientsData)) {
    for (const item of ingredientsData) {
      const reason = item.description || '';
      const risk = item.risk;
      if (item.name) put(item.name, risk, reason);
      for (const a of item.aliases || []) put(a, risk, reason);
    }
  } else if (ingredientsData && typeof ingredientsData === 'object') {
    for (const [k, v] of Object.entries(ingredientsData)) {
      map[k] = { risk: v.risk, reason: v.reason || v.description || '' };
    }
  }

  if (Array.isArray(additivesData)) {
    for (const item of additivesData) {
      const reason = item.description || '';
      const risk = item.risk;
      if (item.code) put(item.code, risk, reason);
      if (item.name) put(item.name, risk, reason);
      for (const a of item.aliases || []) put(a, risk, reason);
    }
  }

  return map;
};

const ingredientDB = buildIngredientLookup(ingredientsRaw, additivesRaw);

/** Precomputed keys sorted longest-first so "High Fructose Corn Syrup" wins over "Corn". */
const dbKeysSorted = Object.keys(ingredientDB).sort((a, b) => b.length - a.length);

/**
 * Light OCR cleanup before parsing (complements ocrService postProcessOcrText).
 */
const normalizeIngredientSourceText = (text) => {
  if (!text || typeof text !== 'string') return '';
  let t = text.replace(/\r\n/g, '\n');
  t = t.replace(/\b[Ee]\s*[\.\s]*(\d{3,4})\b/g, 'E$1');
  // Unify bullets to commas (slash kept as secondary delimiter only when surrounded by spaces)
  t = t.replace(/\s*[•·∙]\s*/g, ', ');
  t = t.replace(/\s*\/\s*/g, ', ');
  return t;
};

/** Levenshtein distance (strings are small — ingredient names). */
const levenshteinDistance = (a, b) => {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp = new Array(n + 1);
  for (let j = 0; j <= n; j += 1) dp[j] = j;
  for (let i = 1; i <= m; i += 1) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
};

/**
 * Parse raw OCR text into a clean list of ingredients
 */
const parseIngredients = (text) => {
  if (!text || typeof text !== 'string') return [];

  // Normalize text
  let normalized = normalizeIngredientSourceText(text)
    .replace(/ingredients\s*:/gi, '')
    .replace(/contains\s*:/gi, '')
    .replace(/\n/g, ',')
    .replace(/;/g, ',');

  // Handle OCR cases like:
  // "Stabilizers (460(i), 466, 407)" where the E-prefix is missing.
  // We convert those to "E460(i), E466, E407" so lookupIngredient can match your dataset.
  normalized = normalized.replace(
    /stabilis(?:e|a)?rs?\s*\(([^)]*)\)/gi,
    (match, inner) => {
      let inner2 = inner;
      // Convert "460(i)" -> "E460(i)"
      inner2 = inner2.replace(/(\d{3,4})\s*\(\s*i\s*\)/gi, 'E$1(i)');
      // Convert remaining 3-4 digit codes -> "Exxx"
      inner2 = inner2.replace(/\b(\d{3,4})\b/g, 'E$1');
      return match.replace(inner, inner2);
    }
  );

  // Split by common delimiters (include slash if not already comma-separated)
  const parts = normalized.split(/[,()[\]]+/);

  // Clean each part
  const ingredients = parts
    .map(part => part.trim())
    .map(part => part.replace(/^\W+|\W+$/g, '').trim()) // Remove leading/trailing non-word chars
    .filter(part => part.length > 1 && part.length < 80) // Filter out too short or too long
    .filter(part => !/^\d+(\.\d+)?(%|g|mg|kcal|kj)?$/i.test(part)) // Filter out pure numbers
    .filter(part => !/^(per|serving|size|amount|daily|value|calories|total|from)$/i.test(part))
    .filter(part => !/^stabilis(?:e|a)?rs?$/i.test(part)) // Remove "Stabilizers" label token
    .map(part => {
      // Capitalize first letter of each word for matching
      return part.replace(/\b\w/g, c => c.toUpperCase());
    });

  // Deduplicate
  return [...new Set(ingredients)];
};

/**
 * Look up an ingredient in the database with fuzzy matching
 */
const lookupIngredient = (ingredientName) => {
  const trimmed = ingredientName.trim();
  if (!trimmed) return null;

  // Direct match
  if (ingredientDB[trimmed]) {
    return { ...ingredientDB[trimmed], matched: trimmed };
  }

  const lowerName = trimmed.toLowerCase();

  // Case-insensitive match
  for (const key of dbKeysSorted) {
    if (key.toLowerCase() === lowerName) {
      return { ...ingredientDB[key], matched: key };
    }
  }

  // E-number / INS match (handles extra punctuation)
  const eNumberMatch = trimmed.match(/E\s*[\.\s]*(\d{3,4})/i);
  if (eNumberMatch) {
    const eNum = `E${eNumberMatch[1]}`;
    if (ingredientDB[eNum]) {
      return { ...ingredientDB[eNum], matched: eNum };
    }
  }

  const insMatch = trimmed.match(/INS\s*[\.\s]*(\d{3,4})/i);
  if (insMatch) {
    const insKey = `INS ${insMatch[1]}`;
    if (ingredientDB[insKey]) {
      return { ...ingredientDB[insKey], matched: insKey };
    }
    const eFromIns = `E${insMatch[1]}`;
    if (ingredientDB[eFromIns]) {
      return { ...ingredientDB[eFromIns], matched: eFromIns };
    }
  }

  // Partial match — longer keys first (sorted list)
  for (const key of dbKeysSorted) {
    const lk = key.toLowerCase();
    if (lk.length < 3) continue;
    if (lowerName.includes(lk) || lk.includes(lowerName)) {
      return { ...ingredientDB[key], matched: key };
    }
  }

  // Fuzzy match for OCR typos (e.g. "Sugur" ~ "Sugar"), only for medium-length tokens
  if (trimmed.length >= 4 && trimmed.length <= 32) {
    let bestKey = null;
    let bestDist = 3;
    for (const key of dbKeysSorted) {
      if (!/^[A-Za-z0-9\s\-()%]+$/.test(key)) continue;
      if (Math.abs(key.length - trimmed.length) > 2) continue;
      const d = levenshteinDistance(lowerName, key.toLowerCase());
      if (d < bestDist) {
        bestDist = d;
        bestKey = key;
      }
    }
    if (bestKey !== null && bestDist <= 2) {
      return { ...ingredientDB[bestKey], matched: bestKey };
    }
  }

  return null;
};

/**
 * Analyze a list of ingredient names
 */
const analyzeIngredients = (ingredientNames) => {
  return ingredientNames.map(name => {
    const data = lookupIngredient(name);
    if (data) {
      return {
        name,
        risk: data.risk,
        reason: data.reason
      };
    }
    return {
      name,
      risk: 'Moderate',
      reason: 'This ingredient is not in our database. Treat it as a Moderate-risk ingredient until you verify its details.'
    };
  });
};

/**
 * Calculate health score from ingredient analysis
 */
const calculateHealthScore = (ingredientAnalysis) => {
  let score = 100;
  const deductions = { High: 20, Moderate: 10, Safe: 0 };

  for (const item of ingredientAnalysis) {
    score -= deductions[item.risk] ?? deductions.Moderate;
  }

  return Math.max(0, Math.min(100, score));
};

/**
 * Generate recommendation based on health score and ingredients
 */
const generateRecommendation = (healthScore, ingredientAnalysis) => {
  const highRisk = ingredientAnalysis.filter(i => i.risk === 'High');
  const moderateRisk = ingredientAnalysis.filter(i => i.risk === 'Moderate');

  if (healthScore >= 80) {
    return 'This product appears to have a good nutritional profile. Suitable for regular consumption as part of a balanced diet.';
  } else if (healthScore >= 60) {
    const concerns = moderateRisk.map(i => i.name).slice(0, 3).join(', ');
    return `Moderate nutritional profile. Be mindful of: ${concerns || 'some ingredients'}. Enjoy in moderation as part of a varied diet.`;
  } else if (healthScore >= 40) {
    const concerns = highRisk.map(i => i.name).slice(0, 3).join(', ');
    return `This product contains concerning ingredients such as ${concerns || 'high-risk additives'}. Consume occasionally and in small portions.`;
  } else {
    const concerns = highRisk.map(i => i.name).slice(0, 4).join(', ');
    return `High number of potentially harmful ingredients detected (${concerns || 'multiple high-risk additives'}). Consider healthier alternatives and limit consumption.`;
  }
};

/**
 * Full analysis pipeline
 */
const fullAnalysis = (extractedText, productName = 'Unknown Product') => {
  const ingredients = parseIngredients(extractedText);
  const ingredientAnalysis = analyzeIngredients(ingredients);
  const healthScore = calculateHealthScore(ingredientAnalysis);
  const recommendation = generateRecommendation(healthScore, ingredientAnalysis);

  return {
    productName,
    healthScore,
    ingredients,
    ingredientAnalysis,
    recommendation
  };
};

module.exports = {
  parseIngredients,
  analyzeIngredients,
  calculateHealthScore,
  generateRecommendation,
  fullAnalysis
};
