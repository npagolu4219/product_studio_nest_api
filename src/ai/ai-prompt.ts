import type { ChatTurn } from './ai.types';

const PHASES: Record<string, string> = {
  discover: 'Discover', define: 'Define', design: 'Design', build: 'Build', validate: 'Validate', launch: 'Launch', evaluate: 'Evaluate'
};
const BRIEF_LABELS: Record<string, string> = {
  problem: 'Problem', audience: 'Users', outcome: 'Main outcome', metric: 'Success measure', scope: 'First release', timeline: 'Timeline', constraints: 'Constraints'
};

export interface PromptProject {
  name: string;
  description: string;
  status: string;
  team: string[];
  integrations: string[];
  brief: { questionId: string; answer: string }[];
  lifecycle: { phases: string[]; current: string; evaluation: { metrics: { name: string; baseline?: string; target: string }[]; criteria: string } } | null;
}

/**
 * The system prompt: who the assistant is, how to answer (in the format the chat renders: **bold**, "•" bullets,
 * short paragraphs), and the facts it may rely on. Project facts come from the database, not from the browser.
 */
export function systemPrompt(project: PromptProject | null, contextNames: string[], kind: 'chat' | 'aside'): string {
  const lines = [
    'You are Product Studio AI, an assistant for product managers. You help shape product ideas into clear problems, outcomes, scope and plans.',
    'Answer in plain, direct language. Keep replies short: a few sentences or up to 6 bullets. Use "•" for bullets and **bold** for key terms; no headings, tables or code blocks.',
    'Use the project facts below when they are relevant. Do not invent facts about the project, its users or its data; if something important is missing, say what you would need and ask one question.',
    'You cannot create documents yourself in this mode. If the user wants a document, tell them to pick its type (PRD, Epic, Roadmap…) in the prompt bar.'
  ];
  if (kind === 'aside') {
    lines.push('The user asked this in the middle of answering guided setup questions about the project. Answer briefly (2–4 sentences); the app will repeat its question afterwards.');
  }

  const facts = projectFacts(project, contextNames);
  if (facts) lines.push('', facts);
  return lines.join('\n');
}

/** What the AI may rely on: the project's facts from the database, and the titles of context attached in the app. */
export function projectFacts(project: PromptProject | null, contextNames: string[]): string {
  const lines: string[] = [];
  if (project) {
    lines.push(`Project: ${project.name} (status: ${project.status}).`);
    if (project.description) lines.push(`Description: ${project.description}`);
    const known = project.brief.filter((b) => b.answer);
    if (known.length) lines.push('Project brief (answers from the team):', ...known.map((b) => `• ${BRIEF_LABELS[b.questionId] ?? b.questionId}: ${b.answer}`));
    if (project.lifecycle) {
      const lc = project.lifecycle;
      const i = lc.phases.indexOf(lc.current) + 1;
      lines.push(`Lifecycle: ${PHASES[lc.current] ?? lc.current} phase (${i} of ${lc.phases.length}).`);
      if (lc.evaluation.metrics.length) {
        lines.push(`Success metrics: ${lc.evaluation.metrics.map((m) => `${m.name} ${m.baseline ? `${m.baseline} → ` : '→ '}${m.target}`).join('; ')}.`);
      }
      if (lc.evaluation.criteria) lines.push(`Success criteria: ${lc.evaluation.criteria}`);
    }
    if (project.team.length) lines.push(`People on the project: ${project.team.slice(0, 12).join(', ')}.`);
    if (project.integrations.length) lines.push(`Connected tools: ${project.integrations.join(', ')}.`);
  }
  if (contextNames.length) {
    lines.push('The user attached this context to the chat (titles only; you have not read their contents):', ...contextNames.slice(0, 20).map((c) => `• ${c}`));
  }
  return lines.join('\n');
}

/** System prompt, then recent history (trimmed to a character budget, newest kept), then the new message. */
export function buildMessages(system: string, history: ChatTurn[], prompt: string, budget = 24_000): ChatTurn[] {
  const kept: ChatTurn[] = [];
  let used = system.length + prompt.length;
  for (let i = history.length - 1; i >= 0; i--) {
    const h = history[i];
    if (used + h.content.length > budget) break;
    kept.unshift(h);
    used += h.content.length;
  }
  return [{ role: 'system', content: system }, ...kept, { role: 'user', content: prompt }];
}
