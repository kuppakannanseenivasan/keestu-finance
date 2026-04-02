const fieldRules = [
  {
    key: 'monthlySalary',
    patterns: ['salary', 'income', 'in hand', 'take home', 'monthly income']
  },
  {
    key: 'monthlySpend',
    patterns: ['spend', 'expenses', 'monthly expense', 'monthly spend', 'cost']
  },
  {
    key: 'monthlySavings',
    patterns: ['saving', 'savings', 'invest monthly', 'monthly saving', 'sip']
  },
  {
    key: 'insurancePremium',
    patterns: ['insurance premium', 'premium', 'monthly insurance']
  },
  {
    key: 'termInsuranceCover',
    patterns: ['term insurance', 'insurance cover', 'life cover', 'cover amount']
  },
  {
    key: 'existingLiabilityEmi',
    patterns: ['emi', 'liability emi', 'loan emi', 'existing emi']
  },
  {
    key: 'outstandingLoan',
    patterns: ['loan outstanding', 'outstanding loan', 'loan balance', 'loan']
  },
  {
    key: 'liquidAssets',
    patterns: ['cash', 'bank balance', 'liquid', 'emergency fund', 'savings account']
  },
  {
    key: 'investments',
    patterns: ['investment', 'investments', 'mutual fund', 'stocks', 'stock market', 'portfolio', 'equity']
  },
  {
    key: 'otherAssets',
    patterns: ['other asset', 'gold', 'property value', 'other assets', 'jewellery']
  }
];

function parseAmount(raw) {
  if (!raw) {
    return null;
  }

  const text = String(raw).toLowerCase().replace(/,/g, '').trim();
  const match = text.match(/(\d+(?:\.\d+)?)/);
  if (!match) {
    return null;
  }

  let value = Number(match[1]);
  if (!Number.isFinite(value)) {
    return null;
  }

  if (/\bcr|crore\b/.test(text)) {
    value *= 10000000;
  } else if (/\blakh|lac|l\b/.test(text)) {
    value *= 100000;
  } else if (/\bk\b/.test(text)) {
    value *= 1000;
  }

  return Math.round(Math.max(0, value));
}

function extractAmountNearKeyword(text, keyword) {
  const safe = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // keyword ... amount
  const afterRe = new RegExp(`${safe}[^\\d]{0,24}(\\d+(?:\\.\\d+)?\\s*(?:cr|crore|lakh|lac|k)?)`, 'i');
  const after = text.match(afterRe);
  if (after?.[1]) {
    return parseAmount(after[1]);
  }

  // amount ... keyword
  const beforeRe = new RegExp(`(\\d+(?:\\.\\d+)?\\s*(?:cr|crore|lakh|lac|k)?)[^\\n]{0,24}${safe}`, 'i');
  const before = text.match(beforeRe);
  if (before?.[1]) {
    return parseAmount(before[1]);
  }

  return null;
}

export function parseProfileFromText(inputText = '') {
  const normalized = String(inputText || '')
    .toLowerCase()
    .replace(/rs\.?|inr|₹/g, ' ')
    .replace(/,/g, '')
    .replace(/\t/g, ' ')
    .trim();

  if (!normalized) {
    return { values: {}, missingFields: fieldRules.map((r) => r.key) };
  }

  const segments = normalized
    .split(/[\n;]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const values = {};
  const additiveKeys = new Set(['liquidAssets', 'investments', 'otherAssets']);

  for (const rule of fieldRules) {
    let total = 0;
    let found = false;

    for (const segment of segments) {
      for (const keyword of rule.patterns) {
        if (!segment.includes(keyword)) {
          continue;
        }
        const parsed = extractAmountNearKeyword(segment, keyword);
        if (parsed == null) {
          continue;
        }

        if (additiveKeys.has(rule.key)) {
          total += parsed;
          found = true;
        } else if (!found) {
          values[rule.key] = parsed;
          found = true;
        }
      }
    }

    if (additiveKeys.has(rule.key) && found) {
      values[rule.key] = total;
    }
  }

  const missingFields = fieldRules.filter((r) => values[r.key] == null).map((r) => r.key);
  return { values, missingFields };
}
