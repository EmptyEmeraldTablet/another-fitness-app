<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const password = ref('')
const rememberMe = ref(false)
const error = ref('')
const isLoading = ref(false)

async function handleLogin() {
  if (!password.value) {
    error.value = '请输入密码'
    return
  }

  isLoading.value = true
  error.value = ''

  const success = await authStore.login(password.value, rememberMe.value)
  
  if (success) {
    router.push('/')
  } else {
    error.value = authStore.error || '登录失败'
  }
  
  isLoading.value = false
}
</script>

<template>
  <div class="min-h-screen bg-deep-black flex items-center justify-center p-4 relative overflow-hidden">
    <div class="absolute inset-0 bg-[linear-gradient(rgba(0,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,255,0.03)_1px,transparent_1px)] bg-[size:50px_50px]"></div>
    <div class="w-full max-w-md relative z-10">
      <div class="bg-deep-gray border-2 border-cyber-cyan/30 shadow-glow-cyan p-8">
        <div class="text-center mb-8">
          <div class="text-5xl mb-4">💪</div>
          <h1 class="text-2xl font-bold text-cyber-cyan font-mono">运动追踪系统</h1>
          <p class="text-cyber-cyan/60 mt-2 font-mono">[ TRACK YOUR PROGRESS ]</p>
        </div>

        <form @submit.prevent="handleLogin" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-cyber-cyan mb-2 font-mono">ACCESS CODE</label>
            <input
              v-model="password"
              type="password"
              placeholder="ENTER PASSWORD"
              class="w-full px-4 py-3 border-2 border-cyber-cyan/30 bg-deep-black text-cyber-cyan placeholder-cyber-cyan/30 focus:border-cyber-cyan focus:shadow-glow-cyan outline-none font-mono transition-all"
              @input="error = ''"
            />
          </div>

          <div class="flex items-center gap-2">
            <input
              v-model="rememberMe"
              type="checkbox"
              id="remember"
              class="w-4 h-4 border-2 border-cyber-cyan/50 bg-transparent checked:bg-cyber-cyan"
            />
            <label for="remember" class="text-sm text-cyber-cyan/70 font-mono">REMEMBER SESSION</label>
          </div>

          <div v-if="error" class="p-3 bg-deep-black border-2 border-cyber-orange text-cyber-orange text-sm font-mono">
            [ ERROR ] {{ error }}
          </div>

          <button
            type="submit"
            :disabled="isLoading"
            class="w-full py-3 px-6 bg-transparent border-2 border-cyber-cyan text-cyber-cyan font-mono font-bold hover:bg-cyber-cyan hover:text-black transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-glow-cyan"
          >
            {{ isLoading ? '[ CONNECTING... ]' : '[ ENTER SYSTEM ]' }}
          </button>
        </form>

        <div class="mt-6 text-center text-sm text-cyber-cyan/40 font-mono">
          <p>FITNESS TRACKING SYSTEM v2.0</p>
        </div>
      </div>
    </div>
  </div>
</template>
