// Reads and checks ResearchFables content: content/types.yml, styles.yml, sources.yml, and every
// file in content/questions/. The build stops on any problem, listing them all.
//
// Checks, for every question:
//   - an id, used once; a type and style that exist
//   - a prompt, two to four choices with exactly one marked best: true, and research_shows
//   - at least one source, every source id known
//   - a review field, draft or reviewed; a reviewed question names who reviewed it and cites no
//     source marked verified: no
//   - in AI in Research, no percentages and no AI tool names (rates vary and go stale)
// And for every source: an id, kind, citation and url; a policy carries its checked date.
'use strict';
const { readFileSync, readdirSync } = require('node:fs');
const { join } = require('node:path');
const { parseYaml } = require('./yaml.js');

const ROOT = join(__dirname, '..');
const REVIEW = ['draft', 'reviewed'];
const KINDS = ['statement', 'guideline', 'consensus', 'policy', 'study', 'textbook', 'course'];
const VERIFIED = ['yes', 'partial', 'no'];
// Names of AI tools that must not appear in AI in Research questions (rule 4 of the spec).
const TOOL_NAMES = /\b(ChatGPT|GPT-?\d|Claude|Gemini|Bard|Copilot|Llama|Mistral|Perplexity|DeepSeek|Grok)\b/i;

function read(file) {
  return parseYaml(readFileSync(file, 'utf8'), file.replace(`${ROOT}/`, ''));
}

function loadContent(root = ROOT) {
  const dir = join(root, 'content');
  const errors = [];
  const types = read(join(dir, 'types.yml')) ?? [];
  const styles = read(join(dir, 'styles.yml')) ?? [];
  const sources = read(join(dir, 'sources.yml')) ?? [];
  const questions = readdirSync(join(dir, 'questions')).filter((f) => f.endsWith('.yml')).sort()
    .flatMap((f) => (read(join(dir, 'questions', f)) ?? []).map((q) => ({ ...q, file: `content/questions/${f}` })));

  const typeIds = new Set(types.map((t) => t.id));
  const styleIds = new Set(styles.map((s) => s.id));
  for (const t of types) if (!t.id || !t.name || !t.badge) errors.push(`types.yml: every type needs id, name and badge (${JSON.stringify(t)})`);
  for (const s of styles) if (!s.id || !s.name || !s.lead || !s.ask || !s.level) errors.push(`styles.yml: every style needs id, name, lead, ask and level (${s.id ?? '?'})`);

  const sourceById = new Map();
  for (const s of sources) {
    const where = `sources.yml ${s.id ?? '(no id)'}`;
    if (!s.id) { errors.push(`${where}: no id`); continue; }
    if (sourceById.has(s.id)) errors.push(`${where}: the id is used twice`);
    sourceById.set(s.id, s);
    if (!KINDS.includes(s.kind)) errors.push(`${where}: kind must be one of ${KINDS.join(', ')}`);
    if (!s.citation || !s.url) errors.push(`${where}: needs a citation and a url`);
    if (s.url && !/^https:\/\//.test(s.url)) errors.push(`${where}: the url must start with https://`);
    if (!VERIFIED.includes(s.verified)) errors.push(`${where}: verified must be yes, partial or no`);
    if (s.checked && !/^\d{4}-\d{2}-\d{2}$/.test(String(s.checked))) errors.push(`${where}: checked must be a date, YYYY-MM-DD`);
    if (s.kind === 'policy' && s.verified !== 'no' && !s.checked) errors.push(`${where}: a policy needs the date it was checked`);
  }

  const seen = new Set();
  for (const q of questions) {
    const where = `${q.file} ${q.id ?? '(no id)'}`;
    if (!q.id) errors.push(`${where}: no id`);
    else if (seen.has(q.id)) errors.push(`${where}: the id is used twice`);
    seen.add(q.id);
    if (!typeIds.has(q.type)) errors.push(`${where}: unknown type "${q.type}"`);
    if (!styleIds.has(q.style)) errors.push(`${where}: unknown style "${q.style}"`);
    for (const t of q.also ?? []) if (!typeIds.has(t)) errors.push(`${where}: "also" names an unknown type "${t}"`);
    if (!q.prompt) errors.push(`${where}: no prompt`);
    const choices = Array.isArray(q.choices) ? q.choices : [];
    if (choices.length < 2 || choices.length > 4) errors.push(`${where}: needs two to four choices`);
    if (choices.filter((c) => c?.best === true).length !== 1) errors.push(`${where}: exactly one choice must have best: true`);
    if (choices.some((c) => !c?.text)) errors.push(`${where}: every choice needs text`);
    if (new Set(choices.map((c) => c?.text)).size !== choices.length) errors.push(`${where}: two choices are the same`);
    if (!q.research_shows) errors.push(`${where}: no research_shows explanation`);
    const cited = Array.isArray(q.sources) ? q.sources : [];
    if (!cited.length) errors.push(`${where}: no source`);
    for (const id of cited) if (!sourceById.has(id)) errors.push(`${where}: unknown source "${id}"`);
    if (!('review' in q)) errors.push(`${where}: no review field`);
    else if (!REVIEW.includes(q.review)) errors.push(`${where}: review must be draft or reviewed`);
    if (q.review === 'reviewed') {
      if (!q.reviewed_by) errors.push(`${where}: a reviewed question needs reviewed_by`);
      for (const id of cited) if (sourceById.get(id)?.verified === 'no') errors.push(`${where}: cites ${id}, which is not verified yet`);
    }
    if (q.type === 'ai-in-research') {
      const text = [q.prompt, q.ask, q.research_shows, q.note, ...choices.map((c) => c?.text)].filter(Boolean).join(' ');
      if (/\d\s*%|\bpercent\b/i.test(text)) errors.push(`${where}: no percentages in AI in Research questions`);
      const tool = TOOL_NAMES.exec(text);
      if (tool) errors.push(`${where}: no AI tool names in AI in Research questions ("${tool[0]}")`);
    }
  }
  return { types, styles, sources, questions, sourceById, errors };
}

module.exports = { loadContent, ROOT };
