# End-Game Debrief — Design

**Date:** 2026-05-08
**Status:** Design pending review

## Problem

The end-game screen currently shows a minimal scorecard ("Victory!" or "Time's Up!"). The didactic content that used to live in the help modal — strategy patterns, real-world bridge, key insight — was removed because it spoiled discovery in-game. But that content is genuinely valuable; it just belongs *after* the player has lived the experience, not before.

A wall of strategy tips at the end of a fifteen-week run is also wrong. A player who just finished wants to know if they won, not wade through a checklist. The right shape is a short, contextual debrief surfacing the specific lesson their run produced, with deeper material available for those who want it.

## Goal

Give every scenario's end-game screen three layers:

1. **Scorecard** — instant, factual, top of screen. Final metrics, week, outcome label.
2. **Contextual debrief** — one paragraph keyed to what actually happened in the run. Reads final state plus event history to pick the right narrative.
3. **Read more** — collapsible expander or modal containing the deeper didactic material removed from the help modal in commit `c08f235`. Available, not in the way.

Applies to all three scenarios (Startup, Legacy, Greenfield).

## Scorecard

Replaces the existing minimal screen. Shows:

- **Outcome label** with appropriate styling: "Acquired", "Victory", "Funding Pulled", "Time's Up", or "Sustainable Growth" / "Modernisation Achieved" etc. for scenario-specific endings.
- **Final week / target week** (e.g., "Week 11 of 12").
- **Headline metric** for the scenario:
  - Startup: business value vs target
  - Legacy: business value AND code health vs targets
  - Greenfield: business value AND code health vs targets
- **Other metrics** as a compact secondary row: code health, satisfaction, market position, plus investor confidence on Startup.
- **Event count** (e.g., "3 crisis events, 1 big client deal").

## Contextual debrief

A new function `generateDebrief(state)` in `src/lib/simulation/StoryEngine.js` returns a string composed from up to three contributing clauses:

1. **Outcome clause** (always present) — names what happened and frames it
2. **Trade-off clause** (when applicable) — names the trade-off the player made or didn't make
3. **Event-driven clause** (when applicable) — surfaces a notable event pattern from the run

### Outcome clauses (always present)

| Outcome | Clause |
|---|---|
| Startup primary win | "You delivered £{BV}K and made the runway." |
| Startup acquisition win | "Acquired. The buyer paid for the trajectory you built." |
| Startup funding pulled | "Funding pulled. Investors lost confidence before you could deliver." |
| Startup time-out | "You ran out of weeks before you ran out of ideas." |
| Legacy primary win | "You modernised the system and shipped £{BV}K of value alongside." |
| Legacy time-out, BV met but health missed | "You delivered but never dug out. The codebase is still where it was." |
| Legacy time-out, health met but BV missed | "You modernised the foundation but the business hasn't seen the payoff yet." |
| Legacy time-out, both missed | "Twenty weeks against a legacy system, and you couldn't shift either lever far enough." |
| Greenfield primary win | "You built it right from the start and delivered £{BV}K. This is the rarer outcome." |
| Greenfield time-out, BV missed | "Even with a clean slate, the trade-offs caught up." |
| Greenfield time-out, health dropped | "You hit the number but the foundation cracked. Next quarter starts harder." |

### Trade-off clauses (conditional)

Selected based on metric extremes:

| Condition | Clause |
|---|---|
| Code health > 50 at end of a Startup primary win | "Most teams that hit aggressive targets do it by accumulating debt they'll pay back at compound interest. You didn't." |
| Code health < 0 at end of any win | "The codebase is fragile. Whatever comes next will be harder than this was." |
| Customer satisfaction < 20 at any win | "Customers are not on board with what you shipped." |
| Market position > 70 at acquisition | "The story you sold was real — strong market position, healthy team. The buyer got what they paid for." |
| Market position < 0 at acquisition | "The buyer paid for the brand, not the substance. They will discover this." |
| Final WIP > 3 throughout late game | "You spent the last weeks spread across too many things at once. Focus would have closed the gap faster." |

### Event-driven clauses (conditional)

| Pattern | Clause |
|---|---|
| Engineering exodus triggered | "When the engineers walked, the rest of the run got harder. The team votes with their feet before they vote with their words." |
| Security incident triggered | "The security incident wasn't a freak event. It was the codebase telling you the truth about what shortcuts compound into." |
| Customer churn triggered | "Delight is a leading indicator of growth. You let it slip and the dashboard caught up." |
| Big client deal triggered | "The enterprise deal validated the trajectory. It's also a future obligation — large customers expect more, not less." |
| Down round threat triggered (Startup) | "The down-round threat was a warning, not a punishment. Investors were telling you what they were about to do." |
| No crisis events triggered (any scenario) | "You navigated the run without a single crisis event. That's the discipline most teams don't have." |

The function picks AT MOST one clause from each of the three categories, joins with sentence breaks, and returns the composed paragraph. Some runs will produce a one-clause debrief; some will produce three.

## Read-more content

A collapsible section below the debrief, closed by default, with a "Read more" toggle. When expanded, contains the didactic material originally in the help modal:

- **Strategy patterns** — the six-tip list, restored
- **Real World: Improving Your Team** — the five-section checklist (flow efficiency, code health, balance, measure what matters, cultural practices), restored
- **Key Insight** — "Technical debt isn't just a code problem—it's a business problem", restored

Sourced from `c08f235~1:src/lib/components/simulation/HelpModal.svelte`. Content is identical; the new home is the debrief screen, not the help modal.

The expander uses Svelte's `{#if}` block bound to a local boolean, no external library.

## Implementation surface

- **New file** `src/lib/simulation/DebriefEngine.js` — exports `generateDebrief(state)`. Pure function. Reads `state.scenario`, `state.victory`, `state.victoryType`, `state.lossReason`, `state.metrics`, `state.history.events`, `state.week`, `state.victoryConditions`. Returns a string.
- **New file** `src/lib/simulation/DebriefEngine.test.js` — table-driven tests covering all twelve outcome clauses, six trade-off clauses, six event-driven clauses, plus composition tests for the joining logic.
- **New file** `src/lib/components/simulation/DebriefScreen.svelte` — replaces the inline game-over block. Renders scorecard, debrief, and read-more.
- **Modify** `src/routes/+page.svelte` — replace the existing inline game-over rendering with `<DebriefScreen state={game} />`.

The deeper didactic content lives inline inside `DebriefScreen.svelte` rather than as a separate component — the content is mostly static markup and the duplication of routing it through another component would be needless.

## Pedagogical shape

The flow now matches the user's design philosophy:

- **Pre-game**: help modal explains the rules without prescribing strategies
- **In-game**: simulation surfaces tensions through metrics and events; player discovers
- **Post-game scorecard**: factual close (won, lost, here's the score)
- **Post-game debrief**: contextual lesson keyed to the run, surfaces the pattern the player just lived through
- **Post-game deep dive**: optional, available, didactic content for players who want to translate the lesson back to practice

Each layer does its own job. None spoils the next. The didactic content is restored to its rightful place — *after* the player has the experience to make sense of it.

## Out of scope

- **Re-runs from the debrief screen** — the existing "Play Again" button is fine.
- **Sharing or saving debriefs** — no export, no link generation. Future work if there's demand.
- **Per-event narrative replay** — the existing event narratives during the run are sufficient.
- **A/B testing different debrief copy** — single canonical copy per outcome.

## Open questions

None at design time. Tuning of debrief copy may follow user feedback.
