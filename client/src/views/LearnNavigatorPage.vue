<script setup lang="ts">
// Placeholder - Smart redirect to current lesson
import { useRoute, useRouter } from 'vue-router';
import { onMounted } from 'vue';
const route = useRoute();
const router = useRouter();

onMounted(() => {
  // TODO: Query current lesson and redirect
  // For now, go to course detail
  router.replace({ name: 'courseDetail', params: { id: route.params.id } });
});
</script>

<template>
  <div class="page"><p>Redirecting to your current lesson...</p></div>
</template>
