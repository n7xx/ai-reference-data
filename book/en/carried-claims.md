# Claims carried from the Arabic without confirmation

Every line here is a factual claim the English edition reproduces because the Arabic states it, and that I did not confirm against any source. Nothing on this list has been corrected. It exists so the author can decide what to fix in the Arabic edition.

Columns: chapter · the claim as the Arabic states it · where it sits · whether I think it is checkable against a public source.

## Chapters 1 to 28 (partial: recorded from the runs I did, not reconstructed)

These chapters were translated before this list existed. What follows is only what I can still state with confidence; it is not a complete sweep of 1 to 28.

| Ch | The claim | Where | Checkable publicly? |
| --- | --- | --- | --- |
| 19 | The live-internet numbers (DNS lookups, curl timings, certificate and CDN header values) are stated as measured on a named date with named tools. | 19.x measurement sections | No. Author's own measurements; the rule is to carry them, not re-measure. |
| 28 | Page-weight medians and the distribution figures attributed to the Web Almanac (Page Weight 2020 and 2025). | 28.5 | Yes: the Web Almanac chapters are public. |
| 28 | esbuild version 0.25.10, and the build output size and build time stated for it. | 28.1, 28.2 | Version yes (npm); sizes and times no (own measurement). |
| 28 | The package counts and lockfile size from installing two different packages. | 28.3 | No: own measurement, and it moves with the registry. |

## Chapter 29 · The Big Arguments in the Field

| Ch | The claim | Where | Checkable publicly? |
| --- | --- | --- | --- |
| 29 | Byte sizes: 19604 ssr.html, 270 csr.html, 171 csr.js, 24756 data.json, measured 26 December 2026 on the author's machine. | 29.2 | No: own measurement. |
| 29 | Timings on a simulated network (400 ms delay, 50 kB/s, cache closed): content appeared 794 ms server vs 1788 ms browser; load 795 vs 858 ms; totals 19904 vs 26866 bytes; 1 vs 3 requests. | 29.2 | No: own measurement. |
| 29 | "The two files produced from the two screenshots came out the same size in bytes." | 29.2 | No: own claim about two files. |
| 29 | SQLite with 200000 rows: SCAN plan, median 6.942 ms (min 6.853, max 7.403, 7 runs). | 29.3 | No: own measurement. |
| 29 | Reading the JSON file: 265.271 ms average (232.353 to 273.162 over 5 runs). | 29.3 | No: own measurement. |
| 29 | After CREATE INDEX: SEARCH plan, median 0.0598 ms (0.0391 to 0.1433, 7 runs); db 11464704 to 16957440 bytes, index 5492736 bytes = 5.2 MB; "about 116 times faster". | 29.3 | No: own measurement. |
| 29 | "The text file is 1.9 times bigger" (11464704 vs 22149020 bytes). | 29.3 | No: own measurement. |
| 29 | TypeScript 7.1.2. | 29.4 sources line | Yes: npm registry. Worth checking: TypeScript's published line as of the book's date looks lower than 7.x, so this may be a typo in the Arabic. |
| 29 | Node.js v22.24.0. | 29.4, 29.5 | Yes: nodejs.org release list. |
| 29 | 6 functions, 7 tests, full check 0.72 s, and the 10 mutation results (which change was caught by types, by tests, by both, by neither). | 29.4 | No: own measurement. |
| 29 | The first check run failed with TS5011 because rootDir was missing. | 29.4 | Partly: TS5011 is a documented TypeScript error code. |
| 29 | git diff --stat and --numstat output: 3 lines touched, 2 insertions, 1 deletion, in a file of 6 functions. | 29.5 | No: own measurement. |
| 29 | Source titles cited: MDN (fetch, page lifecycle), web.dev (load event, core web vitals), SQLite (index, query plan), TypeScript (strict, --noEmit), Node.js (test runner), git (diff). | 29.2 to 29.5 sources lines | Yes: all public documentation; the titles as worded are close but not quoted exactly. |

## Chapter 30 · How to Work with AI Every Day

| Ch | The claim | Where | Checkable publicly? |
| --- | --- | --- | --- |
| 30 | "Grok Build" is the current name of Cursor, renamed 30 November 2026 after SpaceX bought it in August 2026; the terminal version is "Grok Build TUI", and from 7 December its mention is @Build. | 30.0, name-changes note | CONFIRMED 27 December 2026: grok.com news post "Cursor is now Grok Build" dated 30 November, plus Business Insider, The Verge and Engadget that week, and Cursor's "Cursor is now a part of SpaceX" of 14 August. Carried as written. |
| 30 | "Devin Desktop" is the current name of Windsurf, renamed 2 June 2026 after Cognition absorbed it. | same note | Not independently checked; carried as written, no sign of a problem. |
| 30 | Gemini CLI stopped serving personal accounts (Individual, AI Pro, Ultra) on 18 June 2026; Antigravity CLI replaces it, imports skills, MCP, agents and memory from the old install, and still serves enterprise accounts and API keys. | same note | Not independently checked; carried as written, no sign of a problem. |
| 30 | Jules is read-only since 11 November 2026 and shuts down on 31 December 2026; Antigravity remote agents take its place. | same note | CONFIRMED 27 December 2026: Google's changelog of 29 October announcing the turndown, coverage by The Verge and eWeek, and antigravity.google/docs/migration/jules as the migration path. DATE-SENSITIVE: the book states 31 December 2026 as the closing date, four days after this translation, so the sentence reads as stale almost immediately. For the author to decide, not edited here. |
| 30 | The tool list itself: Grok Build, Devin Desktop, Zed, VS Code with GitHub Copilot, Claude Code, Codex CLI, Antigravity CLI, Aider, Cline, cloud Codex, GitHub Copilot coding agent, Devin, Antigravity remote agents, Conductor, git worktree, CodeRabbit, Greptile, Copilot review, GitHub, GitLab, ChatGPT, Claude, Gemini, Perplexity, Copilot Chat. | 30.0, tools table | The names of established tools are checkable; the renames above are the part that needs care. |

## Chapter 31 · Who Does What on the Team

| Ch | The claim | Where | Checkable publicly? |
| --- | --- | --- | --- |
| 31 | A figure is described as an image from Atlassian's own documentation at atlassian.com/team-playbook/plays/daci, read on 26 December 2026, and the DACI model is described as holding Approver, Contributors, Recommendation, Informed. | 31.x decision section | Yes: the Atlassian play page is public, and the model's four roles are as described. |
| 31 | The chapter states it has no field survey and no study on real teams, and that the seven decisions and titles are common practice. | 31.3, limits | Not applicable: the chapter itself declares the limit. |
| 31 | Handover examples (the order page at 127.0.0.1:8050, version demo-3, "Server total: 1450 EGP", 390 and 1280 px, the 200/200/200/404 request line) are copied from chapter 25's own runs of 26 December 2026. | 31.2, 31.5 | No: own measurement, already listed under chapter 25's numbers. |
| 31 | The switch-cost arithmetic: three tasks in alternating order make six switches against three when grouped, and at seven minutes a switch the difference is 21 minutes a day. | 31.1, time section | No: a count on a declared assumption, and the chapter says so. |

## Chapter 32 · The Terms You Will Hear in Your First Week

| Ch | The claim | Where | Checkable publicly? |
| --- | --- | --- | --- |
| 32 | The chapter gathers "127 terms" in 11 places. | 32.0 | Internal: the numbering runs 1 to 127 across the term tables, so the count is self-consistent. |
| 32 | The five log blocks (requests, console, CORS, POST, trace) are copied verbatim from chapter 25's run outputs on http://127.0.0.1:8050/order.html, 26 December 2026. | 32.1 log section | No: own measurement, already listed under chapter 25. |
| 32 | Status code meanings (200, 404, 500) follow MDN's HTTP documentation. | 32.1, 32.4 sources | Yes: MDN's HTTP status page. |
| 32 | CORS is enforced by the browser and fixed with an Access-Control-Allow-Origin header; the origin is protocol + domain + port. | 32.1 CORS block | Yes: MDN's CORS documentation. |
| 32 | The chapter states it is not an official list, that no single body rules on work terms, and that companies differ in the names. | 32.3, limits | Not applicable: the chapter declares the limit. |
| 32 | The pronunciation table is written approximately for everyday speech and is not a standard pronunciation. | 32.1 | Not applicable: the chapter declares it. |

## Chapter 33 · How to Carry On from Here on Your Own

| Ch | The claim | Where | Checkable publicly? |
| --- | --- | --- | --- |
| 33 | The loop's logs and accessibility tree lines (200/200/404/404 on order.html, app.js, missing-sample.png, favicon.ico; the six-element tree with required=false on the email) are copied from chapter 25's lab on 127.0.0.1:8050, 26 December 2026. | 33.1 | No: own measurement, already listed under chapter 25. |
| 33 | The question examples are built on real error messages from chapter 25, among them "missingFunction is not defined" and a 400 response. | 33.1 | No: own run output. |
| 33 | The four-week plan is built on that local project and not on following people who walked it; the chapter states it has no number for how long the plan takes to lead to work, and refuses to give one. | 33.2, limits | Not applicable: the chapter declares the limit. |
| 33 | Six sources are recommended for carrying on: MDN, web.dev, OWASP Top 10, RFC 9110, the WCAG accessibility standards, and the documentation of whichever tool the reader uses. | 33.3 | Yes: all are public, and RFC 9110 is the current HTTP semantics RFC. |
