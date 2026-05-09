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

  <!-- Debrief paragraph -->
  <div class="p-6 space-y-4 border-b-4 border-black bg-amber-50">
    <h3 class="text-lg font-black text-black uppercase">What Happened</h3>
    <p class="text-base font-bold text-gray-800 leading-relaxed">
      {debrief}
    </p>
  </div>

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

  <!-- Play Again -->
  <div class="p-6">
    <button
      on:click={onPlayAgain}
      class="w-full px-6 py-4 bg-gradient-to-r from-blue-500 to-indigo-500 text-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:from-blue-600 hover:to-indigo-600 font-black uppercase text-lg"
    >
      Play Again
    </button>
  </div>
</div>
