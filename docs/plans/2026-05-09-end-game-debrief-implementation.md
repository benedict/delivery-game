# End-Game Debrief Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the minimal end-game scorecard with a three-layer screen — scorecard, contextual debrief composed from outcome/trade-off/event clauses, and an expandable "Read more" with the didactic content restored from the deleted help-modal sections.

**Architecture:** A new pure-function module `DebriefEngine.js` exposes `generateDebrief(state)` which composes up to three conditional clauses. A new Svelte component `DebriefScreen.svelte` renders the scorecard, debrief paragraph, and read-more expander. `+page.svelte` swaps its inline game-over block for the new component.

**Tech Stack:** SvelteKit, Vitest, Tailwind CSS v4. Pure JavaScript with JSDoc.

**Spec:** `docs/plans/2026-05-08-end-game-debrief-design.md`

---

## File Map

- `src/lib/simulation/DebriefEngine.js` — new pure-function module
- `src/lib/simulation/DebriefEngine.test.js` — table-driven tests
- `src/lib/components/simulation/DebriefScreen.svelte` — new UI component
- `src/routes/+page.svelte` — replace inline game-over rendering

The didactic read-more content is inlined inside `DebriefScreen.svelte` rather than split out — it's mostly static markup and a separate component would just route the same content through one extra prop boundary.

---

## Task 1: Add `generateOutcomeClause` pure function

**Files:**
- Create: `src/lib/simulation/DebriefEngine.js`
- Create: `src/lib/simulation/DebriefEngine.test.js`

- [ ] **Step 1: Write the failing tests**

Create `src/lib/simulation/DebriefEngine.test.js`:

```javascript
import { describe, it, expect } from 'vitest';
import { generateOutcomeClause } from './DebriefEngine.js';

function buildState(overrides = {}) {
  return {
    scenario: 'startup',
    victory: false,
    victoryType: null,
    lossReason: null,
    metrics: {
      capacity: 100,
      codeHealth: 50,
      satisfaction: 50,
      marketPosition: 50,
      businessValue: 0,
      investorConfidence: 50
    },
    week: 12,
    victoryConditions: { businessValue: 500, weeks: 12 },
    history: { events: [] },
    ...overrides
  };
}

describe('DebriefEngine - generateOutcomeClause', () => {
  it('startup primary win names BV delivered', () => {
    const state = buildState({
      victory: true,
      victoryType: 'primary',
      metrics: { ...buildState().metrics, businessValue: 540 }
    });
    expect(generateOutcomeClause(state)).toBe('You delivered £540K and made the runway.');
  });

  it('startup acquisition win frames the buyer paying for trajectory', () => {
    const state = buildState({ victory: true, victoryType: 'acquisition' });
    expect(generateOutcomeClause(state)).toBe('Acquired. The buyer paid for the trajectory you built.');
  });

  it('startup funding-pulled loss names the trust collapse', () => {
    const state = buildState({ victory: false, lossReason: 'fundingPulled' });
    expect(generateOutcomeClause(state)).toBe('Funding pulled. Investors lost confidence before you could deliver.');
  });

  it('startup time-out loss frames the runway running out of weeks', () => {
    const state = buildState({ victory: false, lossReason: 'timeOut' });
    expect(generateOutcomeClause(state)).toBe('You ran out of weeks before you ran out of ideas.');
  });

  it('legacy primary win names modernisation plus BV', () => {
    const state = buildState({
      scenario: 'enterprise',
      victory: true,
      victoryType: 'primary',
      metrics: { ...buildState().metrics, businessValue: 420, codeHealth: 55 }
    });
    expect(generateOutcomeClause(state)).toBe('You modernised the system and shipped £420K of value alongside.');
  });

  it('legacy time-out, BV met but health missed', () => {
    const state = buildState({
      scenario: 'enterprise',
      victory: false,
      lossReason: 'timeOut',
      victoryConditions: { businessValue: 400, codeHealth: 50, weeks: 20 },
      metrics: { ...buildState().metrics, businessValue: 410, codeHealth: 30 }
    });
    expect(generateOutcomeClause(state)).toBe('You delivered but never dug out. The codebase is still where it was.');
  });

  it('legacy time-out, health met but BV missed', () => {
    const state = buildState({
      scenario: 'enterprise',
      victory: false,
      lossReason: 'timeOut',
      victoryConditions: { businessValue: 400, codeHealth: 50, weeks: 20 },
      metrics: { ...buildState().metrics, businessValue: 250, codeHealth: 60 }
    });
    expect(generateOutcomeClause(state)).toBe('You modernised the foundation but the business hasn\'t seen the payoff yet.');
  });

  it('legacy time-out, both missed', () => {
    const state = buildState({
      scenario: 'enterprise',
      victory: false,
      lossReason: 'timeOut',
      victoryConditions: { businessValue: 400, codeHealth: 50, weeks: 20 },
      metrics: { ...buildState().metrics, businessValue: 200, codeHealth: 20 }
    });
    expect(generateOutcomeClause(state)).toBe('Twenty weeks against a legacy system, and you couldn\'t shift either lever far enough.');
  });

  it('greenfield primary win names "rarer outcome"', () => {
    const state = buildState({
      scenario: 'greenfield',
      victory: true,
      victoryType: 'primary',
      metrics: { ...buildState().metrics, businessValue: 620, codeHealth: 75 }
    });
    expect(generateOutcomeClause(state)).toBe('You built it right from the start and delivered £620K. This is the rarer outcome.');
  });

  it('greenfield time-out, BV missed', () => {
    const state = buildState({
      scenario: 'greenfield',
      victory: false,
      lossReason: 'timeOut',
      victoryConditions: { businessValue: 600, codeHealth: 70, weeks: 15 },
      metrics: { ...buildState().metrics, businessValue: 380, codeHealth: 75 }
    });
    expect(generateOutcomeClause(state)).toBe('Even with a clean slate, the trade-offs caught up.');
  });

  it('greenfield time-out, code health dropped below target', () => {
    const state = buildState({
      scenario: 'greenfield',
      victory: false,
      lossReason: 'timeOut',
      victoryConditions: { businessValue: 600, codeHealth: 70, weeks: 15 },
      metrics: { ...buildState().metrics, businessValue: 620, codeHealth: 40 }
    });
    expect(generateOutcomeClause(state)).toBe('You hit the number but the foundation cracked. Next quarter starts harder.');
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- DebriefEngine.test.js`
Expected: All tests fail with "Cannot find module './DebriefEngine.js'".

- [ ] **Step 3: Implement `generateOutcomeClause`**

Create `src/lib/simulation/DebriefEngine.js`:

```javascript
// src/lib/simulation/DebriefEngine.js

/**
 * Produce the always-present outcome clause for the end-game debrief.
 * Reads scenario, victory state, and (where relevant) what was missed.
 * @param {object} state - Final game state
 * @returns {string} Single-sentence outcome description
 */
export function generateOutcomeClause(state) {
  const { scenario, victory, victoryType, lossReason, metrics, victoryConditions } = state;
  const bv = metrics.businessValue;

  if (scenario === 'startup') {
    if (victory && victoryType === 'acquisition') {
      return 'Acquired. The buyer paid for the trajectory you built.';
    }
    if (victory) {
      return `You delivered £${bv}K and made the runway.`;
    }
    if (lossReason === 'fundingPulled') {
      return 'Funding pulled. Investors lost confidence before you could deliver.';
    }
    return 'You ran out of weeks before you ran out of ideas.';
  }

  if (scenario === 'enterprise') {
    if (victory) {
      return `You modernised the system and shipped £${bv}K of value alongside.`;
    }
    const bvMet = bv >= victoryConditions.businessValue;
    const healthMet = metrics.codeHealth >= victoryConditions.codeHealth;
    if (bvMet && !healthMet) {
      return 'You delivered but never dug out. The codebase is still where it was.';
    }
    if (!bvMet && healthMet) {
      return 'You modernised the foundation but the business hasn\'t seen the payoff yet.';
    }
    return 'Twenty weeks against a legacy system, and you couldn\'t shift either lever far enough.';
  }

  // greenfield
  if (victory) {
    return `You built it right from the start and delivered £${bv}K. This is the rarer outcome.`;
  }
  const healthMet = metrics.codeHealth >= victoryConditions.codeHealth;
  if (!healthMet) {
    return 'You hit the number but the foundation cracked. Next quarter starts harder.';
  }
  return 'Even with a clean slate, the trade-offs caught up.';
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- DebriefEngine.test.js`
Expected: All 11 tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/lib/simulation/DebriefEngine.js src/lib/simulation/DebriefEngine.test.js
git commit -m "feat: add generateOutcomeClause for end-game debrief

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 2: Add `generateTradeoffClause` pure function

**Files:**
- Modify: `src/lib/simulation/DebriefEngine.js`
- Modify: `src/lib/simulation/DebriefEngine.test.js`

- [ ] **Step 1: Write the failing tests**

Append to `src/lib/simulation/DebriefEngine.test.js`:

```javascript
describe('DebriefEngine - generateTradeoffClause', () => {
  it('returns null when no trade-off condition matches', () => {
    const state = buildState({ victory: true, victoryType: 'primary' });
    expect(generateTradeoffClause(state)).toBeNull();
  });

  it('startup primary win with healthy code praises sustainable growth', () => {
    const state = buildState({
      victory: true,
      victoryType: 'primary',
      metrics: { ...buildState().metrics, codeHealth: 60, satisfaction: 50, marketPosition: 50 }
    });
    expect(generateTradeoffClause(state)).toBe(
      'Most teams that hit aggressive targets do it by accumulating debt they\'ll pay back at compound interest. You didn\'t.'
    );
  });

  it('any win with crisis code names the fragility', () => {
    const state = buildState({
      victory: true,
      victoryType: 'primary',
      metrics: { ...buildState().metrics, codeHealth: -10 }
    });
    expect(generateTradeoffClause(state)).toBe(
      'The codebase is fragile. Whatever comes next will be harder than this was.'
    );
  });

  it('any win with low satisfaction names the customer disconnect', () => {
    const state = buildState({
      victory: true,
      victoryType: 'primary',
      metrics: { ...buildState().metrics, codeHealth: 50, satisfaction: 15 }
    });
    expect(generateTradeoffClause(state)).toBe('Customers are not on board with what you shipped.');
  });

  it('acquisition with high market position validates the buyer', () => {
    const state = buildState({
      victory: true,
      victoryType: 'acquisition',
      metrics: { ...buildState().metrics, codeHealth: 50, marketPosition: 80 }
    });
    expect(generateTradeoffClause(state)).toBe(
      'The story you sold was real — strong market position, healthy team. The buyer got what they paid for.'
    );
  });

  it('acquisition with low market position names the buyer\'s mistake', () => {
    const state = buildState({
      victory: true,
      victoryType: 'acquisition',
      metrics: { ...buildState().metrics, codeHealth: 50, marketPosition: -10 }
    });
    expect(generateTradeoffClause(state)).toBe(
      'The buyer paid for the brand, not the substance. They will discover this.'
    );
  });

  it('high WIP at end names focus deficit', () => {
    const state = buildState({
      victory: false,
      lossReason: 'timeOut',
      metrics: { ...buildState().metrics, codeHealth: 50 },
      capacityAllocation: { a: 25, b: 25, c: 25, d: 25 }
    });
    expect(generateTradeoffClause(state)).toBe(
      'You spent the last weeks spread across too many things at once. Focus would have closed the gap faster.'
    );
  });

  it('crisis code beats low satisfaction (single clause priority)', () => {
    // Both conditions are true; only one clause should be returned
    const state = buildState({
      victory: true,
      victoryType: 'primary',
      metrics: { ...buildState().metrics, codeHealth: -20, satisfaction: 10 }
    });
    expect(generateTradeoffClause(state)).toBe(
      'The codebase is fragile. Whatever comes next will be harder than this was.'
    );
  });
});
```

Add the import at the top of the test file: `import { generateTradeoffClause } from './DebriefEngine.js';` (or add to the existing import line).

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- DebriefEngine.test.js`
Expected: New tests fail with "generateTradeoffClause is not a function".

- [ ] **Step 3: Implement `generateTradeoffClause`**

Append to `src/lib/simulation/DebriefEngine.js`:

```javascript
/**
 * Produce a conditional trade-off clause based on metric extremes at end of game.
 * Returns null when no condition matches. When multiple conditions are true,
 * priority is: crisis code > low satisfaction > acquisition market position > WIP > sustainable growth praise.
 * @param {object} state - Final game state
 * @returns {string|null} Trade-off clause or null
 */
export function generateTradeoffClause(state) {
  const { victory, victoryType, metrics, capacityAllocation } = state;

  // Crisis code on a win — highest-priority warning
  if (victory && metrics.codeHealth < 0) {
    return 'The codebase is fragile. Whatever comes next will be harder than this was.';
  }

  // Low satisfaction on a win
  if (victory && metrics.satisfaction < 20) {
    return 'Customers are not on board with what you shipped.';
  }

  // Acquisition: market position
  if (victory && victoryType === 'acquisition') {
    if (metrics.marketPosition > 70) {
      return 'The story you sold was real — strong market position, healthy team. The buyer got what they paid for.';
    }
    if (metrics.marketPosition < 0) {
      return 'The buyer paid for the brand, not the substance. They will discover this.';
    }
  }

  // High WIP at end (more applicable on losses but works either way)
  const wipCount = capacityAllocation ? Object.keys(capacityAllocation).length : 0;
  if (wipCount > 3) {
    return 'You spent the last weeks spread across too many things at once. Focus would have closed the gap faster.';
  }

  // Sustainable-growth praise (Startup only)
  if (victory && victoryType === 'primary' && state.scenario === 'startup' && metrics.codeHealth > 50) {
    return 'Most teams that hit aggressive targets do it by accumulating debt they\'ll pay back at compound interest. You didn\'t.';
  }

  return null;
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- DebriefEngine.test.js`
Expected: All tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/lib/simulation/DebriefEngine.js src/lib/simulation/DebriefEngine.test.js
git commit -m "feat: add generateTradeoffClause for metric-driven debrief lines

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 3: Add `generateEventClause` pure function

**Files:**
- Modify: `src/lib/simulation/DebriefEngine.js`
- Modify: `src/lib/simulation/DebriefEngine.test.js`

- [ ] **Step 1: Write the failing tests**

Append to `src/lib/simulation/DebriefEngine.test.js`:

```javascript
describe('DebriefEngine - generateEventClause', () => {
  it('returns null when no notable event pattern is present', () => {
    const state = buildState({
      history: { events: [{ id: 'investorCheckIn', week: 4 }] }
    });
    expect(generateEventClause(state)).toBeNull();
  });

  it('engineering exodus dominates other events', () => {
    const state = buildState({
      history: { events: [
        { id: 'engineeringExodus', week: 7 },
        { id: 'customerChurn', week: 9 }
      ]}
    });
    expect(generateEventClause(state)).toBe(
      'When the engineers walked, the rest of the run got harder. The team votes with their feet before they vote with their words.'
    );
  });

  it('security incident surfaces shortcuts-compound framing', () => {
    const state = buildState({
      history: { events: [{ id: 'securityIncident', week: 8 }] }
    });
    expect(generateEventClause(state)).toBe(
      'The security incident wasn\'t a freak event. It was the codebase telling you the truth about what shortcuts compound into.'
    );
  });

  it('customer churn surfaces leading-indicator framing', () => {
    const state = buildState({
      history: { events: [{ id: 'customerChurn', week: 6 }] }
    });
    expect(generateEventClause(state)).toBe(
      'Delight is a leading indicator of growth. You let it slip and the dashboard caught up.'
    );
  });

  it('big client deal surfaces obligation framing on a win', () => {
    const state = buildState({
      victory: true,
      victoryType: 'primary',
      history: { events: [{ id: 'bigClient', week: 5 }] }
    });
    expect(generateEventClause(state)).toBe(
      'The enterprise deal validated the trajectory. It\'s also a future obligation — large customers expect more, not less.'
    );
  });

  it('down round threat is the warning before funding pulled', () => {
    const state = buildState({
      lossReason: 'fundingPulled',
      history: { events: [{ id: 'downRoundThreat', week: 6 }] }
    });
    expect(generateEventClause(state)).toBe(
      'The down-round threat was a warning, not a punishment. Investors were telling you what they were about to do.'
    );
  });

  it('clean run with no crisis events earns the discipline note', () => {
    const state = buildState({
      victory: true,
      victoryType: 'primary',
      history: { events: [{ id: 'investorCheckIn', week: 4 }, { id: 'investorCheckIn', week: 8 }] }
    });
    expect(generateEventClause(state)).toBe(
      'You navigated the run without a single crisis event. That\'s the discipline most teams don\'t have.'
    );
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- DebriefEngine.test.js`
Expected: New tests fail.

- [ ] **Step 3: Implement `generateEventClause`**

Append to `src/lib/simulation/DebriefEngine.js`:

```javascript
const CRISIS_EVENT_IDS = new Set([
  'engineeringExodus',
  'securityIncident',
  'customerChurn'
]);

/**
 * Produce a conditional event-driven clause based on what happened during the run.
 * Priority order: engineering exodus > security incident > customer churn > down round threat
 * > big client > clean-run discipline note.
 * @param {object} state - Final game state
 * @returns {string|null} Event clause or null
 */
export function generateEventClause(state) {
  const events = state.history?.events ?? [];
  const ids = new Set(events.map(e => e.id));

  if (ids.has('engineeringExodus')) {
    return 'When the engineers walked, the rest of the run got harder. The team votes with their feet before they vote with their words.';
  }
  if (ids.has('securityIncident')) {
    return 'The security incident wasn\'t a freak event. It was the codebase telling you the truth about what shortcuts compound into.';
  }
  if (ids.has('customerChurn')) {
    return 'Delight is a leading indicator of growth. You let it slip and the dashboard caught up.';
  }
  if (ids.has('downRoundThreat')) {
    return 'The down-round threat was a warning, not a punishment. Investors were telling you what they were about to do.';
  }
  if (ids.has('bigClient')) {
    return 'The enterprise deal validated the trajectory. It\'s also a future obligation — large customers expect more, not less.';
  }

  const hadCrisis = events.some(e => CRISIS_EVENT_IDS.has(e.id));
  if (state.victory && !hadCrisis) {
    return 'You navigated the run without a single crisis event. That\'s the discipline most teams don\'t have.';
  }

  return null;
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- DebriefEngine.test.js`
Expected: All tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/lib/simulation/DebriefEngine.js src/lib/simulation/DebriefEngine.test.js
git commit -m "feat: add generateEventClause for event-driven debrief lines

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 4: Add `generateDebrief` composer

**Files:**
- Modify: `src/lib/simulation/DebriefEngine.js`
- Modify: `src/lib/simulation/DebriefEngine.test.js`

- [ ] **Step 1: Write the failing tests**

Append to `src/lib/simulation/DebriefEngine.test.js`:

```javascript
describe('DebriefEngine - generateDebrief', () => {
  it('returns just the outcome clause when neither trade-off nor event clause applies', () => {
    const state = buildState({
      victory: true,
      victoryType: 'primary',
      metrics: { ...buildState().metrics, codeHealth: 50, businessValue: 540 },
      history: { events: [{ id: 'investorCheckIn', week: 4 }] }
    });
    expect(generateDebrief(state)).toBe('You delivered £540K and made the runway.');
  });

  it('joins outcome and trade-off clauses when both apply', () => {
    const state = buildState({
      victory: true,
      victoryType: 'primary',
      metrics: { ...buildState().metrics, codeHealth: -10, businessValue: 540 },
      history: { events: [{ id: 'investorCheckIn', week: 4 }] }
    });
    expect(generateDebrief(state)).toBe(
      'You delivered £540K and made the runway. The codebase is fragile. Whatever comes next will be harder than this was.'
    );
  });

  it('joins outcome and event clauses when trade-off does not apply', () => {
    const state = buildState({
      victory: true,
      victoryType: 'primary',
      metrics: { ...buildState().metrics, codeHealth: 50, businessValue: 540 },
      history: { events: [{ id: 'engineeringExodus', week: 7 }] }
    });
    expect(generateDebrief(state)).toBe(
      'You delivered £540K and made the runway. When the engineers walked, the rest of the run got harder. The team votes with their feet before they vote with their words.'
    );
  });

  it('joins all three clauses when all apply', () => {
    const state = buildState({
      victory: true,
      victoryType: 'primary',
      metrics: { ...buildState().metrics, codeHealth: -10, businessValue: 540 },
      history: { events: [{ id: 'engineeringExodus', week: 7 }] }
    });
    expect(generateDebrief(state)).toBe(
      'You delivered £540K and made the runway. The codebase is fragile. Whatever comes next will be harder than this was. When the engineers walked, the rest of the run got harder. The team votes with their feet before they vote with their words.'
    );
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- DebriefEngine.test.js`
Expected: New tests fail.

- [ ] **Step 3: Implement `generateDebrief`**

Append to `src/lib/simulation/DebriefEngine.js`:

```javascript
/**
 * Compose the full end-game debrief paragraph from up to three conditional clauses.
 * Outcome clause is always present; trade-off and event clauses may be null and are filtered out.
 * @param {object} state - Final game state
 * @returns {string} The full debrief paragraph
 */
export function generateDebrief(state) {
  const clauses = [
    generateOutcomeClause(state),
    generateTradeoffClause(state),
    generateEventClause(state)
  ].filter(Boolean);
  return clauses.join(' ');
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- DebriefEngine.test.js`
Expected: All tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/lib/simulation/DebriefEngine.js src/lib/simulation/DebriefEngine.test.js
git commit -m "feat: add generateDebrief composer for end-game paragraphs

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 5: Create `DebriefScreen.svelte` with scorecard

**Files:**
- Create: `src/lib/components/simulation/DebriefScreen.svelte`

- [ ] **Step 1: Create the component scaffold**

Create `src/lib/components/simulation/DebriefScreen.svelte`:

```svelte
<script>
  import { generateDebrief } from '$lib/simulation/DebriefEngine.js';
  import { getScenario } from '$lib/simulation/ScenarioDefinitions.js';

  export let state;
  export let onPlayAgain = () => {};

  let showDeepDive = false;

  $: scenario = getScenario(state.scenario);
  $: debrief = generateDebrief(state);

  $: outcomeLabel = (() => {
    if (state.victory && state.victoryType === 'acquisition') return 'Acquired';
    if (state.victory) return 'Victory';
    if (state.lossReason === 'fundingPulled') return 'Funding Pulled';
    return 'Time\'s Up';
  })();

  $: outcomeStyle = (() => {
    if (state.victory && state.victoryType === 'acquisition') return 'from-fuchsia-500 to-purple-500';
    if (state.victory) return 'from-emerald-500 to-teal-500';
    return 'from-rose-500 to-red-500';
  })();

  $: crisisCount = (state.history?.events ?? []).filter(e =>
    ['securityIncident', 'customerChurn', 'engineeringExodus'].includes(e.id)
  ).length;

  $: bigClientCount = (state.history?.events ?? []).filter(e => e.id === 'bigClient').length;
</script>

<div class="max-w-3xl mx-auto bg-white border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
  <!-- Outcome banner -->
  <div class="bg-gradient-to-r {outcomeStyle} border-b-4 border-black p-6 text-center">
    <h2 class="text-4xl font-black text-white uppercase">{outcomeLabel}</h2>
    <p class="text-sm font-bold text-white mt-2">Week {state.week} of {state.victoryConditions.weeks}</p>
  </div>

  <!-- Scorecard -->
  <div class="p-6 space-y-4 border-b-4 border-black">
    <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
      <div class="bg-amber-100 border-2 border-black p-3">
        <div class="text-xs font-bold text-amber-950 uppercase mb-1">Business Value</div>
        <div class="text-2xl font-black text-black">£{state.metrics.businessValue}K</div>
        <div class="text-xs font-bold text-gray-700">target £{state.victoryConditions.businessValue}K</div>
      </div>
      <div class="bg-emerald-100 border-2 border-black p-3">
        <div class="text-xs font-bold text-emerald-950 uppercase mb-1">Code Health</div>
        <div class="text-2xl font-black text-black">{state.metrics.codeHealth}</div>
      </div>
      <div class="bg-rose-100 border-2 border-black p-3">
        <div class="text-xs font-bold text-rose-950 uppercase mb-1">Satisfaction</div>
        <div class="text-2xl font-black text-black">{state.metrics.satisfaction}</div>
      </div>
      <div class="bg-violet-100 border-2 border-black p-3">
        <div class="text-xs font-bold text-violet-950 uppercase mb-1">Market Position</div>
        <div class="text-2xl font-black text-black">{state.metrics.marketPosition}</div>
      </div>
      {#if scenario.mechanics?.investorConfidence}
        <div class="bg-fuchsia-100 border-2 border-black p-3">
          <div class="text-xs font-bold text-fuchsia-950 uppercase mb-1">Investor Confidence</div>
          <div class="text-2xl font-black text-black">{state.metrics.investorConfidence}</div>
        </div>
      {/if}
    </div>
    <div class="text-sm font-bold text-gray-700">
      {crisisCount} crisis {crisisCount === 1 ? 'event' : 'events'}
      {#if bigClientCount > 0}, {bigClientCount} big-client {bigClientCount === 1 ? 'deal' : 'deals'}{/if}
      across the run.
    </div>
  </div>
</div>
```

- [ ] **Step 2: Verify dev server compiles**

Add a temporary import in `src/routes/+page.svelte` script block (top of file):

```javascript
import DebriefScreen from '$lib/components/simulation/DebriefScreen.svelte';
```

Run: `npx vite build 2>&1 | tail -5`
Expected: Build succeeds with no errors.

Remove the temporary import once the build passes (it will be added properly in Task 8).

- [ ] **Step 3: Commit**

```bash
git add src/lib/components/simulation/DebriefScreen.svelte
git commit -m "feat: add DebriefScreen component scaffold with scorecard

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 6: Render debrief paragraph in `DebriefScreen`

**Files:**
- Modify: `src/lib/components/simulation/DebriefScreen.svelte`

- [ ] **Step 1: Add debrief section below scorecard**

In `DebriefScreen.svelte`, after the scorecard `</div>` closing tag and before the outer wrapper closing tag, add:

```svelte
  <!-- Debrief paragraph -->
  <div class="p-6 space-y-4 border-b-4 border-black bg-amber-50">
    <h3 class="text-lg font-black text-black uppercase">What Happened</h3>
    <p class="text-base font-bold text-gray-800 leading-relaxed">
      {debrief}
    </p>
  </div>
```

- [ ] **Step 2: Verify build**

Run: `npx vite build 2>&1 | tail -5`
Expected: Build succeeds.

- [ ] **Step 3: Commit**

```bash
git add src/lib/components/simulation/DebriefScreen.svelte
git commit -m "feat: render contextual debrief paragraph below scorecard

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 7: Add "Read more" expander with restored didactic content

**Files:**
- Modify: `src/lib/components/simulation/DebriefScreen.svelte`

- [ ] **Step 1: Add the expander section**

In `DebriefScreen.svelte`, after the debrief `</div>` and before the outer wrapper close, add:

```svelte
  <!-- Read more -->
  <div class="p-6 border-b-4 border-black">
    <button
      on:click={() => (showDeepDive = !showDeepDive)}
      class="w-full px-4 py-3 bg-gradient-to-r from-amber-200 to-yellow-300 border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:from-amber-300 hover:to-yellow-400 font-black uppercase text-sm flex justify-between items-center"
    >
      <span>Read more about the patterns this game models</span>
      <span class="text-xl">{showDeepDive ? '−' : '+'}</span>
    </button>

    {#if showDeepDive}
      <div class="mt-4 space-y-4">
        <!-- Strategy patterns -->
        <section class="bg-violet-50 border-2 border-black p-4">
          <h4 class="text-base font-black text-black mb-3 uppercase">Strategy patterns</h4>
          <ul class="text-sm font-bold text-gray-700 space-y-2 leading-relaxed list-disc list-inside">
            <li>Code health below zero pulls capacity down with it. Recovery costs more weeks than prevention.</li>
            <li>Bugs in features compound. Fix early — the cost only goes up.</li>
            <li>Improvement weeks feel slow but pay back over many feature weeks.</li>
            <li>Work in progress above one or two items costs more than it adds.</li>
            <li>Opportunity deadlines are real losses, not just forgone gains.</li>
            <li>Pure feature delivery and pure improvement both fail. Balance is the only sustainable strategy.</li>
          </ul>
        </section>

        <!-- Real World: Improving Your Team -->
        <section class="bg-gradient-to-br from-amber-100 to-yellow-100 border-4 border-black p-5">
          <h4 class="text-lg font-black text-black mb-4 uppercase">Real world — improving your team</h4>

          <div class="space-y-4">
            <div>
              <h5 class="text-base font-black text-black mb-2">Improve flow efficiency</h5>
              <ul class="text-sm font-bold text-gray-700 space-y-1 leading-relaxed list-disc list-inside ml-2">
                <li><strong>Reduce WIP limits:</strong> limit work in progress per team (Kanban principle).</li>
                <li><strong>Minimise interruptions:</strong> create focus blocks, batch meetings.</li>
                <li><strong>Automate testing:</strong> fast CI/CD pipelines catch issues early.</li>
                <li><strong>Remove blockers quickly:</strong> daily standups to identify and resolve impediments.</li>
                <li><strong>Improve onboarding:</strong> reduce ramp-up time for new engineers.</li>
              </ul>
            </div>

            <div>
              <h5 class="text-base font-black text-black mb-2">Improve code health</h5>
              <ul class="text-sm font-bold text-gray-700 space-y-1 leading-relaxed list-disc list-inside ml-2">
                <li><strong>Pair programming:</strong> share knowledge, catch bugs early, improve design.</li>
                <li><strong>Code reviews:</strong> enforce standards, spread knowledge, maintain quality.</li>
                <li><strong>Refactor regularly:</strong> small improvements compound; don't wait for the big-bang rewrite.</li>
                <li><strong>Write tests first (TDD):</strong> better design, confidence to change code.</li>
                <li><strong>Monitor technical debt:</strong> track code metrics, prioritise improvements.</li>
                <li><strong>Document decisions:</strong> ADRs prevent confusion later.</li>
              </ul>
            </div>

            <div>
              <h5 class="text-base font-black text-black mb-2">Balance features and quality</h5>
              <ul class="text-sm font-bold text-gray-700 space-y-1 leading-relaxed list-disc list-inside ml-2">
                <li><strong>Reserve capacity for improvements:</strong> roughly twenty per cent each iteration is a common heuristic.</li>
                <li><strong>Make improvements visible:</strong> on the same board as features, not "extra work".</li>
                <li><strong>Measure velocity impact:</strong> show leadership how debt slows delivery.</li>
                <li><strong>Scout rule:</strong> leave code better than you found it on every change.</li>
                <li><strong>Architectural spikes:</strong> invest upfront in critical technical decisions.</li>
              </ul>
            </div>

            <div>
              <h5 class="text-base font-black text-black mb-2">Measure what matters</h5>
              <ul class="text-sm font-bold text-gray-700 space-y-1 leading-relaxed list-disc list-inside ml-2">
                <li><strong>DORA metrics:</strong> deployment frequency, lead time, MTTR, change failure rate.</li>
                <li><strong>Cycle time:</strong> from code start to production. Aim to reduce.</li>
                <li><strong>Bug escape rate:</strong> bugs reaching production versus caught in dev.</li>
                <li><strong>Team happiness:</strong> survey regularly. Unhappy teams produce poor code.</li>
                <li><strong>Code coverage:</strong> not perfect, but trends show investment in quality.</li>
              </ul>
            </div>

            <div>
              <h5 class="text-base font-black text-black mb-2">Cultural practices</h5>
              <ul class="text-sm font-bold text-gray-700 space-y-1 leading-relaxed list-disc list-inside ml-2">
                <li><strong>Blameless retrospectives:</strong> learn from incidents without punishment.</li>
                <li><strong>Psychological safety:</strong> team members admit mistakes and ask questions.</li>
                <li><strong>Celebrate refactoring:</strong> recognise improvements, not just features.</li>
                <li><strong>Educate stakeholders:</strong> help leadership understand debt's business impact.</li>
                <li><strong>Senior engineers mentor:</strong> level up the whole team, compound knowledge.</li>
              </ul>
            </div>
          </div>
        </section>

        <!-- Key Insight -->
        <section class="bg-white border-4 border-black p-5">
          <p class="text-base font-black text-gray-800 leading-relaxed">
            <strong>Key insight.</strong> Technical debt isn't just a code problem — it's a business problem. Slow delivery, bugs, and team attrition all hurt the bottom line. Frame quality improvements as business investments, not "nice to haves".
          </p>
        </section>
      </div>
    {/if}
  </div>
```

- [ ] **Step 2: Add the Play Again button at the bottom**

After the read-more `</div>` closing tag and before the outer wrapper close, add:

```svelte
  <!-- Play Again -->
  <div class="p-6">
    <button
      on:click={onPlayAgain}
      class="w-full px-6 py-4 bg-gradient-to-r from-blue-500 to-indigo-500 text-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:from-blue-600 hover:to-indigo-600 font-black uppercase text-lg"
    >
      Play Again
    </button>
  </div>
```

- [ ] **Step 3: Verify build**

Run: `npx vite build 2>&1 | tail -5`
Expected: Build succeeds.

- [ ] **Step 4: Commit**

```bash
git add src/lib/components/simulation/DebriefScreen.svelte
git commit -m "feat: add Read more expander with restored didactic content

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 8: Wire `DebriefScreen` into `+page.svelte`

**Files:**
- Modify: `src/routes/+page.svelte`

- [ ] **Step 1: Import the component**

In `src/routes/+page.svelte` script block, add the import alongside other component imports:

```javascript
import DebriefScreen from '../lib/components/simulation/DebriefScreen.svelte';
```

(Match the existing import style — relative path or `$lib` alias, whichever is in use.)

- [ ] **Step 2: Replace the inline game-over block**

Find the existing game-over rendering. Look for the `{:else if isGameOver}` or equivalent branch in the main `{#if showSetup} ... {:else if ...} ... {/if}` chain. The block currently shows the simple "Victory!" / "Time's Up!" / "Acquired!" / "Funding Pulled" copy added in commit `901e404`.

Replace the entire game-over rendering block with a single `<DebriefScreen>` invocation:

```svelte
{:else if isGameOver}
  <DebriefScreen state={game} onPlayAgain={restartGame} />
```

The `restartGame` (or equivalently named) function already exists in the page script. If the existing function name is different, use that name.

Read the file first to confirm the structure and the exact name of the restart handler.

- [ ] **Step 3: Run all tests**

Run: `npm test 2>&1 | tail -8`
Expected: All tests pass.

- [ ] **Step 4: Verify build**

Run: `npx vite build 2>&1 | tail -5`
Expected: Build succeeds.

- [ ] **Step 5: Commit**

```bash
git add src/routes/+page.svelte
git commit -m "feat: replace inline game-over block with DebriefScreen

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 9: Manual visual verification

**Files:** None — verification only.

- [ ] **Step 1: Run dev server**

```bash
npm run dev
```

- [ ] **Step 2: Verify each scenario's outcomes**

Play through (or short-cut via the dev console using `gameStore.update`) each of these:

- Startup primary win → expect "You delivered £NNNK and made the runway." plus any conditional clauses
- Startup acquisition win → expect "Acquired. The buyer paid for the trajectory you built."
- Startup funding-pulled loss → expect "Funding pulled. Investors lost confidence before you could deliver."
- Startup time-out → expect "You ran out of weeks before you ran out of ideas."
- Legacy primary win → expect "You modernised the system and shipped £NNNK of value alongside."
- Greenfield primary win → expect "You built it right from the start..."

For each, confirm:
- Outcome banner colour matches outcome type (fuchsia for acquisition, green for primary win, red for loss)
- Scorecard shows the right metrics including investor confidence on Startup
- Debrief paragraph reads sensibly (not awkward concatenation)
- "Read more" expander opens and closes
- The didactic content inside the expander renders without layout breaks

- [ ] **Step 3: Verify no regressions in main flow**

Confirm the rest of the game (scenario select, weekly play, modals) still works — no white-screen on game over.

- [ ] **Step 4: Tune copy if needed**

If any debrief sentence reads awkwardly when concatenated, adjust copy in `DebriefEngine.js`. Keep changes small. Re-run tests after each adjustment.

- [ ] **Step 5: Commit any tuning changes**

```bash
git add src/lib/simulation/DebriefEngine.js src/lib/simulation/DebriefEngine.test.js
git commit -m "tune: adjust debrief copy after visual verification

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

If no tuning was needed, skip this step.

---

## Summary

After all tasks:

- Pure-function debrief engine produces a context-aware paragraph from final game state
- Scorecard shows the headline metrics for the player's run, including investor confidence on Startup
- Contextual debrief surfaces the lesson the player just lived through
- Read more expander restores the strategy patterns, real-world checklist, and key insight that were removed from the help modal
- All three scenarios benefit from the same three-layer screen
- Existing tests continue to pass; new tests cover all twelve outcome variants and conditional clauses

**Estimated implementation time:** 2–3 hours for tasks 1–8, plus 30–60 minutes of manual verification in task 9.
