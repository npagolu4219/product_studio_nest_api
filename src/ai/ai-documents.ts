/**
 * Documents the AI drafts for the Product Studio canvas. The app stores a document as plain text in a fixed shape
 * (product_studio_core: constants/artifact-content.ts, parsed by utils/artifact-doc.ts):
 *
 *   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *   🎯 PROBLEM STATEMENT
 *   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *   Body lines…
 *
 * The title and "Request:" lines above the sections are added by the app. This file tells the model that shape,
 * per document type (the same section headings as the app's templates), and repairs output that drifts from it.
 */

export const RULE = '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━';

/** Section headings per document type, as in the app's templates. */
export const OUTLINES: Record<string, { label: string; sections: string[] }> = {
  prd: { label: 'Product requirements document', sections: ['📋 EXECUTIVE SUMMARY', '🎯 PROBLEM STATEMENT', '👤 USER PERSONAS', '✅ FUNCTIONAL REQUIREMENTS', '🔒 NON-FUNCTIONAL REQUIREMENTS', '📈 SUCCESS METRICS'] },
  epic: { label: 'Epic breakdown', sections: ['🗂 EPIC BREAKDOWN'] },
  feature: { label: 'Feature', sections: ['⚡ FEATURE SUMMARY', '🧩 CAPABILITIES', '📏 SUCCESS METRICS'] },
  story: { label: 'User stories', sections: ['✨ USER STORIES', '📐 ESTIMATES'] },
  'acceptance-criteria': { label: 'Acceptance criteria', sections: ['☑ ACCEPTANCE CRITERIA', '🧪 TEST NOTES'] },
  roadmap: { label: 'Roadmap', sections: ['🗺 PRODUCT ROADMAP'] },
  'market-research': { label: 'Market research', sections: ['📊 MARKET OVERVIEW', '📐 TAM / SAM / SOM', '🏆 TOP COMPETITORS', '🔑 KEY TRENDS', '⚡ OPPORTUNITY SCORE'] },
  'competitive-analysis': { label: 'Competitive analysis', sections: ['⚔ COMPETITOR MATRIX', '🔍 SWOT ANALYSIS', '💡 STRATEGIC RECOMMENDATION'] },
  goal: { label: 'Goals and OKRs', sections: ['🎯 OBJECTIVE', '📈 KEY RESULTS', '🧭 STRATEGIC BETS'] },
  scope: { label: 'Scope definition', sections: ['📋 EXTRACTED REQUIREMENTS', '⚠ IDENTIFIED RISKS'] },
  brainstorm: { label: 'Brainstorm', sections: ['💡 IDEAS', '🗳 QUICK VOTE'] },
  ideation: { label: 'Ideation', sections: ['🚀 CONCEPTS', '⚖ EVALUATION', '➡ NEXT STEP'] }
};

/** How body lines are written so the canvas renders them as lists, tagged items, key/value rows and sub-headings. */
const FORMAT = `OUTPUT FORMAT: document. Write ONLY the sections below, each exactly like this, with nothing before or after:
${RULE}
<emoji> <HEADING IN CAPITALS>
${RULE}
<body lines>

Body line conventions (indent list lines with two spaces):
- Paragraph: a plain sentence on its own line.
- Bullet: "  • text".
- Tagged item: "  FR-01  [MUST] text" (IDs like FR-01, NFR-01, US-01, KR1, Story 1.1; priority [MUST], [SHOULD] or [COULD] optional).
- Key and value: "  Primary   → Senior product manager".
- Risk: "  🔴 HIGH text", "  🟡 MED text" or "  🟢 LOW text".
- Sub-heading: a short line with no indent and no final full stop, followed by indented lines (e.g. "EPIC-01 · Checkout  [13 pts]").
No markdown headings (#), no tables, no code fences, no bold markers. Be specific to the project; do not invent numbers you cannot justify, and mark assumptions as "Assumption:".`;

/** The system prompt for a draft or a revision. `projectFacts` is the chat system prompt's project block. */
export function draftSystemPrompt(type: string, projectFacts: string, revising: boolean): string {
  const o = OUTLINES[type] ?? { label: 'Document', sections: ['📄 DRAFT'] };
  return [
    `You are Product Studio AI. You write a ${o.label.toLowerCase()} for a product team.`,
    revising
      ? 'You are revising the current version below. Apply the requested change, keep everything else, and return the whole document.'
      : 'Write a complete first draft from the request.',
    FORMAT,
    `Sections, in this order: ${o.sections.join(' | ')}.`,
    projectFacts ? `\n${projectFacts}` : ''
  ].join('\n');
}

/** The user turn: the request, plus the current document when revising. */
export function draftUserPrompt(request: string, current?: string): string {
  return current ? `Change requested: ${request}\n\nCurrent version:\n${current}` : `Request: ${request}`;
}

/**
 * Turns the model's text into canvas sections. Accepts the exact format; repairs common drift (code fences,
 * markdown "#" or "**bold**" headings, missing rules, the title/Request lines repeated); wraps anything else in a
 * single section so nothing is lost. Returns null when there is no usable text.
 */
export function normalizeDocument(raw: string, type: string): string | null {
  let text = raw.replace(/\r\n/g, '\n').replace(/^```[a-z]*\n?|```$/gim, '').trim();
  if (!text) return null;
  const known = (OUTLINES[type]?.sections ?? []).map((h) => h.replace(/^\S+\s+/, ''));

  // Drop a leading title / "Request:" pair the app adds itself.
  text = text.replace(/^(?![━─=])[^\n]*\nRequest:[^\n]*\n+/, '');

  const lines = text.split('\n');
  const out: string[] = [];
  let sections = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const t = line.trim();
    if (/^[━─=]{6,}$/.test(t)) {
      // Already formatted: copy the rule / heading / rule triple as the canonical rule.
      out.push(RULE);
      continue;
    }
    const heading = asHeading(t, known);
    const ruled = /^[━─=]{6,}$/.test(lines[i - 1]?.trim() ?? '') && /^[━─=]{6,}$/.test(lines[i + 1]?.trim() ?? '');
    if (heading && !ruled) {
      if (out.length && out[out.length - 1] !== '') out.push('');
      out.push(RULE, heading, RULE);
      sections++;
      continue;
    }
    if (ruled) sections++;
    out.push(line.replace(/\*\*(.+?)\*\*/g, '$1').replace(/^(\s*)[-*]\s+/, '$1  • '));
  }
  let body = out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  if (!sections) body = `${RULE}\n📄 ${(OUTLINES[type]?.label ?? 'Draft').toUpperCase()}\n${RULE}\n${body}`;
  return body;
}

/** A markdown or bold heading line → "EMOJI HEADING", using the outline's emoji when the words match. */
function asHeading(t: string, known: string[]): string | null {
  const m = /^(?:#{1,4}\s+(.+)|\*\*(.+?)\*\*:?)$/.exec(t);
  if (!m) return null;
  const words = (m[1] ?? m[2]).replace(/[*#:]+/g, '').trim();
  if (!words || words.length > 60) return null;
  const upper = words.toUpperCase();
  const match = known.find((k) => upper.includes(k) || k.includes(upper.replace(/^\S+\s+/, '')));
  if (match) return `${emojiFor(match)} ${match}`;
  return /^\p{Extended_Pictographic}/u.test(words) ? upper : `📌 ${upper}`;
}

function emojiFor(heading: string): string {
  for (const o of Object.values(OUTLINES)) {
    const full = o.sections.find((s) => s.endsWith(heading));
    if (full) return full.split(' ')[0];
  }
  return '📌';
}

/** Prompt rewrite, for the prompt bar's Refine button. */
export function refineSystemPrompt(target: string, projectFacts: string): string {
  return [
    'You are Product Studio AI. REWRITE the user\'s prompt so it gets a better result. Keep their intent and facts; add what is missing',
    `(audience, outcome, constraints, what the answer should cover) for ${target}. Reply with the rewritten prompt only: one paragraph,`,
    'no preamble, no quotes, under 120 words.',
    projectFacts ? `\n${projectFacts}` : ''
  ].join('\n');
}
