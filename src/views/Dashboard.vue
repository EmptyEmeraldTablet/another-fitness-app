<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useWorkoutsStore } from '@/stores/workouts'
import { useAuthStore } from '@/stores/auth'
import WorkoutList from '@/components/WorkoutList.vue'
import WorkoutForm from '@/components/WorkoutForm.vue'
import type { Workout, CreateWorkoutDto, UpdateWorkoutDto } from '@/services/types'
import { WORKOUT_TYPES } from '@/services/types'
import { formatDate, formatDuration, calculateCalories, getMonthStart, getMonthEnd } from '@/utils/date'

const workoutsStore = useWorkoutsStore()
const authStore = useAuthStore()

const showForm = ref(false)
const editingWorkout = ref<Workout | null>(null)
const showStats = ref(true)

const stats = computed(() => {
  const workouts = workoutsStore.workouts
  const thisMonth = workouts.filter(w => {
    const date = new Date(w.date)
    const now = new Date()
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
  })
  
  const totalDuration = thisMonth.reduce((sum, w) => sum + w.duration, 0)
  const totalCalories = thisMonth.reduce((sum, w) => sum + (w.calories || calculateCalories(w.type, w.duration, w.intensity)), 0)
  const avgIntensity = thisMonth.length > 0 
    ? Math.round(thisMonth.reduce((sum, w) => sum + w.intensity, 0) / thisMonth.length * 10) / 10 
    : 0

  return {
    workouts: thisMonth.length,
    duration: totalDuration,
    calories: totalCalories,
    avgIntensity,
    activeDays: new Set(thisMonth.map(w => w.date)).size,
  }
})

const monthCalendar = computed(() => {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()
  
  // 获取本月第一天和最后一天
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  
  // 获取第一天是星期几（0=周日）
  const firstDayOfWeek = firstDay.getDay()
  
  // 创建日历数组
  const calendar: Array<{
    date: number | null
    fullDate: string | null
    duration: number
    workoutCount: number
    hasWorkout: boolean
  }> = []
  
  // 填充前面的空白
  for (let i = 0; i < firstDayOfWeek; i++) {
    calendar.push({ date: null, fullDate: null, duration: 0, workoutCount: 0, hasWorkout: false })
  }
  
  // 创建日期-运动的映射
  const workoutsByDate: Record<string, { duration: number; count: number }> = {}
  workoutsStore.workouts.forEach(w => {
    const date = w.date.split('T')[0]
    if (!workoutsByDate[date]) {
      workoutsByDate[date] = { duration: 0, count: 0 }
    }
    workoutsByDate[date].duration += w.duration
    workoutsByDate[date].count += 1
  })
  
  // 填充本月的日期
  for (let day = 1; day <= lastDay.getDate(); day++) {
    const fullDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    const workout = workoutsByDate[fullDate] || { duration: 0, count: 0 }
    calendar.push({
      date: day,
      fullDate,
      duration: workout.duration,
      workoutCount: workout.count,
      hasWorkout: workout.count > 0
    })
  }
  
  return calendar
})

const maxMonthDuration = computed(() => {
  const durations = monthCalendar.value.map(d => d.duration)
  return Math.max(...durations, 1)
})

const getIntensityColor = (duration: number) => {
  if (duration === 0) return 'border-cyber-cyan/10'
  const ratio = duration / maxMonthDuration.value
  if (ratio < 0.25) return 'border-cyber-blue/40 bg-cyber-blue/20'
  if (ratio < 0.5) return 'border-cyber-cyan/50 bg-cyber-cyan/20'
  if (ratio < 0.75) return 'border-cyber-cyan/70 bg-cyber-cyan/30'
  return 'border-cyber-cyan bg-cyber-cyan/50'
}

const typeDistribution = computed(() => {
  const counts: Record<string, number> = {}
  workoutsStore.workouts.forEach(w => {
    counts[w.type] = (counts[w.type] || 0) + 1
  })
  
  return WORKOUT_TYPES
    .map(t => ({ ...t, count: counts[t.id] || 0 }))
    .filter(t => t.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
})

onMounted(() => {
  workoutsStore.fetchWorkouts({
    start: getMonthStart(new Date()).toISOString(),
    end: getMonthEnd(new Date()).toISOString(),
  })
})

function handleAddNew() {
  editingWorkout.value = null
  showForm.value = true
}

function handleEdit(workout: Workout) {
  editingWorkout.value = workout
  showForm.value = true
}

async function handleDelete(id: number) {
  if (confirm('确定要删除这条运动记录吗？')) {
    await workoutsStore.deleteWorkout(id)
  }
}

async function handleFormSubmit(data: CreateWorkoutDto | UpdateWorkoutDto) {
  if (editingWorkout.value?.id) {
    await workoutsStore.updateWorkout(editingWorkout.value.id, data)
  } else {
    await workoutsStore.addWorkout(data as CreateWorkoutDto)
  }
  showForm.value = false
  editingWorkout.value = null
}

function handleFormCancel() {
  showForm.value = false
  editingWorkout.value = null
}

async function handleLogout() {
  await authStore.logout()
}
</script>

<template>
  <div class="min-h-screen bg-deep-black">
    <header class="bg-deep-gray border-b-2 border-cyber-cyan/30 sticky top-0 z-10">
      <div class="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <span class="text-2xl">💪</span>
          <h1 class="text-xl font-bold text-cyber-cyan font-mono">[ FITNESS TRACKER ]</h1>
        </div>
        <div class="flex items-center gap-3">
          <button
            @click="showStats = !showStats"
            class="p-2 border-2 transition-all"
            :class="showStats ? 'border-cyber-cyan text-cyber-cyan shadow-glow-cyan' : 'border-cyber-cyan/30 text-cyber-cyan/50'"
          >
            📊
          </button>
          <button
            @click="handleLogout"
            class="p-2 border-2 border-cyber-cyan/30 hover:border-cyber-orange text-cyber-cyan/50 hover:text-cyber-orange transition-all"
          >
            🚪
          </button>
        </div>
      </div>
    </header>

    <main class="max-w-4xl mx-auto px-4 py-6">
      <div v-if="showForm" class="mb-6">
        <div class="bg-deep-gray border-2 border-cyber-cyan/30 shadow-glow-cyan p-6">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-bold text-cyber-cyan font-mono">
              {{ editingWorkout ? '[ EDIT RECORD ]' : '[ NEW RECORD ]' }}
            </h2>
            <button @click="handleFormCancel" class="text-cyber-cyan/50 hover:text-cyber-orange text-2xl transition-colors">✕</button>
          </div>
          <WorkoutForm
            :workout="editingWorkout"
            :is-loading="workoutsStore.isLoading"
            @submit="handleFormSubmit"
            @cancel="handleFormCancel"
          />
        </div>
      </div>

      <div v-if="showStats && !showForm" class="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div class="bg-deep-gray border-2 border-cyber-cyan/30 p-4 hover:border-cyber-cyan hover:shadow-glow-cyan transition-all">
          <div class="text-2xl mb-1">🏋️</div>
          <div class="text-2xl font-bold text-cyber-cyan font-mono">{{ stats.workouts }}</div>
          <div class="text-sm text-cyber-cyan/60 font-mono">本月运动</div>
        </div>
        <div class="bg-deep-gray border-2 border-cyber-blue/30 p-4 hover:border-cyber-blue hover:shadow-glow-blue transition-all">
          <div class="text-2xl mb-1">⏱️</div>
          <div class="text-2xl font-bold text-cyber-blue font-mono">{{ formatDuration(stats.duration) }}</div>
          <div class="text-sm text-cyber-blue/60 font-mono">总时长</div>
        </div>
        <div class="bg-deep-gray border-2 border-cyber-orange/30 p-4 hover:border-cyber-orange transition-all">
          <div class="text-2xl mb-1">🔥</div>
          <div class="text-2xl font-bold text-cyber-orange font-mono">{{ stats.calories }}</div>
          <div class="text-sm text-cyber-orange/60 font-mono">消耗热量</div>
        </div>
        <div class="bg-deep-gray border-2 border-cyber-green/30 p-4 hover:border-cyber-green hover:shadow-glow-green transition-all">
          <div class="text-2xl mb-1">📅</div>
          <div class="text-2xl font-bold text-cyber-green font-mono">{{ stats.activeDays }}</div>
          <div class="text-sm text-cyber-green/60 font-mono">活跃天数</div>
        </div>
      </div>

      <WorkoutList
        @add-new="handleAddNew"
        @edit="handleEdit"
        @delete="handleDelete"
      />

      <div v-if="showStats && !showForm && workoutsStore.workouts.length > 0" class="mt-8">
        <h3 class="text-lg font-bold text-cyber-cyan mb-4 font-mono">[ 本月运动分布 ]</h3>
        <div class="bg-deep-gray border-2 border-cyber-cyan/30 p-4">
          <div class="grid grid-cols-7 gap-1 mb-2">
            <div v-for="day in ['日', '一', '二', '三', '四', '五', '六']" :key="day" class="text-center text-xs text-cyber-cyan/60 font-mono font-bold py-1">
              {{ day }}
            </div>
          </div>
          <div class="grid grid-cols-7 gap-1">
            <div
              v-for="(item, index) in monthCalendar"
              :key="index"
              class="aspect-square flex flex-col items-center justify-center border-2 transition-all"
              :class="[
                item.date ? 'cursor-pointer hover:border-cyber-cyan hover:shadow-glow-cyan' : 'border-transparent',
                !item.date ? 'border-transparent' : '',
                getIntensityColor(item.duration)
              ]"
              :title="item.date ? `${item.date}日: ${item.workoutCount}次运动, ${item.duration}分钟` : ''"
            >
              <span v-if="item.date" class="text-xs font-mono font-bold" :class="item.hasWorkout ? 'text-cyber-cyan' : 'text-cyber-cyan/30'">
                {{ item.date }}
              </span>
              <span v-if="item.hasWorkout" class="text-[10px] font-mono font-bold text-cyber-green">{{ item.workoutCount }}</span>
            </div>
          </div>
          <div class="flex items-center justify-center gap-4 mt-4 text-xs text-cyber-cyan/60 font-mono">
            <div class="flex items-center gap-2">
              <div class="w-3 h-3 border-2 border-cyber-cyan/20"></div>
              <span>无运动</span>
            </div>
            <div class="flex items-center gap-2">
              <div class="w-3 h-3 border-2 border-cyber-blue/40 bg-cyber-blue/20"></div>
              <span>少</span>
            </div>
            <div class="flex items-center gap-2">
              <div class="w-3 h-3 border-2 border-cyber-cyan/60 bg-cyber-cyan/30"></div>
              <span>中</span>
            </div>
            <div class="flex items-center gap-2">
              <div class="w-3 h-3 border-2 border-cyber-cyan bg-cyber-cyan/50"></div>
              <span>多</span>
            </div>
          </div>
        </div>

        <h3 class="text-lg font-bold text-cyber-cyan mb-4 mt-6 font-mono">[ 运动类型排行 ]</h3>
        <div class="bg-deep-gray border-2 border-cyber-cyan/30 p-4">
          <div class="space-y-3">
            <div 
              v-for="(type, index) in typeDistribution" 
              :key="type.id"
              class="flex items-center gap-3"
            >
              <div class="w-6 h-6 border-2 flex items-center justify-center text-sm font-mono font-bold" :style="{ borderColor: type.color, color: type.color }">
                {{ index + 1 }}
              </div>
              <span class="text-xl">{{ type.icon }}</span>
              <span class="flex-1 font-mono font-medium text-cyber-cyan">{{ type.name }}</span>
              <span class="text-cyber-cyan/60 font-mono">{{ type.count }}次</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>
