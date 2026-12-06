/**
 * Port of PrdGenerationPersistenceService.isNotEmptyDocument (Java): the PRD list hides documents whose
 * full_json has no content yet (a generation that never finished).
 *
 * Java deserialises full_json into PrdDetails and checks whether any of these is non-null:
 *   title, concept_and_input, and the ten section fields.
 * Sections arrive in one of two shapes, and both count:
 *   - flat:     { "problemStatement": {...}, "solution": {...}, ... }
 *   - envelope: { "sections": { ... } }  — PrdDetails.setSections always fills personas, userStories,
 *               successMetrics and acceptanceCriteria with wrapper objects, so any non-null "sections"
 *               object makes the document non-empty.
 * Unparseable or non-object JSON counts as empty, as Java's catch block does.
 *
 * Not replicated: Jackson also rejects some type mismatches (e.g. a string where an object is expected),
 * which Java then treats as empty. Agent output doesn't produce those in practice.
 */
const CONTENT_KEYS = [
  'title',
  'concept_and_input',
  'problemStatement',
  'solution',
  'personas',
  'userStories',
  'functionalRequirements',
  'nonFunctionalRequirements',
  'scope',
  'successMetrics',
  'dependenciesAndRisks',
  'acceptanceCriteria'
] as const;

export function hasPrdContent(fullJson: string | null | undefined): boolean {
  if (!fullJson || !fullJson.trim() || fullJson.trim() === '{}') return false;
  let doc: unknown;
  try {
    doc = JSON.parse(fullJson);
  } catch {
    return false;
  }
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) return false;
  const d = doc as Record<string, unknown>;
  const sections = d['sections'];
  if (sections !== undefined && sections !== null) {
    if (typeof sections !== 'object' || Array.isArray(sections)) return false; // Jackson would fail to bind it
    return true;
  }
  return CONTENT_KEYS.some((k) => d[k] !== undefined && d[k] !== null);
}

/** JSON text from a TEXT column, parsed; falls back to the raw string like the Java history endpoint does. */
export function parseOrRaw(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
