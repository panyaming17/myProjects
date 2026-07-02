<script setup lang="ts">
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';

const router = useRouter();
const authStore = useAuthStore();

const languages = [
  { code: 'en', name: 'English', nameZh: '英语', flag: '🇬🇧', description: '全球通用语言，商务旅行必备' },
  { code: 'ja', name: '日本語', nameZh: '日语', flag: '🇯🇵', description: '动漫、文化、旅游热门语种' },
  { code: 'ko', name: '한국어', nameZh: '韩语', flag: '🇰🇷', description: 'K-pop、韩剧、美食文化' },
  { code: 'fr', name: 'Français', nameZh: '法语', flag: '🇫🇷', description: '浪漫之都的语言，联合国工作语言' },
  { code: 'es', name: 'Español', nameZh: '西班牙语', flag: '🇪🇸', description: '世界第二大母语，拉美文化钥匙' },
];

function handleSelectLanguage(lang: typeof languages[0]): void {
  if (!authStore.isAuthenticated) {
    router.push({ name: 'login', query: { redirect: `/select-level/${lang.code}` } });
  } else {
    router.push({ name: 'selectLevel', params: { languageCode: lang.code } });
  }
}
</script>

<template>
  <div class="home-page">
    <!-- Hero section -->
    <section class="hero">
      <h1 class="hero-title">🌐 AI 多语种外语私教</h1>
      <p class="hero-subtitle">
        从零开始，AI 一对一循序渐进带你掌握一门外语。<br />
        发音 → 词汇 → 语法 → 对话 → 测试，完整学习闭环。
      </p>
    </section>

    <!-- Language selection -->
    <section class="language-section">
      <h2 class="section-title">选择你要学习的语言</h2>
      <div class="language-grid">
        <div
          v-for="lang in languages"
          :key="lang.code"
          class="language-card"
          @click="handleSelectLanguage(lang)"
        >
          <span class="lang-flag">{{ lang.flag }}</span>
          <h3 class="lang-name">{{ lang.name }}</h3>
          <p class="lang-zh">{{ lang.nameZh }}</p>
          <p class="lang-desc">{{ lang.description }}</p>
          <button class="btn-start">开始学习 →</button>
        </div>
      </div>
    </section>

    <!-- Features -->
    <section class="features">
      <h2 class="section-title">为什么选择 AI 私教？</h2>
      <div class="feature-grid">
        <div class="feature-card">
          <span class="feature-icon">🤖</span>
          <h3>AI 一对一教学</h3>
          <p>AI 老师全程主动教学、纠错、鼓励，像真人私教一样</p>
        </div>
        <div class="feature-card">
          <span class="feature-icon">🎯</span>
          <h3>循序渐进路径</h3>
          <p>固定学习路径，从发音到对话，一步一步稳扎稳打</p>
        </div>
        <div class="feature-card">
          <span class="feature-icon">🎤</span>
          <h3>智能语音纠音</h3>
          <p>AI 精准识别发音问题，逐音节打分纠正</p>
        </div>
        <div class="feature-card">
          <span class="feature-icon">💬</span>
          <h3>情景对话实战</h3>
          <p>餐厅、机场、面试... 真实场景 AI 角色扮演</p>
        </div>
        <div class="feature-card">
          <span class="feature-icon">📝</span>
          <h3>自动测试巩固</h3>
          <p>AI 出题 + AI 批改 + 薄弱点分析，精准复习</p>
        </div>
        <div class="feature-card">
          <span class="feature-icon">🌍</span>
          <h3>多语种支持</h3>
          <p>英日韩法西 5 种语言，学你想学的</p>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.home-page {
  max-width: 960px;
  margin: 0 auto;
}

.hero {
  text-align: center;
  padding: 48px 0 32px;
}

.hero-title {
  font-size: 36px;
  font-weight: 800;
  color: #1a1a2e;
  margin-bottom: 12px;
}

.hero-subtitle {
  font-size: 16px;
  color: #6b7280;
  line-height: 1.8;
}

.section-title {
  font-size: 22px;
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 24px;
  text-align: center;
}

.language-section {
  padding: 32px 0;
}

.language-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.language-card {
  background: #fff;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  padding: 24px;
  cursor: pointer;
  transition: all 0.25s;
  text-align: center;
}

.language-card:hover {
  border-color: #3b82f6;
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(59, 130, 246, 0.15);
}

.lang-flag { font-size: 40px; display: block; margin-bottom: 8px; }
.lang-name { font-size: 18px; font-weight: 700; color: #1a1a2e; margin-bottom: 4px; }
.lang-zh { font-size: 14px; color: #6b7280; margin-bottom: 8px; }
.lang-desc { font-size: 13px; color: #9ca3af; margin-bottom: 16px; }

.btn-start {
  background: #3b82f6;
  color: #fff;
  border: none;
  padding: 8px 24px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-start:hover { background: #2563eb; }

.features {
  padding: 32px 0 48px;
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.feature-card {
  background: #f8fafc;
  border-radius: 12px;
  padding: 24px;
  text-align: center;
}

.feature-icon { font-size: 32px; display: block; margin-bottom: 12px; }
.feature-card h3 { font-size: 16px; font-weight: 600; color: #1a1a2e; margin-bottom: 8px; }
.feature-card p { font-size: 13px; color: #6b7280; line-height: 1.6; }
</style>
