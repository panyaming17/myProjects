<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import DefaultLayout from '@/layouts/DefaultLayout.vue';
import LearningLayout from '@/layouts/LearningLayout.vue';
import FullscreenLayout from '@/layouts/FullscreenLayout.vue';

const route = useRoute();

const layout = computed(() => {
  const layoutName = route.meta.layout as string | undefined;
  switch (layoutName) {
    case 'learning': return LearningLayout;
    case 'fullscreen': return FullscreenLayout;
    default: return DefaultLayout;
  }
});
</script>

<template>
  <component :is="layout">
    <router-view />
  </component>
</template>
