<script>
  import { createEventDispatcher } from 'svelte';

  export let show = false;

  const dispatch = createEventDispatcher();

  function close() {
    dispatch('close');
  }
</script>

{#if show}
  <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" on:click={close}>
    <div class="bg-white border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] max-w-3xl max-h-[90vh] overflow-y-auto" on:click|stopPropagation>
      <!-- Header -->
      <div class="bg-gradient-to-r from-violet-500 to-purple-500 border-b-4 border-black p-6">
        <div class="flex justify-between items-center">
          <h2 class="text-3xl font-black text-white uppercase">How to Play</h2>
          <button on:click={close} class="text-white hover:text-gray-200 text-4xl font-black leading-none">&times;</button>
        </div>
      </div>

      <!-- Content -->
      <div class="p-6 space-y-6">
        <!-- Goal -->
        <section>
          <h3 class="text-2xl font-black text-black mb-3 uppercase">🎯 Goal</h3>
          <p class="text-base font-bold text-gray-700 leading-relaxed">
            Balance delivering features for business value with maintaining code quality. Meet your scenario's victory conditions before time runs out!
          </p>
        </section>

        <!-- Flow Efficiency -->
        <section class="bg-blue-50 border-2 border-black p-4">
          <h3 class="text-xl font-black text-black mb-3 uppercase">⚡ Flow Efficiency</h3>
          <p class="text-sm font-bold text-gray-700 leading-relaxed">
            Healthy code lets your team focus on new work. Unhealthy code drags time into rework, firefighting, and bug-chasing. Your weekly capacity is base capacity scaled by how much of it actually reaches new work — so code health is a capacity multiplier, not just a quality measure. At maximum code health your team operates at full strength; in deep crisis, capacity drops to roughly a quarter.
          </p>
        </section>

        <!-- Gameplay Loop -->
        <section>
          <h3 class="text-xl font-black text-black mb-3 uppercase">🔄 Each Week</h3>
          <ol class="space-y-2 text-sm font-bold text-gray-700 leading-relaxed list-decimal list-inside">
            <li><strong>Start features or improvements</strong> - Choose what to work on</li>
            <li><strong>Allocate capacity</strong> - Use sliders to assign team effort</li>
            <li><strong>End week</strong> - See results and new opportunities</li>
            <li><strong>Repeat</strong> - Balance speed with quality!</li>
          </ol>
        </section>

        <!-- Features vs Improvements -->
        <section>
          <h3 class="text-xl font-black text-black mb-3 uppercase">⚔️ Features vs Improvements</h3>
          <div class="grid grid-cols-2 gap-3">
            <div class="bg-gradient-to-br from-sky-300 to-cyan-400 border-2 border-black p-3">
              <h4 class="font-black text-black mb-2 text-sm uppercase">🎯 Features</h4>
              <ul class="text-xs font-bold text-black space-y-1 leading-tight">
                <li>+ Add business value</li>
                <li>+ Increase satisfaction (if no bugs)</li>
                <li>- Degrade code health</li>
                <li>- Risk bugs if code health is low</li>
              </ul>
            </div>
            <div class="bg-gradient-to-br from-emerald-300 to-teal-400 border-2 border-black p-3">
              <h4 class="font-black text-black mb-2 text-sm uppercase">🔧 Improvements</h4>
              <ul class="text-xs font-bold text-black space-y-1 leading-tight">
                <li>+ Improve code health</li>
                <li>+ May increase capacity</li>
                <li>+ Increase satisfaction</li>
                <li>- Take time away from features</li>
              </ul>
            </div>
          </div>
        </section>

        <!-- Context Switching -->
        <section class="bg-yellow-50 border-2 border-black p-4">
          <h3 class="text-xl font-black text-black mb-3 uppercase">🔀 Context Switching</h3>
          <p class="text-sm font-bold text-gray-700 leading-relaxed">
            Splitting your team across many things at once costs more than it looks. Each additional active item drops the efficiency of the whole team. Fewer parallel items, faster delivery overall.
          </p>
        </section>

        <!-- Events -->
        <section>
          <h3 class="text-xl font-black text-black mb-3 uppercase">⚡ Events</h3>
          <p class="text-sm font-bold text-gray-700 mb-2 leading-relaxed">
            Your decisions trigger events that can help or hurt:
          </p>
          <ul class="text-xs font-bold text-gray-700 space-y-2 leading-relaxed">
            <li class="bg-red-100 border-2 border-black p-2">
              <strong>🚨 Security Incident:</strong> Forces an emergency fix that blocks all other work
            </li>
            <li class="bg-red-100 border-2 border-black p-2">
              <strong>💔 Customer Churn:</strong> Lose business value and market position
            </li>
            <li class="bg-red-100 border-2 border-black p-2">
              <strong>🏃 Engineering Exodus:</strong> Engineers quit, lose capacity
            </li>
            <li class="bg-green-100 border-2 border-black p-2">
              <strong>✨ Big Client:</strong> Unlock high-value enterprise deal
            </li>
          </ul>
        </section>

        <!-- Closing note -->
        <section class="bg-violet-50 border-2 border-black p-4">
          <p class="text-sm font-bold text-gray-700 leading-relaxed">
            There is no single right strategy. What works for the Startup may sink the Legacy System. Read the metrics, watch the events, and find the moves your scenario rewards. Some practices keep paying off after they complete; their effect surfaces in the game header.
          </p>
        </section>
      </div>

      <!-- Footer -->
      <div class="border-t-4 border-black p-4 bg-gray-100">
        <button
          on:click={close}
          class="w-full px-6 py-3 bg-gradient-to-r from-violet-500 to-purple-500 text-white border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:from-violet-600 hover:to-purple-600 transition-colors font-black uppercase"
        >
          Got It!
        </button>
      </div>
    </div>
  </div>
{/if}
