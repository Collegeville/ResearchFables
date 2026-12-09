# ResearchFables content

> **Spoiler notice:** the puzzles and their answers are open content, and you're welcome to browse them. Reading ahead will spoil your own fun, so play first: [play ResearchFables](https://collegeville.github.io/ResearchFables/).

Every question lives here, one entry per question, in plain YAML you can edit on github.com.

- `types.yml`: the puzzle types (seven so far), each with a name and badge. A new type is one entry here and one file in `questions/`.
- `styles.yml`: the three question styles (assumption check, scene, spot the flaw).
- `sources.yml`: every source a question may cite, with its link, the date it was checked, and whether it was verified.
- `questions/`: one file per type.
- `moved-to-charts/`: 26 questions on reading charts, figures and tables (including all Reading Papers table questions) moved out on 2026-12-08, before any was played as a daily puzzle, to seed a planned ChartFables game. The build doesn't read this folder.
- `moved-to-ethics/`: 40 research and AI ethics questions moved out on 2026-12-08, before any was played as a daily puzzle, to seed the planned EthicsFables game. The build doesn't read this folder. ResearchFables keeps "how to do research well"; ethics questions go to EthicsFables, and reading charts and tables goes to ChartFables.

## A question

```yaml
- id: stat-001                 # never change it once the question is published
  type: statistics             # statistics | study-design | fair-studies | source-judgment | ai-in-research | peer-review | reading-papers
  style: assumption-check      # assumption-check | scene | spot-the-flaw
  also: [fair-studies]         # optional: other types it could belong to
  prompt: "The belief, scene, or study the player reads."
  ask: "Optional: replaces the style's usual question."
  choices:                     # two to four; exactly one has best: true. Order does not matter:
    - text: "The best answer." #   the game shuffles them, the same way every time.
      best: true
    - text: "A common mistake."
  research_shows: >
    The explanation, in our own words, naming what the source says.
  note: >
    Optional: an extra line, such as "journals word this differently".
  sources: [asa-2016]          # ids from sources.yml
  moral: One line to remember.
  review: draft                # draft | reviewed
  reviewed_by: ""              # who reviewed it; required once review is reviewed
```

## Reading Papers questions

A Reading Papers question shows a short invented passage (three to five sentences) and asks which sentence goes beyond its evidence. The choices are the passage's own sentences, quoted exactly (or the three most tempting of them), plus, where it fits, a choice beginning "Nothing", such as "Nothing here goes beyond the evidence."

```yaml
- id: read-001
  type: reading-papers
  kind: too-smooth             # overclaiming | table | too-smooth | sound
  style: spot-the-flaw
  prompt: >
    The passage, three to five sentences, each 25 words or fewer.
  ask: One detail cannot be right. Which sentence holds it?
  table:                       # for kind: table (a table or figure), shown and said in words
    caption: "Table 1. ..."
    columns: [Group, Students]
    rows:
      - [A, 58]
    words: "The same table in a sentence, for anyone who can't see it."
  arithmetic:                  # for kind: table and too-smooth; the build computes every claim
    - sum: [58, 60]
      equals: 118              # what the explanation says
    - sum: [58, 60]
      not: 120                 # the passage's wrong total
  choices: ...
```

- **Kinds:** *overclaiming* (a sentence says more than the results: cause from an observational design, a result stretched beyond the people studied, "proves", a small p-value sold as a large effect, a secondary outcome promoted); *table* (a sentence the table or figure doesn't support); *too-smooth* (fluent text with one internal impossibility the passage itself shows: groups that don't sum, percentages over 100, an interval missing its own estimate, a follow-up longer than the study, a citation dated after the paper); *sound* (nothing goes beyond the evidence; about one in five).
- **Arithmetic claims:** one operation each: `sum`, `product`, `mean`, `difference`, `ratio` (with optional `scale`), `percent`, `percent_change` with `equals:` or `not:` (rounded to `round` places, default 2); or `greater`, `increasing`, `contains` (with `value:`) with `is: true` or `is: false`. Every number in a claim must appear in the question's own text, so the claims and the words can't drift apart. A too-smooth question needs a claim that shows its impossibility (`not:`, `is: false`, or `flaw: true`).
- **Invented passages only:** no real papers, journals, authors or institutions, and never a citation to a real-sounding paper. One flaw per passage, findable from the text alone. Wrong choices are sentences that sound bold but are supported.

## Rules the build enforces

`node tools/build-bank.js` (and every test run) stops with a list of problems if any question:

- has no source, cites an unknown source, or has no `review` field;
- has an unknown type or style, a repeated id, or not exactly one best choice;
- is marked `reviewed` without `reviewed_by`, or cites a source marked `verified: no`;
- is in AI in Research and contains a percentage or an AI tool's name.
- is in Reading Papers and has no kind, a choice that isn't one of the passage's sentences, a passage outside three to five sentences, a choice over 25 words, a sound passage whose best answer isn't "Nothing..." (or a flawed one whose is), a table question without its full table and words, an arithmetic claim that is wrong when computed or uses a number not in the question, or an AI tool's name.

## Rules for writers

1. Every question traces to a named source shown in the explanation: a consensus statement, reporting guideline, publisher or editor policy, a named textbook, or Mike's course material in Corpus. Write in our own words; never copy passages.
2. Settled content only. If experts openly disagree, leave it out. A single blog, news article or tutoring site is not a source.
3. Policies carry a `checked` date. Word policy questions as "major editor and publisher policies such as ICMJE and COPE say...", never "all journals require...".
4. No percentages or AI tool names in questions about citation fabrication or AI performance.
5. Wrong answers are common mistakes, not foolish ones. Use invented scenarios: no real papers, journals or people as bad examples, and describe any chart in words too.
