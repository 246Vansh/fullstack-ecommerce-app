<script setup>
import { computed } from "vue";
import { RouterLink } from "vue-router";
import { APP_CONFIG } from "@/config";
import { footerNavigation } from "@/constants/navigation";

// Sections without links (pages that do not exist yet) are not rendered.
const sections = computed(() => footerNavigation.filter((section) => section.links.length));

// Full class names so Tailwind can find them; one column per visible section.
const COLUMN_CLASSES = {
  1: "sm:grid-cols-1",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "sm:grid-cols-4",
};
const columnClass = computed(() => COLUMN_CLASSES[Math.min(sections.value.length, 4)] ?? "");
</script>

<template>
  <div class="grid gap-12 py-14 sm:py-16 lg:grid-cols-12 lg:gap-8">
    <div class="lg:col-span-4 xl:col-span-5">
      <RouterLink
        :to="{ name: 'home' }"
        class="inline-block rounded-md text-xl font-semibold tracking-tight text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
      >
        {{ APP_CONFIG.appName }}
      </RouterLink>
      <p class="mt-4 max-w-sm text-sm leading-6 text-white/70">
        Shop clothing, shoes, accessories and more from well-known brands,
        with secure checkout and order tracking in your account.
      </p>
    </div>

    <nav
      v-if="sections.length"
      aria-label="Footer"
      :class="['grid grid-cols-2 gap-x-8 gap-y-10 lg:col-span-8 lg:col-start-5 xl:col-span-7 xl:col-start-6', columnClass]"
    >
      <div v-for="section in sections" :key="section.id">
        <h3 class="text-xs font-semibold uppercase tracking-widest text-brand-soft lg:whitespace-nowrap">
          {{ section.title }}
        </h3>
        <ul role="list" class="mt-5 space-y-1">
          <li v-for="link in section.links" :key="link.name">
            <RouterLink
              :to="link.to"
              class="inline-block rounded-sm py-1.5 text-sm text-white/70 transition-colors duration-200 hover:text-white focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {{ link.name }}
            </RouterLink>
          </li>
        </ul>
      </div>
    </nav>
  </div>
</template>
