<template>
  <div class="fullscreen-layout">
    <slot />
  </div>
</template>

<style scoped>
.fullscreen-layout {
  height: 100vh;
  width: 100vw;
  display: flex;
  background: #fff;
}
</style>
