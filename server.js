import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { GoogleGenAI, Type } from '@google/genai';
import {
  initSchema,
  openDatabase,
  seedDatabase,
  hashPassword,
  verifyPassword,
} from './seed.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const AUTH_SECRET =
  process.env.AUTH_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const VALID_CATEGORIES = new Set([
  'Wet Waste',
  'Dry Waste',
  'E-Waste',
  'Hazardous Waste',
]);
const VALID_CONFIDENCE = new Set(['High', 'Medium', 'Low']);
const SUPPORTED_LANGS = {
  en: 'English',
  hi: 'Hindi',
  ta: 'Tamil',
  bn: 'Bengali',
};

const rawGeminiKey = (process.env.GEMINI_API_KEY || '').trim();
const hasValidGeminiKey =
  Boolean(rawGeminiKey) &&
  rawGeminiKey !== 'MY_GEMINI_API_KEY' &&
  !rawGeminiKey.startsWith('YOUR_');

const geminiClient = hasValidGeminiKey
  ? new GoogleGenAI({
      apiKey: rawGeminiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

const db = openDatabase();
initSchema(db);
seedDatabase(db);

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, 'public')));

/* ==========================================================================
   TOKEN SIGNING & AUTH MIDDLEWARE
   ========================================================================== */

function signToken(user) {
  const payload = {
    sub: user.id,
    campus_id: user.campus_id,
    role: user.role,
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sigB64 = crypto
    .createHmac('sha256', AUTH_SECRET)
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${sigB64}`;
}

function verifyToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) {
    return null;
  }
  const parts = token.split('.');
  if (parts.length !== 2) {
    return null;
  }
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) {
    return null;
  }

  const expectedSig = crypto
    .createHmac('sha256', AUTH_SECRET)
    .update(payloadB64)
    .digest();
  let actualSig;
  try {
    actualSig = Buffer.from(sigB64, 'base64url');
  } catch {
    return null;
  }

  if (
    expectedSig.length !== actualSig.length ||
    !crypto.timingSafeEqual(expectedSig, actualSig)
  ) {
    return null;
  }

  let payload;
  try {
    payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
  } catch {
    return null;
  }

  if (!payload || typeof payload.sub !== 'number' || payload.exp <= Date.now()) {
    return null;
  }

  const user = db
    .prepare('SELECT id, campus_id, name, role FROM users WHERE id = ?')
    .get(payload.sub);

  return user || null;
}

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }
  const token = authHeader.slice(7).trim();
  const user = verifyToken(token);
  if (!user) {
    return res.status(401).json({ error: 'Invalid or expired session token. Please sign in again.' });
  }
  req.user = user;
  return next();
}

function requireVolunteer(req, res, next) {
  if (!req.user || req.user.role !== 'volunteer') {
    return res.status(403).json({
      error: 'Forbidden: Only Housekeeping Volunteers can approve items into the official guide.',
    });
  }
  return next();
}

/* ==========================================================================
   CATEGORY, BIN MATCHING & SEARCH HELPERS
   ========================================================================== */

function normalizeCategory(category) {
  if (category === 'Hazardous/Sanitary Waste') {
    return 'Hazardous Waste';
  }
  return VALID_CATEGORIES.has(category) ? category : 'Dry Waste';
}

function parseBinRow(row) {
  let categories = [];
  try {
    const parsed = JSON.parse(row.accepted_categories);
    if (Array.isArray(parsed)) {
      categories = parsed;
    }
  } catch {
    categories = [];
  }
  return {
    id: row.id,
    label: row.label,
    location: row.location,
    accepted_categories: categories,
  };
}

function getMatchingBins(category) {
  const target = normalizeCategory(category);
  const allBins = db
    .prepare('SELECT id, label, location, accepted_categories FROM bins ORDER BY id ASC')
    .all()
    .map(parseBinRow);

  return allBins.filter((bin) =>
    bin.accepted_categories.some((cat) => normalizeCategory(cat) === target)
  );
}

function singularizeToken(word) {
  if (word.endsWith('ies') && word.length > 4) {
    return `${word.slice(0, -3)}y`;
  }
  if (word.endsWith('es') && word.length > 4) {
    return word.slice(0, -2);
  }
  if (word.endsWith('s') && word.length > 3) {
    return word.slice(0, -1);
  }
  return word;
}

function normalizeSearchPhrase(text) {
  return String(text || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .split(' ')
    .map(singularizeToken)
    .join(' ');
}

function findOfficialItemMatch(query) {
  const rawLower = query.trim().toLowerCase();
  const normalizedQuery = normalizeSearchPhrase(query);
  const items = db
    .prepare('SELECT id, name, category, instructions, source FROM waste_items ORDER BY id ASC')
    .all();

  // Localized alias support so "banana peel" or its regional equivalents resolve reliably
  const bananaAliases = ['banana peel', 'केला', 'केले का छिलका', 'வாழைப்பழ', 'কলার খোসা'];
  if (bananaAliases.some((alias) => rawLower.includes(alias))) {
    const banana = items.find((item) => item.name.toLowerCase() === 'banana peel');
    if (banana) return banana;
  }

  // Exact or singular/plural normalized match
  const exact = items.find((item) => {
    const itemLower = item.name.trim().toLowerCase();
    return itemLower === rawLower || normalizeSearchPhrase(itemLower) === normalizedQuery;
  });
  if (exact) return exact;

  // Multi-word close token match (only when query tokens strongly match an official item)
  const stopWords = new Set(['the', 'a', 'an', 'of', 'with', 'used', 'old']);
  const queryTokens = normalizedQuery
    .split(' ')
    .filter((tok) => tok.length >= 2 && !stopWords.has(tok));

  if (queryTokens.length >= 2) {
    for (const item of items) {
      const itemNorm = normalizeSearchPhrase(item.name);
      const allMatched = queryTokens.every((tok) => itemNorm.includes(tok));
      if (allMatched) {
        return item;
      }
    }
  }

  return null;
}

/* ==========================================================================
   LOCALIZED OFFLINE FALLBACK HEURISTIC (STEP 3)
   ========================================================================== */

const FALLBACK_COPY = {
  en: {
    pizza_inst:
      'Tear off clean, grease-free cardboard lid flaps for the Blue Dry-Waste bin, and place oil-soaked cardboard into the Green Wet-Waste / Compost bin.',
    pizza_reason:
      'Labelled offline estimate awaiting volunteer verification: clean cardboard belongs in Dry Waste, whereas oil-soaked cardboard contaminates paper recycling.',
    coffee_inst:
      'Empty leftover liquid in a sink. Place clean dry paper sleeves in Dry Waste; check with housekeeping if the cup has an inner plastic lining.',
    coffee_reason:
      'Labelled offline estimate awaiting volunteer verification: inner polyethylene moisture coatings vary by campus vendor and affect recyclability.',
    ewaste_inst:
      'Keep electronic items dry and deposit them into the Purple E-Waste drop-off box at the Central Library or Academic Block I.',
    ewaste_reason:
      'Labelled offline estimate awaiting volunteer verification: batteries, cables, and bulbs require specialized e-waste handling.',
    hazard_inst:
      'Seal securely inside a paper pouch or bio-safe wrap and place strictly into the covered Red Hazardous Waste bin.',
    hazard_reason:
      'Labelled offline estimate awaiting volunteer verification: medical, sanitary, or chemical items pose contamination and safety risks.',
    wet_inst:
      'Remove plastic wrappers or bags and place compostable food or plant matter directly into the Green Wet-Waste / Compost bin.',
    wet_reason:
      'Labelled offline estimate awaiting volunteer verification: non-compostable packaging or heavy dairy/oil residues may change disposal rules.',
    dry_inst:
      'If clean, dry, and free of food or liquid residue, place into the Blue Dry-Waste recycling bin; otherwise confirm with campus housekeeping.',
    dry_reason:
      'Labelled offline estimate awaiting volunteer verification: mixed materials, moisture, or food residue can change which campus bin applies.',
  },
  hi: {
    pizza_inst:
      'साफ और बिना तेल वाले गत्ते के ढक्कन को नीले सूखे-कचरे के बिन में डालें, और तेल लगे निचले हिस्से को हरे गीले-कचरे बिन में डालें।',
    pizza_reason:
      'स्वयंसेवक सत्यापन की प्रतीक्षा वाला ऑफलाइन अनुमान: साफ गत्ता सूखे कचरे में जाता है जबकि तेल लगा गत्ता रीसाइक्लिंग खराब करता है।',
    coffee_inst:
      'बचा हुआ तरल सिंक में खाली करें। साफ सूखा कागज़ सूखे बिन में डालें; यदि कप में प्लास्टिक परत है तो हाउसकीपिंग से पुष्टि करें।',
    coffee_reason:
      'स्वयंसेवक सत्यापन की प्रतीक्षा वाला ऑफलाइन अनुमान: कप के भीतर प्लास्टिक या मोम की परत के कारण निपटान नियम बदल सकते हैं।',
    ewaste_inst:
      'इलेक्ट्रॉनिक सामान सूखा रखें और सेंट्रल लाइब्रेरी या एकेडमिक ब्लॉक I के बैंगनी ई-कचरा बॉक्स में डालें।',
    ewaste_reason:
      'स्वयंसेवक सत्यापन की प्रतीक्षा वाला ऑफलाइन अनुमान: बैटरी और इलेक्ट्रॉनिक उपकरणों के लिए विशेष ई-कचरा निपटान आवश्यक है।',
    hazard_inst:
      'कागज के लिफाफे या सुरक्षित पैकेट में बंद करके केवल ढके हुए लाल खतरनाक कचरा बिन में डालें।',
    hazard_reason:
      'स्वयंसेवक सत्यापन की प्रतीक्षा वाला ऑफलाइन अनुमान: चिकित्सा, सैनिटरी या रासायनिक सामग्री से संक्रमण और सुरक्षा जोखिम होता है।',
    wet_inst:
      'प्लास्टिक पैकिंग हटाकर जैविक खाद्य या पौधे का कचरा सीधे हरे गीले-कचरे / कम्पोस्ट बिन में डालें।',
    wet_reason:
      'स्वयंसेवक सत्यापन की प्रतीक्षा वाला ऑफलाइन अनुमान: पैकेजिंग या अत्यधिक तेल की उपस्थिति से श्रेणी बदल सकती है।',
    dry_inst:
      'यदि आइटम साफ, सूखा और भोजन-अवशेष से मुक्त है, तो नीले सूखे-कचरे बिन में डालें; अन्यथा हाउसकीपिंग से जांच करें।',
    dry_reason:
      'स्वयंसेवक सत्यापन की प्रतीक्षा वाला ऑफलाइन अनुमान: मिश्रित सामग्री, नमी या भोजन के दाग बिन चयन को बदल सकते हैं।',
  },
  ta: {
    pizza_inst:
      'எண்ணெய் இல்லாத சுத்தமான அட்டை மூடியை நீல உலர் கழிவு தொட்டியிலும், எண்ணெய் படிந்த அடிப்பகுதியை பச்சை ஈரக்கழிவு தொட்டியிலும் போடவும்.',
    pizza_reason:
      'தன்னார்வலர் சரிபார்ப்பிற்காக காத்திருக்கும் ஆஃப்லைன் மதிப்பீடு: சுத்தமான அட்டை உலர் கழிவாகும், எண்ணெய் படிந்த அட்டை மறுசுழற்சியை பாதிக்கும்.',
    coffee_inst:
      'மீதமுள்ள திரவத்தை சிங்கில் ஊற்றவும். உலர் காகிதத்தை நீல தொட்டியில் போடவும்; உள்ளே பிளாஸ்டிக் பூச்சு இருந்தால் உறுதிப்படுத்தவும்.',
    coffee_reason:
      'தன்னார்வலர் சரிபார்ப்பிற்காக காத்திருக்கும் ஆஃப்லைன் மதிப்பீடு: கோப்பையின் உள் பிளாஸ்டிக் அடுக்கு மறுசுழற்சியை மாற்றக்கூடும்.',
    ewaste_inst:
      'மின்னணு பொருட்களை உலர்ந்த நிலையில் மைய நூலகம் அல்லது கல்வி தொகுதி I ஊதா மின்-கழிவு பெட்டியில் போடவும்.',
    ewaste_reason:
      'தன்னார்வலர் சரிபார்ப்பிற்காக காத்திருக்கும் ஆஃப்லைன் மதிப்பீடு: பேட்டரிகள் மற்றும் கேபிள்களுக்கு சிறப்பு மின்-கழிவு கையாளுதல் தேவை.',
    hazard_inst:
      'காகித உறையில் பாதுகாப்பாக மடித்து மூடிய சிவப்பு அபாயகர கழிவு தொட்டியில் மட்டும் போடவும்.',
    hazard_reason:
      'தன்னார்வலர் சரிபார்ப்பிற்காக காத்திருக்கும் ஆஃப்லைன் மதிப்பீடு: மருத்துவ மற்றும் ரசாயன பொருட்கள் பாதுகாப்பு அபாயத்தை ஏற்படுத்தும்.',
    wet_inst:
      'பிளாஸ்டிக் உறைகளை அகற்றி உணவு அல்லது தாவர கழிவுகளை நேரடியாக பச்சை ஈரக்கழிவு தொட்டியில் போடவும்.',
    wet_reason:
      'தன்னார்வலர் சரிபார்ப்பிற்காக காத்திருக்கும் ஆஃப்லைன் மதிப்பீடு: பிளாஸ்டிக் கலப்பு அல்லது அதிக எண்ணெய் கழிவு விதியை மாற்றலாம்.',
    dry_inst:
      'பொருள் சுத்தமாகவும் உலர்ந்ததாகவும் இருந்தால் நீல உலர் கழிவு தொட்டியில் போடவும்; இல்லையெனில் தூய்மை குழுவிடம் சரிபார்க்கவும்.',
    dry_reason:
      'தன்னார்வலர் சரிபார்ப்பிற்காக காத்திருக்கும் ஆஃப்லைன் மதிப்பீடு: கலப்பு பொருட்கள் அல்லது ஈரம் சரியான தொட்டியை மாற்றக்கூடும்.',
  },
  bn: {
    pizza_inst:
      'পরিষ্কার ও তেলমুক্ত কার্ডবোর্ডের ঢাকনা নীল শুকনো বর্জ্যের বিনে ফেলুন এবং তেলমাখা নিচের অংশ সবুজ ভেজা বর্জ্য বিনে ফেলুন।',
    pizza_reason:
      'স্বেচ্ছাসেবকের যাচাইয়ের অপেক্ষায় থাকা অফলাইন অনুমান: পরিষ্কার কার্ডবোর্ড শুকনো বর্জ্য, কিন্তু তেলমাখা অংশ রিসাইক্লিং নষ্ট করে।',
    coffee_inst:
      'অবশিষ্ট তরল সিঙ্কে ফেলুন। পরিষ্কার শুকনো অংশ নীল বিনে দিন; প্লাস্টিক আস্তরণ থাকলে হাউসকিপিংয়ের সাথে নিশ্চিত করুন।',
    coffee_reason:
      'স্বেচ্ছাসেবকের যাচাইয়ের অপেক্ষায় থাকা অফলাইন অনুমান: কাপের ভেতরের প্লাস্টিক স্তর রিসাইক্লিং নিয়ম বদলাতে পারে।',
    ewaste_inst:
      'ইলেকট্রনিক সামগ্রী শুকনো রেখে কেন্দ্রীয় গ্রন্থাগার বা একাডেমিক ব্লক I-এর বেগুনি ই-বর্জ্য বাক্সে জমা দিন।',
    ewaste_reason:
      'স্বেচ্ছাসেবকের যাচাইয়ের অপেক্ষায় থাকা অফলাইন অনুমান: ব্যাটারি ও ইলেকট্রনিক্সের জন্য আলাদা ই-বর্জ্য ব্যবস্থাপনা প্রয়োজন।',
    hazard_inst:
      'কাগজের প্যাকেটে নিরাপদে মুড়ে শুধুমাত্র ঢাকনাযুক্ত লাল বিপজ্জনক বর্জ্য বিনে ফেলুন।',
    hazard_reason:
      'স্বেচ্ছাসেবকের যাচাইয়ের অপেক্ষায় থাকা অফলাইন অনুমান: চিকিৎসা, স্যানিটারি বা রাসায়নিক বর্জ্যে স্বাস্থ্যঝুঁকি থাকে।',
    wet_inst:
      'প্লাস্টিক মোড়ক সরিয়ে পচনশীল খাবার বা উদ্ভিজ্জ বর্জ্য সরাসরি সবুজ ভেজা বর্জ্য / কম্পোস্ট বিনে ফেলুন।',
    wet_reason:
      'স্বেচ্ছাসেবকের যাচাইয়ের অপেক্ষায় থাকা অফলাইন অনুমান: প্লাস্টিক মিশ্রণ বা অতিরিক্ত তেল থাকলে বিনের নিয়ম বদলাতে পারে।',
    dry_inst:
      'আইটেমটি পরিষ্কার, শুকনো ও খাবারের অবশিষ্টাংশ মুক্ত হলে নীল শুকনো বর্জ্য বিনে ফেলুন; নতুবা হাউসকিপিংয়ের সাথে যাচাই করুন।',
    dry_reason:
      'স্বেচ্ছাসেবকের যাচাইয়ের অপেক্ষায় থাকা অফলাইন অনুমান: মিশ্র উপাদান, আর্দ্রতা বা খাবারের দাগ সঠিক বিন পরিবর্তন করতে পারে।',
  },
};

function buildKeywordFallback(query, lang) {
  const copy = FALLBACK_COPY[lang] || FALLBACK_COPY.en;
  const lower = query.toLowerCase();

  let category = 'Dry Waste';
  let instructions = copy.dry_inst;
  let uncertainty_reason = copy.dry_reason;

  if (lower.includes('pizza')) {
    category = 'Wet Waste';
    instructions = copy.pizza_inst;
    uncertainty_reason = copy.pizza_reason;
  } else if (lower.includes('coffee') || lower.includes('tea cup') || lower.includes('paper cup')) {
    category = 'Dry Waste';
    instructions = copy.coffee_inst;
    uncertainty_reason = copy.coffee_reason;
  } else if (
    lower.includes('battery') ||
    lower.includes('cable') ||
    lower.includes('charger') ||
    lower.includes('earphone') ||
    lower.includes('bulb') ||
    lower.includes('led') ||
    lower.includes('laptop') ||
    lower.includes('phone') ||
    lower.includes('electronic')
  ) {
    category = 'E-Waste';
    instructions = copy.ewaste_inst;
    uncertainty_reason = copy.ewaste_reason;
  } else if (
    lower.includes('medicine') ||
    lower.includes('syringe') ||
    lower.includes('bandage') ||
    lower.includes('sanitary') ||
    lower.includes('diaper') ||
    lower.includes('mask') ||
    lower.includes('chemical') ||
    lower.includes('glass') ||
    lower.includes('razor')
  ) {
    category = 'Hazardous Waste';
    instructions = copy.hazard_inst;
    uncertainty_reason = copy.hazard_reason;
  } else if (
    lower.includes('food') ||
    lower.includes('fruit') ||
    lower.includes('peel') ||
    lower.includes('rice') ||
    lower.includes('vegetable') ||
    lower.includes('tea leaves') ||
    lower.includes('coffee ground') ||
    lower.includes('leaf') ||
    lower.includes('leaves')
  ) {
    category = 'Wet Waste';
    instructions = copy.wet_inst;
    uncertainty_reason = copy.wet_reason;
  }

  return {
    category,
    confidence: 'Low',
    instructions,
    uncertainty_reason,
    source: 'ai_fallback',
  };
}

/* ==========================================================================
   GEMINI AI CLASSIFICATION (STEP 2)
   ========================================================================== */

async function classifyWithGemini(query, lang) {
  if (!geminiClient) {
    return null;
  }

  const languageName = SUPPORTED_LANGS[lang] || 'English';

  const response = await geminiClient.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Classify this campus waste item for GLA University: "${query}"`,
    config: {
      systemInstruction: [
        'You are a campus sustainability waste-segregation assistant at GLA University.',
        'Classify the given waste item into strictly one canonical English category: "Wet Waste", "Dry Waste", "E-Waste", or "Hazardous Waste".',
        'Assess confidence strictly as "High", "Medium", or "Low". If food/grease contamination, composite layers (like plastic-lined cups), or missing campus rules create ambiguity, prefer "Medium" or "Low".',
        `Write both "instructions" and "uncertainty_reason" in ${languageName}.`,
        'Keep instructions practical and concise (1-2 sentences) referencing campus Green Wet-Waste, Blue Dry-Waste, Purple E-Waste, or Red Hazardous bins.',
        'In uncertainty_reason, explain clearly why disposal certainty is limited (e.g., food/oil residue, multi-material layers, or awaiting official campus housekeeping verification).',
      ].join(' '),
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          category: {
            type: Type.STRING,
            enum: ['Wet Waste', 'Dry Waste', 'E-Waste', 'Hazardous Waste'],
            description: 'Canonical English waste category.',
          },
          confidence: {
            type: Type.STRING,
            enum: ['High', 'Medium', 'Low'],
            description: 'Certainty level of the classification.',
          },
          instructions: {
            type: Type.STRING,
            description: `Campus disposal guidance written in ${languageName}.`,
          },
          uncertainty_reason: {
            type: Type.STRING,
            description: `Explanation of disposal uncertainty written in ${languageName}.`,
          },
        },
        required: ['category', 'confidence', 'instructions', 'uncertainty_reason'],
      },
    },
  });

  const rawText = (response.text || '').trim();
  if (!rawText) {
    throw new Error('Empty Gemini response');
  }

  const parsed = JSON.parse(rawText);
  if (
    !parsed ||
    !VALID_CATEGORIES.has(parsed.category) ||
    !VALID_CONFIDENCE.has(parsed.confidence) ||
    typeof parsed.instructions !== 'string' ||
    !parsed.instructions.trim() ||
    typeof parsed.uncertainty_reason !== 'string' ||
    !parsed.uncertainty_reason.trim()
  ) {
    throw new Error('Invalid structured JSON from Gemini');
  }

  return {
    category: parsed.category,
    confidence: parsed.confidence,
    instructions: parsed.instructions.trim(),
    uncertainty_reason: parsed.uncertainty_reason.trim(),
    source: 'ai_assisted',
  };
}

/* ==========================================================================
   API ROUTES
   ========================================================================== */

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    database: 'sqlite',
    gemini_enabled: Boolean(geminiClient),
  });
});

app.post('/api/auth/register', (req, res) => {
  const campus_id = String(req.body?.campus_id || '').trim();
  const name = String(req.body?.name || '').trim();
  const password = String(req.body?.password || '');
  const role = req.body?.role === 'volunteer' ? 'volunteer' : 'resident';

  if (campus_id.length < 3 || campus_id.length > 30) {
    return res
      .status(400)
      .json({ error: 'Campus ID must be between 3 and 30 characters.' });
  }
  if (name.length < 2 || name.length > 60) {
    return res
      .status(400)
      .json({ error: 'Full name must be between 2 and 60 characters.' });
  }
  if (password.length < 6) {
    return res
      .status(400)
      .json({ error: 'Password must be at least 6 characters long.' });
  }
  if (req.body?.role !== undefined && req.body.role !== 'resident' && req.body.role !== 'volunteer') {
    return res.status(400).json({ error: 'Role must be resident or volunteer.' });
  }

  const existing = db
    .prepare('SELECT id FROM users WHERE LOWER(campus_id) = LOWER(?)')
    .get(campus_id);
  if (existing) {
    return res
      .status(409)
      .json({ error: 'An account with this Campus ID already exists.' });
  }

  const passwordHash = hashPassword(password);
  const result = db
    .prepare(
      'INSERT INTO users (campus_id, name, password_hash, role) VALUES (?, ?, ?, ?)'
    )
    .run(campus_id, name, passwordHash, role);

  const user = {
    id: Number(result.lastInsertRowid),
    campus_id,
    name,
    role,
  };
  const token = signToken(user);

  return res.status(201).json({ token, user });
});

app.post('/api/auth/login', (req, res) => {
  const campus_id = String(req.body?.campus_id || '').trim();
  const password = String(req.body?.password || '');

  if (!campus_id || !password) {
    return res.status(400).json({ error: 'Campus ID and password are required.' });
  }

  const row = db
    .prepare(
      'SELECT id, campus_id, name, password_hash, role FROM users WHERE LOWER(campus_id) = LOWER(?)'
    )
    .get(campus_id);

  if (!row || !verifyPassword(password, row.password_hash)) {
    return res.status(401).json({ error: 'Invalid Campus ID or password.' });
  }

  const user = {
    id: row.id,
    campus_id: row.campus_id,
    name: row.name,
    role: row.role,
  };
  const token = signToken(user);

  return res.json({ token, user });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  return res.json({ user: req.user });
});

app.get('/api/items', (_req, res) => {
  const items = db
    .prepare('SELECT id, name, category, instructions, source FROM waste_items ORDER BY id ASC')
    .all();
  return res.json(items);
});

app.get('/api/bins', (_req, res) => {
  const bins = db
    .prepare('SELECT id, label, location, accepted_categories FROM bins ORDER BY id ASC')
    .all()
    .map(parseBinRow);
  return res.json(bins);
});

app.get('/api/suggestions', (_req, res) => {
  const suggestions = db
    .prepare('SELECT id, user_id, item_name, notes, status FROM suggestions ORDER BY id DESC')
    .all();
  return res.json(suggestions);
});

app.post('/api/suggestions', requireAuth, (req, res) => {
  const item_name = String(req.body?.item_name || '').trim();
  const notes = String(req.body?.notes || '').trim();

  if (item_name.length < 2 || item_name.length > 100) {
    return res
      .status(400)
      .json({ error: 'Item name must be between 2 and 100 characters.' });
  }
  if (notes.length < 3 || notes.length > 300) {
    return res
      .status(400)
      .json({ error: 'Notes must be between 3 and 300 characters.' });
  }

  const user_id = req.user.campus_id;
  const insertRes = db
    .prepare(
      'INSERT INTO suggestions (user_id, item_name, notes, status) VALUES (?, ?, ?, ?)'
    )
    .run(user_id, item_name, notes, 'pending');

  return res.status(201).json({
    id: Number(insertRes.lastInsertRowid),
    user_id,
    item_name,
    notes,
    status: 'pending',
  });
});

app.post('/api/suggestions/:id/approve', requireAuth, requireVolunteer, (req, res) => {
  const suggestionId = Number(req.params.id);
  if (!Number.isInteger(suggestionId) || suggestionId <= 0) {
    return res.status(400).json({ error: 'Invalid suggestion ID.' });
  }

  const category = normalizeCategory(String(req.body?.category || '').trim());
  const rawCategory = String(req.body?.category || '').trim();
  const instructions = String(req.body?.instructions || '').trim();

  if (!VALID_CATEGORIES.has(rawCategory) && rawCategory !== 'Hazardous/Sanitary Waste') {
    return res.status(400).json({
      error: 'Category must be Wet Waste, Dry Waste, E-Waste, or Hazardous Waste.',
    });
  }
  if (instructions.length < 5 || instructions.length > 500) {
    return res
      .status(400)
      .json({ error: 'Disposal instructions must be at least 5 characters.' });
  }

  const approveTx = db.transaction(() => {
    const suggestion = db
      .prepare('SELECT id, user_id, item_name, notes, status FROM suggestions WHERE id = ?')
      .get(suggestionId);

    if (!suggestion) {
      return null;
    }

    db.prepare('UPDATE suggestions SET status = ? WHERE id = ?').run(
      'approved',
      suggestionId
    );

    const existingItem = db
      .prepare(
        'SELECT id, name FROM waste_items WHERE LOWER(name) = LOWER(?)'
      )
      .get(suggestion.item_name);

    let officialItem;
    if (existingItem) {
      db.prepare(
        'UPDATE waste_items SET category = ?, instructions = ?, source = ? WHERE id = ?'
      ).run(category, instructions, 'campus_verified', existingItem.id);
      officialItem = db
        .prepare('SELECT id, name, category, instructions, source FROM waste_items WHERE id = ?')
        .get(existingItem.id);
    } else {
      const insertItem = db
        .prepare(
          'INSERT INTO waste_items (name, category, instructions, source) VALUES (?, ?, ?, ?)'
        )
        .run(suggestion.item_name, category, instructions, 'campus_verified');
      officialItem = db
        .prepare('SELECT id, name, category, instructions, source FROM waste_items WHERE id = ?')
        .get(Number(insertItem.lastInsertRowid));
    }

    const updatedSuggestion = db
      .prepare('SELECT id, user_id, item_name, notes, status FROM suggestions WHERE id = ?')
      .get(suggestionId);

    return { suggestion: updatedSuggestion, item: officialItem };
  });

  const outcome = approveTx();
  if (!outcome) {
    return res.status(404).json({ error: 'Suggestion not found.' });
  }

  return res.json(outcome);
});

app.get('/api/search', async (req, res) => {
  const query = String(req.query.q || '').trim();
  const rawLang = String(req.query.lang || 'en').trim().toLowerCase();
  const lang = SUPPORTED_LANGS[rawLang] ? rawLang : 'en';

  if (!query) {
    return res.status(400).json({ error: 'Search query "q" cannot be empty.' });
  }
  if (query.length > 120) {
    return res
      .status(400)
      .json({ error: 'Search query "q" must be 120 characters or fewer.' });
  }

  // Step 1: Official SQLite database match
  const dbMatch = findOfficialItemMatch(query);
  if (dbMatch) {
    const matchingBins = getMatchingBins(dbMatch.category);
    return res.json({
      found_in_db: true,
      item: {
        id: dbMatch.id,
        name: dbMatch.name,
        category: dbMatch.category,
        instructions: dbMatch.instructions,
        source: 'campus_verified',
        confidence: 'High',
        uncertainty_reason: null,
      },
      matching_bins: matchingBins,
    });
  }

  // Step 2: Gemini AI classification for unlisted/ambiguous items
  let aiResult = null;
  if (geminiClient) {
    try {
      aiResult = await classifyWithGemini(query, lang);
    } catch (err) {
      console.warn('Gemini classification fallback triggered:', err.message);
    }
  }

  // Step 3: Labelled offline fallback if Gemini key missing or API fails
  if (!aiResult) {
    aiResult = buildKeywordFallback(query, lang);
  }

  const matchingBins = getMatchingBins(aiResult.category);
  return res.json({
    found_in_db: false,
    item: {
      id: null,
      name: query,
      category: aiResult.category,
      instructions: aiResult.instructions,
      source: aiResult.source,
      confidence: aiResult.confidence,
      uncertainty_reason: aiResult.uncertainty_reason,
    },
    matching_bins: matchingBins,
  });
});

// Return clean JSON 404 for unknown /api/* routes
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Serve frontend SPA entry for non-API routes
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Express error handler (prevents HTML stack traces on malformed JSON bodies)
app.use((err, _req, res, _next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }
  console.error('Server error:', err);
  return res.status(500).json({ error: 'Internal server error.' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(
    `GLA Smart Waste Segregation Guide server listening on http://0.0.0.0:${PORT}`
  );
});
