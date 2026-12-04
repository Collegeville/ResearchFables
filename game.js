// ResearchFables: keep academic research judgment sharp. Built on FablesCore, which does the page
// shell, daily pick, weekly ramp, Unlimited, sharing, streaks, Stats and Help. This file supplies
// the settings, how a question is drawn, how an answer is checked, and the "What research shows"
// explanation with its sources.
//
// index.html plays puzzles/bank.js (reviewed questions only). preview.html plays
// puzzles/preview.js (drafts included) under its own saved data, so trying drafts never touches
// real results. Drafts are marked on screen.
(function () {
  'use strict';
  const PREVIEW = window.RESEARCHFABLES_PREVIEW ?? null;
  const bank = PREVIEW ?? window.RESEARCHFABLES_BANK;
  const TYPES = bank.types ?? {};
  const STYLES = bank.styles ?? {};

  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? '' : v);
    }
    node.append(...children.flat().filter((c) => c != null && c !== false));
    return node;
  }

  const typeName = (q) => TYPES[q.type]?.name ?? q.type;
  // A table or figure a passage describes: shown as a small table, and said in words too.
  const tableFor = (t) => el('figure', { class: 'rf-table' },
    el('div', { class: 'rf-table-scroll', tabindex: '0', role: 'region', 'aria-label': t.caption },
      el('table', {},
        el('caption', {}, t.caption),
        el('thead', {}, el('tr', {}, t.columns.map((c) => el('th', { scope: 'col' }, c)))),
        el('tbody', {}, t.rows.map((r) => el('tr', {}, r.map((v, i) => el(i ? 'td' : 'th', i ? {} : { scope: 'row' }, v))))))),
    el('figcaption', { class: 'rf-table-words' }, el('span', {}, 'In words: '), t.words));
  const badge = (q) => el('p', { class: 'rf-meta' },
    el('span', { class: 'rf-badge', 'aria-hidden': 'true' }, TYPES[q.type]?.badge ?? ''),
    el('span', {}, `${typeName(q)} · ${STYLES[q.style]?.name ?? q.style}`),
    q.review === 'draft' ? el('span', { class: 'rf-draft' }, 'Draft, not yet reviewed') : null);

  Fables.start({
    game: {
      id: PREVIEW ? 'researchfables-preview' : 'researchfables',
      name: 'ResearchFables',
      tagline: 'Is the result, the study, or the citation what it seems?',
      icon: 'icons/icon.svg',
      color: '#1e3a5f',
      colorDark: '#9cc3ea',
      year: 2026,
      maxAttempts: 2,
      url: 'https://collegeville.github.io/ResearchFables/',
      feedbackUrl: 'https://github.com/Collegeville/ResearchFables/issues/new?title=Puzzle%20{id}%20({serial})',
      version: bank.version, // stamped by the publish; none when opened from disk
      conceptLabels: Object.fromEntries(Object.entries(TYPES).map(([id, t]) => [id, t.name])),
      levelLabels: Object.fromEntries(Object.values(STYLES).map((s) => [s.level, s.name])),
      help: `
        <h2>How to play</h2>
        <p>Each day brings three or four short questions about research: reading statistics,
        judging how a study was built and whether it was fair, judging sources, and judging the
        part AI plays, and reading what a paper's own text claims. Tap the answer you think is best. You get two tries when there are four
        choices, one when there are fewer.</p>
        <p>Questions come in three styles: an <strong>assumption check</strong> states a common
        belief and asks what the research or standard actually says; a <strong>scene</strong>
        describes an everyday research situation and asks for the most sensible response; and
        <strong>spot the flaw</strong> describes a study, graph, claim or citation and asks what is
        wrong with it.</p>
        <p><strong>Reading Papers</strong> 📄 questions show a short passage from an invented paper,
        sometimes with a table, and ask which sentence says more than its evidence shows. Sometimes
        nothing does: a passage can be sound, and spotting that is part of the skill.</p>
        <p>After each question, <strong>What research shows</strong> explains the answer in plain
        words and names its source, with a link. The wrong answers are common mistakes, many of
        them made by experienced researchers.</p>
        ${PREVIEW ? '<p><strong>This is the preview.</strong> It plays every question, drafts included, and keeps its results apart from the real game.</p>' : ''}`,
      about: `
        <h2>Why these puzzles</h2>
        <p>AI now does much of the mechanical work in research: running analyses, drafting
        summaries, finding citations. People still need the instinct to tell when a result, a
        study, or a citation is wrong. ResearchFables keeps that judgment sharp, a few questions a
        day. It is for practice and fun, never for grading.</p>
        <h2>What you'll learn</h2>
        <ol>
          <li><strong>Statistics:</strong> what a p-value does and does not mean, and why size and importance are separate questions.</li>
          <li><strong>Study design:</strong> what a design can and cannot show.</li>
          <li><strong>Fair studies:</strong> why full reporting matters.</li>
          <li><strong>Source judgment:</strong> judging a journal by how it behaves.</li>
          <li><strong>AI in research:</strong> checking that a citation exists, and who is responsible for the work.</li>
          <li><strong>Reading papers:</strong> noticing when fluent research prose claims more than its evidence shows.</li>
        </ol>
        <p>Every question traces to a named source, such as a consensus statement, a reporting
        guideline, or an editors' policy. The scenarios are invented; no real paper, journal or
        person is used as a bad example.</p>`,
    },

    bank,

    render(q, area, play) {
      const choices = el('ol', { class: 'rf-choices', 'aria-label': 'Choices' }, q.choices.map((text, i) => {
        const reveal = play.done && i === q.answer;
        const tried = play.answers.includes(i) && !reveal;
        return el('li', {}, el('button', {
          type: 'button',
          class: `rf-choice${tried ? ' tried' : ''}${reveal ? ' is-answer' : ''}`,
          disabled: play.done || play.answers.includes(i),
          'aria-label': `${'ABCD'[i]}: ${text}${tried && !reveal ? ', already tried' : ''}${reveal ? ', the best answer' : ''}`,
          onclick: () => play.submit(i),
        }, el('span', { class: 'rf-letter', 'aria-hidden': 'true' }, 'ABCD'[i]), el('span', {}, text)));
      }));
      area.append(
        badge(q),
        el('div', { class: `rf-card rf-${q.style}` }, el('p', { class: 'rf-lead' }, q.lead), el('p', { class: 'rf-prompt' }, q.prompt), q.table ? tableFor(q.table) : null),
        el('p', { class: 'rf-ask' }, q.ask),
        choices,
      );
    },

    check(q, answer) {
      return answer === q.answer ? { correct: true, mark: 'hit' } : { correct: false, mark: 'miss' };
    },

    conceptOf: (q) => q.type,

    // "What research shows": the explanation and its named sources, after each question.
    resultNote(q, { screen }) {
      if (screen !== 'puzzle' || !q.researchShows) return [];
      return [el('section', { class: 'rf-shows', 'aria-label': 'What research shows' },
        el('h3', {}, 'What research shows'),
        el('p', {}, q.researchShows),
        q.note ? el('p', { class: 'rf-note' }, q.note) : null,
        el('ul', { class: 'rf-sources' }, q.sources.map((s) => el('li', {},
          el('span', {}, s.citation, ' '),
          el('a', { href: s.url, target: '_blank', rel: 'noopener' }, 'Read the source'),
          s.checked ? el('span', { class: 'rf-checked' }, ` (policy checked ${s.checked})`) : null))))];
    },
  });
})();
