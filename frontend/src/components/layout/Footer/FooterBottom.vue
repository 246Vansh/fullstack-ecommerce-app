<template>
  <div class="border-t border-white/10 py-8">
    <p class="text-center text-sm text-white/60 sm:text-left">
      © {{ year }} {{ APP_CONFIG.appName }}. All rights reserved.
    </p>
  </div>
</template>

<script setup>
import { APP_CONFIG } from "@/config";

const year = new Date().getFullYear();
</script>
