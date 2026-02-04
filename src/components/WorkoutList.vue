<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import type { Workout, WorkoutType } from '@/services/types'
import { WORKOUT_TYPES } from '@/services/types'
import { useWorkoutsStore } from '@/stores/workouts'
import WorkoutCard from './WorkoutCard.vue'

const workoutsStore = useWorkoutsStore()

const emit = defineEmits<{
  'add-new': []
  'edit': [workout: Workout]
}>()

const selectedType = ref<WorkoutType | ''>('')
const dateRange = ref<'week' | 'month' | 'all'>('month')

const filteredWorkouts = computed(() => {
  const list = workoutsStore.workouts
  
  let filtered = [...list]
  
  if (selectedType.value) {
    filtered = filtered.filter(w => w.type === selectedType.value)
  }
  
  if (dateRange.value !== 'all') {
    const now = new Date()
    const cutoff = new Date()
    
    if (dateRange.value === 'week') {
      cutoff.setDate(now.getDate() - 7)
    } else {
      cutoff.setMonth(now.getMonth() - 1)
    }
    
    filtered = filtered.filter(w => new Date(w.date) >= cutoff)
  }
  
  return filtered
})

const hasWorkouts = computed(() => workoutsStore.workouts.length > 0)
const hasFilteredWorkouts = computed(() => filteredWorkouts.value.length > 0)
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold text-cyber-cyan font-mono">[ WORKOUT LOG ]</h2>
      <button
        @click="emit('add-new')"
        class="px-4 py-2 bg-transparent border-2 border-cyber-cyan text-cyber-cyan font-mono font-bold hover:bg-cyber-cyan hover:text-black transition-all flex items-center gap-2 shadow-glow-cyan"
      >
        <span>+</span>
        <span>ADD</span>
      </button>
    </div>

    <div class="flex flex-wrap gap-3">
      <select
        v-model="selectedType"
        class="px-4 py-2 border-2 border-cyber-cyan/30 bg-deep-black text-cyber-cyan focus:border-cyber-cyan focus:shadow-glow-cyan outline-none font-mono transition-all"
      >
        <option value="">全部类型</option>
        <option v-for="type in WORKOUT_TYPES" :key="type.id" :value="type.id">
          {{ type.icon }} {{ type.name }}
        </option>
      </select>

      <div class="flex border-2 border-cyber-cyan/30 overflow-hidden">
        <button
          v-for="range in [{ key: 'week', label: '本周' }, { key: 'month', label: '本月' }, { key: 'all', label: '全部' }]"
          :key="range.key"
          @click="dateRange = range.key as 'week' | 'month' | 'all'"
          class="px-4 py-2 text-sm font-mono font-bold transition-all"
          :class="dateRange === range.key 
            ? 'bg-cyber-cyan text-black' 
            : 'bg-transparent text-cyber-cyan/70 hover:bg-cyber-cyan/10'"
        >
          {{ range.label }}
        </button>
      </div>
    </div>

    <div v-if="workoutsStore.isLoading" class="flex justify-center py-12">
      <div class="animate-spin w-8 h-8 border-4 border-cyber-cyan border-t-transparent"></div>
    </div>

    <div v-else-if="!hasWorkouts" class="text-center py-12 bg-deep-gray border-2 border-cyber-cyan/30">
      <div class="text-4xl mb-3">🏃</div>
      <p class="text-cyber-cyan/60 mb-4 font-mono">还没有运动记录</p>
      <button
        @click="emit('add-new')"
        class="px-6 py-2 bg-transparent border-2 border-cyber-cyan text-cyber-cyan font-mono font-bold hover:bg-cyber-cyan hover:text-black transition-all shadow-glow-cyan"
      >
        [ ADD FIRST RECORD ]
      </button>
    </div>

    <div v-else-if="!hasFilteredWorkouts" class="text-center py-12 bg-deep-gray border-2 border-cyber-cyan/30">
      <p class="text-cyber-cyan/60 font-mono">没有符合条件的记录</p>
    </div>

    <div v-else class="space-y-3">
      <WorkoutCard
        v-for="workout in filteredWorkouts"
        :key="workout.id"
        :workout="workout"
        @edit="emit('edit', $event)"
      />
    </div>
  </div>
</template>
