<script setup lang="ts">
/**
 * A pretend card form. The values stay in these inputs: no ref, no event, no `name`, so nothing else on the page can
 * read or send them by accident. The number is a well-known test number that can't be charged.
 */
</script>

<template>
  <fieldset class="card p-4 sm:p-5">
    <legend class="sr-only">Payment</legend>
    <h2 class="text-xl font-bold">Payment</h2>
    <p class="mt-2 rounded-control border border-accent bg-accent/15 px-3 py-2 text-sm">
      <strong>This is a demo. Nobody is charged.</strong> Please don't enter a real card. Whatever
      is typed here never leaves your browser.
    </p>
    <div class="mt-4 grid grid-cols-2 gap-3">
      <label class="col-span-2 text-sm font-semibold">
        Card number
        <input
          value="4242 4242 4242 4242"
          required
          inputmode="numeric"
          autocomplete="off"
          maxlength="23"
          class="field mt-1"
        />
      </label>
      <label class="text-sm font-semibold">
        Expires
        <input value="12 / 34" required autocomplete="off" maxlength="7" class="field mt-1" />
      </label>
      <label class="text-sm font-semibold">
        Security code
        <input
          value="123"
          required
          inputmode="numeric"
          autocomplete="off"
          maxlength="4"
          class="field mt-1"
        />
      </label>
    </div>
  </fieldset>
</template>
