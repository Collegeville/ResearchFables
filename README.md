# ResearchFables

Is the result, the study, or the citation what it seems? A daily puzzle that keeps academic research judgment sharp: reading statistics, judging study design, recognizing a fair study, judging sources, and judging AI's role in research. Part of the Fables family, built on [FablesCore](https://github.com/Collegeville/FablesCore).

> **Spoiler notice:** the puzzles and their answers are open content, and you're welcome to browse them. Reading ahead will spoil your own fun, so play first: [play ResearchFables](https://collegeville.github.io/ResearchFables/).

Questions about reading charts now live in [ChartFables](https://collegeville.github.io/ChartFables/), and questions about ethics in [EthicsFables](https://collegeville.github.io/EthicsFables/), both on the Professional Skills shelf.

AI now does much of the mechanical work in research: running analyses, drafting summaries, finding citations. People still need the instinct to tell when a result, a study, or a citation is wrong. ResearchFables is for practice and fun, never for grading.

Questions on reading charts, figures and tables now live in [ChartFables](https://github.com/Collegeville/ChartFables), and research and AI ethics questions in [EthicsFables](https://github.com/Collegeville/EthicsFables). ResearchFables keeps how to do research well.

## Status: live, and growing

ResearchFables went live on 2026-11-30 with seven reviewed questions. As of 2026-12-30 it has **248 reviewed questions**: 72 days of daily puzzles, through 2027-02-09, and 248 Unlimited puzzles. Once the daily puzzles run out, FablesCore replays the collection, so there is always a puzzle; new reviewed questions become new days. Unlimited meets the family standard of 100; the daily puzzles are still short of 13 weeks ahead (see Launching, below), so the weekly Family check will list ResearchFables until more are added.

## How it plays

Each day brings three or four short questions, mixed across seven types:

| Type | Badge | About |
| --- | --- | --- |
| Statistics | 📊 | Reading numbers and graphs |
| Study Design | 🧪 | How studies are built, and what a design can and cannot show |
| Fair Studies | ⚖️ | What makes a study fair |
| Source Judgment | 🔎 | Where a claim comes from, and whether a citation supports it |
| AI in Research | 🤖 | AI's role in research, anchored in skills that last |
| Peer Review | 📝 | Giving and judging reviews of other people's research |
| Reading Papers | 📄 | Does the text say only what its evidence shows? |

Each question is an **assumption check** (a common belief: what does the research or standard say?), a **scene** (an everyday research situation: what is the most sensible response?), or **spot the flaw** (a study, graph, claim or citation: what is wrong?). Every answer is a tap, with two tries when there are four choices. Afterward, **What research shows** explains the answer and names its source with a link. Every question is also in Unlimited, where Skills in Stats tracks each type.

**Reading Papers** shows a short invented passage (an abstract, results paragraph, figure caption or table with its text) and asks which sentence goes beyond its evidence; the choices are the passage's own sentences, and about one in five passages is sound. It doesn't take a turn in the rotation: one joins a three-question day that is still to come as its fourth question, so about one question in four is Reading Papers and never two on a day. Played days never change.

## Reviewing questions (GitHub Desktop)

1. In GitHub Desktop, choose the **ResearchFables** repository and the branch you were told.
2. Choose **Repository > Show in Finder** and double-click **`preview.html`**. It plays every question, drafts included, marked "Draft, not yet reviewed", and keeps its results apart from the real game. Add `?date=2026-12-01` to the address for the second day.
3. To edit a question, open its file in `content/questions/` (in any text editor, or on github.com with the pencil icon). The format and rules are in [content/README.md](content/README.md).
4. When a question is right, change `review: draft` to `review: reviewed` and put your initials in `reviewed_by`.
5. Ask Claude to rebuild the bank (`node tools/build-bank.js`), which checks every rule. Then commit in GitHub Desktop.

## Sources

[content/sources.yml](content/sources.yml) lists every source with its link, the date it was checked, and whether it was verified. Besides published statements, guidelines, policies and studies, questions may cite Mike's own course material in [Corpus](https://collegeville.github.io/Corpus/) (kind `course`). A reviewed question cannot cite a source marked `verified: no`.

**Recheck every source at least twice a year,** especially the AI policies (ICMJE, COPE), which change. Update each `checked` date as you go.

## Launching

1. **Enough reviewed questions.** A daily puzzle takes three or four questions, so each day uses about 3.5. The family standard is 13 weeks of daily puzzles built ahead: about **273 reviewed questions** at three a day. A smaller start works, because FablesCore replays the collection once new days run out, but players see repeats sooner. Every reviewed question is also an Unlimited puzzle, so the Unlimited floor of 100 is met at 100 reviewed questions.
2. **`LAUNCH_DAY`** in `tools/build-bank.js` is the Monday the game went live (2026-11-30). Never change it.
3. **One-time GitHub settings:** **Settings > Pages**, source **GitHub Actions**; and **Settings > Actions > General > Workflow permissions**, allow GitHub Actions to create and approve pull requests (for FablesCore updates).
4. Change the game's `status` to `live` in the Collegeville site's `_data/games.yml`, link its row in the org profile, and set `active: true` in FablesCore's `registry.json`, so the weekly Family check watches it.

## Publishing and FablesCore

`.github/workflows/publish.yml` tests, then builds `dist/` with only reviewed daily puzzles through today, and deploys to GitHub Pages every day and on every push to `main`, but only once `tools/ready.js` finds a reviewed daily puzzle. `preview.html`, `puzzles/preview.js` and `content/` are never published. The `fables-core` folder is FablesCore, kept current by the **Update FablesCore** workflow.

## Tests

`npm test` (Node 20 or later): the content reader, every content rule, the committed banks matching the content, the published bank holding reviewed questions only, the day layout, launch-day behavior (a played day never changes), and the published site leaving out the preview and the content.

## License

Code is under the [MIT License](LICENSE). Documents, written content (questions and explanations), images, audio, and video are under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); see [LICENSE-CONTENT](LICENSE-CONTENT). © 2026 Michael A. Heroux.

## Image policy

No photos or likenesses of any real person, living or dead, appear in this repo or on anything built from it. All images are created together with Claude, so Michael A. Heroux owns them and they are licensed CC BY 4.0. The only exception is Michael himself: his standard professional portrait and an occasional informal photo. Any other exception needs Michael's explicit approval for that specific case. Future contributors, including AI coding sessions, must follow this policy.
