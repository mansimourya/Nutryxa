const { createWorker, PSM } = require('tesseract.js');

/**
 * Fix common OCR artifacts on food labels (especially E-numbers and line breaks).
 */
const postProcessOcrText = (raw) => {
  if (!raw || typeof raw !== 'string') return '';

  let t = raw
    .replace(/\r\n/g, '\n')
    .replace(/[‘’`´]/g, "'")
    .replace(/[""]/g, '"')
    // Hyphenated line breaks: "ingredi-\nents" -> "ingredients"
    .replace(/-\s*\n\s*/g, '')
    // Collapse excessive whitespace but keep single newlines as soft breaks
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n');

  // E-numbers: "E 621", "E. 330", "e621" -> standard form for downstream parsing
  t = t.replace(/\b[Ee]\s*[\.\s]*(\d{3,4})\b/g, 'E$1');

  // INS codes sometimes split
  t = t.replace(/\bINS\s*[\.\s]*(\d{3,4})\b/gi, 'INS $1');

  // Trim lines and drop obvious noise lines (very short, no letters)
  const lines = t.split('\n').map((line) => line.trim()).filter((line) => {
    if (line.length < 2) return false;
    if (!/[a-zA-Z]/.test(line) && !/E\d{3,4}/.test(line)) return false;
    return true;
  });

  return lines.join('\n').trim();
};

/**
 * Prefer the OCR pass that looks most like an ingredient list (commas + length + confidence).
 */
const scoreCandidate = (data) => {
  const text = data.text || '';
  const conf = typeof data.confidence === 'number' ? data.confidence : 0;
  const commas = (text.match(/,/g) || []).length;
  const letters = (text.match(/[a-zA-Z]/g) || []).length;
  // Weight: confidence + structure (commas) + enough letters (not garbage)
  return conf * 0.35 + commas * 4 + Math.min(letters / 120, 1) * 40 + Math.min(text.length / 400, 1) * 25;
};

let workerPromise = null;

const getWorker = async () => {
  if (!workerPromise) {
    workerPromise = (async () => {
      const w = await createWorker('eng', 1, {
        logger: () => {}
      });
      await w.setParameters({
        preserve_interword_spaces: '1'
      });
      return w;
    })();
  }
  return workerPromise;
};

/** Serialize OCR jobs — one worker, one recognition at a time (avoids races). */
let ocrChain = Promise.resolve();
const enqueueOcr = (fn) => {
  const next = ocrChain.then(() => fn());
  ocrChain = next.catch(() => {});
  return next;
};

/**
 * Run OCR with a specific page segmentation mode.
 */
const recognizeWithPsm = async (imagePath, psm) => {
  const worker = await getWorker();
  const {
    data: { text, confidence }
  } = await worker.recognize(imagePath, {
    tessedit_pageseg_mode: psm
  });
  return { text: text || '', confidence: confidence ?? 0 };
};

/**
 * Extract text from an image using Tesseract OCR (multi-pass for better accuracy on labels).
 */
const extractTextFromImage = async (imagePath) => {
  try {
    console.log(`🔍 Starting OCR on: ${imagePath}`);

    const result = await enqueueOcr(async () => {
      // Primary: single block (typical for ingredient paragraphs)
      const pass1 = await recognizeWithPsm(imagePath, PSM.SINGLE_BLOCK);
      let merged1 = { ...pass1, text: postProcessOcrText(pass1.text) };

      const commas1 = (merged1.text.match(/,/g) || []).length;
      const weak =
        (merged1.confidence || 0) < 55 ||
        merged1.text.length < 35 ||
        (commas1 < 2 && merged1.text.length > 20);

      if (!weak) {
        return {
          text: merged1.text,
          confidence: Math.round(merged1.confidence || 0)
        };
      }

      // Secondary pass for narrow columns / poor first pass
      const pass2 = await recognizeWithPsm(imagePath, PSM.SINGLE_COLUMN);
      const merged2 = { ...pass2, text: postProcessOcrText(pass2.text) };

      const s1 = scoreCandidate(merged1);
      const s2 = scoreCandidate(merged2);

      const best = s2 > s1 ? merged2 : merged1;
      const alt = s2 > s1 ? merged1 : merged2;

      let chosen = best;
      const bestCommas = (best.text.match(/,/g) || []).length;
      const altCommas = (alt.text.match(/,/g) || []).length;
      if (best.text.length < 40 && alt.text.length > best.text.length * 1.2 && altCommas > bestCommas) {
        chosen = alt;
      }

      return {
        text: chosen.text,
        confidence: Math.round(chosen.confidence || 0)
      };
    });

    console.log('\n✅ OCR complete');

    return result;
  } catch (error) {
    console.error('OCR Error:', error);
    throw new Error(`OCR failed: ${error.message}`);
  }
};

module.exports = { extractTextFromImage, postProcessOcrText };
