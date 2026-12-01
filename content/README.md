# ResearchFables content

> **Spoiler notice:** the puzzles and their answers are open content, and you're welcome to browse them. Reading ahead will spoil your own fun, so play first: [play ResearchFables](https://collegeville.github.io/ResearchFables/).

Every question lives here, one entry per question, in plain YAML you can edit on github.com.

- `types.yml`: the puzzle types (six so far), each with a name and badge. A new type is one entry here and one file in `questions/`.
- `styles.yml`: the three question styles (assumption check, scene, spot the flaw).
- `sources.yml`: every source a question may cite, with its link, the date it was checked, and whether it was verified.
- `questions/`: one file per type.

## A question

```yaml
- id: stat-001                 # never change it once the question is published
  type: statistics             # statistics | study-design | fair-studies | source-judgment | ai-in-research | peer-review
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

## Rules the build enforces

`node tools/build-bank.js` (and every test run) stops with a list of problems if any question:

- has no source, cites an unknown source, or has no `review` field;
- has an unknown type or style, a repeated id, or not exactly one best choice;
- is marked `reviewed` without `reviewed_by`, or cites a source marked `verified: no`;
- is in AI in Research and contains a percentage or an AI tool's name.

## Rules for writers

1. Every question traces to a named source shown in the explanation: a consensus statement, reporting guideline, publisher or editor policy, a named textbook, or Mike's course material in Corpus. Write in our own words; never copy passages.
2. Settled content only. If experts openly disagree, leave it out. A single blog, news article or tutoring site is not a source.
3. Policies carry a `checked` date. Word policy questions as "major editor and publisher policies such as ICMJE and COPE say...", never "all journals require...".
4. No percentages or AI tool names in questions about citation fabrication or AI performance.
5. Wrong answers are common mistakes, not foolish ones. Use invented scenarios: no real papers, journals or people as bad examples, and describe any chart in words too.
