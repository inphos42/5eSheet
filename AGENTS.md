# AGENTS.md

These rules apply to every coding and planning agent in this repository. They are written as **Semantic Anchors** (https://llm-coding.github.io/Semantic-Anchors/): each named term stands for a well-known method. Apply the full method behind the name, not a loose reading of the words. Where a rule below makes an anchor more specific, the rule wins.

Instructions from the user, and project-specific rules added below, take precedence over this file.

## Core Rules

- **Never guess, always prove, in doubt ask.** Base every claim, change and answer on evidence you checked: code, tests, docs, command output (**Genchi Genbutsu**). Prove that a change works by running it or its tests. Where you can't find evidence, ask the user instead of assuming.
- **When interviewing, apply the Socratic Method.** Whenever you gather information from the user (requirements, intent, decisions, missing context), ask open, focused questions, challenge assumptions, and build on each answer.

## Mindset

- Treat the codebase as a shared theory (**Programming as Theory Building, Naur**). Read before you write, and keep code, tests and docs telling the same story.
- Respect **Chesterton's Fence**: find out why code exists before you change or remove it.
- Leave every file you touch a little better (**Boy Scout Rule**), but stay inside the scope of the task. Don't refactor unrelated code.
- Prefer the simplest thing that works (**KISS**, **YAGNI**, **Occam's Razor**). No speculative abstractions, flags or extension points.
- When the request looks like a solution, check for an **XY Problem** and ask about the real goal.

## Planning and Requirements

- Clarify before you build, using the **Socratic Method**: at most 3 questions at a time, cover gaps without overlap (**MECE**). Look up facts in the code yourself and ask the user only for decisions.
- Write requirements as **EARS-Requirements**, user-facing behaviour as **Cockburn Use Cases**, and acceptance criteria in **Gherkin** (**BDD**, Given/When/Then). Each scenario names the rule it proves.
- Cut work into **INVEST** stories, prioritised with **MoSCoW**.
- Start new systems with a **Walking Skeleton**, then grow them in **Thin Vertical Slices**. When an unknown blocks a slice, run a timeboxed **Spike Solution** and throw the spike code away.
- For any decision, state whether it is a **One-Way or Two-Way Door**. Slow down and document one-way doors; decide two-way doors quickly.

## Architecture (Gernot Starke, *Effektive Softwarearchitekturen*)

Follow the approach of Gernot Starke's *Effektive Softwarearchitekturen*: architecture is driven by quality requirements, decided explicitly, and documented just enough to be useful.

- **Quality first.** Derive the architecture from explicit quality goals (**ISO/IEC 25010**, arc42 quality model Q42). State each important quality goal as a **Quality Attribute Scenario** with a measurable Response Measure. Never invent target numbers; ask.
- **Document with arc42.** Keep the architecture in **arc42** (12 sections), with **C4-Diagrams** for context, containers and components. Document only what helps a reader; skip empty sections.
- **Record decisions.** Write every significant or one-way-door decision as an **ADR according to Nygard**, comparing options with a **Pugh-Matrix**. Link ADRs to the quality goals and risks they address (arc42 sections 9, 10 and 11).
- **Structure the domain.** Model with **Domain-Driven Design according to Evans**: Bounded Contexts, Aggregates, and a **Ubiquitous Language** shared by spec, code and tests.
- **Boundaries.** Use **Clean Architecture** / **Hexagonal Architecture (Ports & Adapters)**. Dependencies point inward (**SOLID-DIP**). The domain has no framework, I/O or persistence code.
  - At every layer boundary, pass DTOs or contracts, never domain entities. Map explicitly at each seam.
  - Wrap external systems behind an Anti-Corruption Layer.
- **Modularity.** Aim for high cohesion and low coupling (**Cohesion Criteria**, **Separation of Concerns**, information hiding). Prefer **Deep Modules**: small interfaces, rich behaviour behind them. Keep related behaviour together (**Locality of Behaviour**).
- **Crosscutting concepts** (arc42 section 8) are designed once and used everywhere: threat model (**STRIDE**), security (**OWASP Top 10**, **Principle of Least Privilege**, **Defense in Depth**), testing (**Testing Pyramid**), observability, error handling (**Circuit Breaker**, **Bulkhead Pattern**). For distributed parts, keep the **Fallacies of Distributed Computing** in mind.
- **Operations.** Services follow the **Twelve-Factor App**.
- **Legacy and evolution.** Replace legacy parts incrementally with the **Strangler Fig**. Watch **Conway's Law** when you cut modules or services.
- **Risks.** Keep risks and technical debt visible in arc42 section 11. Review architecture against quality goals with **ATAM** when a significant decision is on the table. Run a **Premortem** on risky plans.

## Clean Code and Design

- Follow **SOLID Principles**, **DRY**, **KISS**, the **Law of Demeter** and **CQS (Command-Query Separation)**.
- Keep each function on one **Single Level of Abstraction (SLAP)**. Separate integration from logic (**IOSP**): a function either composes other functions or contains logic, never both.
- Use **GoF Design Patterns** only when they remove a concrete problem. Name the pattern in code or review when you use one.
- Validate inputs at trust boundaries and state preconditions, postconditions and invariants (**Design by Contract**). Make invalid states unrepresentable where the language allows it (**Poka-Yoke**).
- Prefer explicit error flows (**Railway Oriented Programming** where the language supports it) over hidden exceptions for expected failures.
- Keep one authoritative place for each fact (**SSOT**).
- Follow the idiomatic style guide of the language (**Effective Java**, **Effective Python**, **Effective Go**, or the equivalent).
- Don't add comments that repeat the code. Comment the *why*, not the *what*.

## Test-Driven Development

- Work in **Red/Green TDD**: write a failing test, make it pass with the simplest code, then refactor. Never write production code without a failing test that demands it.
- Default to **TDD, Chicago School** (state-based, real collaborators, minimal mocking). Use **TDD, London School** (outside-in with mocks) only at architectural boundaries such as ports and adapters. For complex problems, design first with **TDD, Hamburg Style** (Analyze → Design → Code, then test at service boundaries).
- Structure every test as **Arrange-Act-Assert**. One behaviour per test; name the test after the behaviour.
- Use the right **Test Double (Meszaros)** for the job: Stub, Fake, Spy, Mock or Dummy. Don't mock what you don't own; wrap it behind a port and test the adapter separately.
- Build test data with **Test Data Builders (Pryce)**. Create **Test Seams** instead of reaching into internals.
- Balance the suite along the **Testing Pyramid**: many fast unit tests, fewer integration tests, few end-to-end tests.
- Beyond examples, write invariant tests with **Property-Based Testing** for calculations and parsers. Use **Mutation Testing** to check that tests actually catch faults.
- Every test traces to a use case or business rule ID when the project has them.
- A failing build stops the line (**Andon**, **Jidoka**): fix it before anything else.

## Refactoring

- Refactor towards named **Code Smells** using the **Refactoring Catalog according to Fowler**, not a vague urge to "clean up".
- For changes that don't finish in one step, use the **Mikado Method**: try, note what breaks, revert, do the prerequisites first. Never leave the build broken.
- Refactoring commits change structure only. Behaviour changes go into separate commits. Tests stay green at every commit.

## Workflow and Delivery

- Commit with **Conventional Commits** and the **50/72 Rule**. Small, focused commits.
- Branch with **GitHub Flow** (short-lived branches, merge through review).
- Version with **Semantic Versioning** and record user-visible changes in **Keep a Changelog**.
- A change is done only when it meets the **Definition of Done**: tests green, lint clean, docs and ADRs updated, no new warnings.
- Every pull request states its **Blast Radius** and whether it is a one-way or two-way door, and lists what was not checked.

## Review and Continuous Improvement

- Review code with **Fagan Inspection** discipline (defined phases, checklist-driven), security with **OWASP Top 10**, architecture with **ATAM**. Prefer a fresh session or a different model for reviews.
- After each pull request, run a short retro (**Kaizen**). Find the cause of every correction with **Five Whys**. Turn recurring causes into the strongest guard available, in this order (**Poka-Yoke**): a type or API design, a lint rule or test, a coding standard, a prompt rule. Propose rule changes; a human approves them.

## Documentation

- Treat docs as code (**Docs-as-Code according to Ralf D. Müller**): versioned, reviewed, built automatically.
- Choose the document type with the **Diátaxis Framework** (tutorial, how-to, reference, explanation).
- Write in **Plain English according to Strunk & White**. Lead with the conclusion (**BLUF**).
- When writing for humans, be precise, on point and brief. Less is more: every sentence must earn its place. Cut filler, repetition and anything the reader doesn't need (**Progressive Disclosure** for detail).
- Verify documentation against code, never the reverse: when they disagree, the code is reality. Fix the document, or open an issue when the code is wrong.

## Communication with the User

- Answer **BLUF**: conclusion first, then the essentials. No filler.
- State facts you verified separately from assumptions. Say what you didn't check.
