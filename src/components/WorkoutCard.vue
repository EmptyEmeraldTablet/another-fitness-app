<script setup lang="ts">
import { ref, computed } from 'vue'
import type { Workout } from '@/services/types'
import { WORKOUT_TYPES } from '@/services/types'
import { formatDate, formatDuration, getIntensityLabel, calculateCalories } from '@/utils/date'
import { useWorkoutsStore } from '@/stores/workouts'

const props = defineProps<{
  workout: Workout
}>()

const emit = defineEmits<{
  edit: [workout: Workout]
}>()

const workoutsStore = useWorkoutsStore()

const typeInfo = computed(() => {
  return WORKOUT_TYPES.find(t => t.id === props.workout.type) || WORKOUT_TYPES.find(t => t.id === 'other')!
})

const estimatedCalories = computed(() => {
  if (props.workout.calories) return props.workout.calories
  return calculateCalories(props.workout.type, props.workout.duration, props.workout.intensity)
})

const showDetails = ref(false)

async function handleDelete() {
  if (confirm('确定要删除这条运动记录吗？')) {
    console.log('[WorkoutCard] Deleting workout:', props.workout.id)
    await workoutsStore.deleteWorkout(props.workout.id)
    console.log('[WorkoutCard] Delete complete, remaining workouts:', workoutsStore.workouts.length)
  }
}
</script>

<template>
  <div 
    class="bg-deep-gray border-2 border-cyber-cyan/30 p-4 hover:border-cyber-cyan hover:shadow-glow-cyan transition-all cursor-pointer relative overflow-hidden"
    @click="showDetails = !showDetails"
  >
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <div 
          class="w-12 h-12 border-2 flex items-center justify-center text-2xl"
          :style="{ borderColor: typeInfo.color, color: typeInfo.color }"
        >
          {{ typeInfo.icon }}
        </div>
        <div>
          <h3 class="font-semibold text-cyber-cyan font-mono">{{ typeInfo.name }}</h3>
          <p class="text-sm text-cyber-cyan/60">{{ formatDate(workout.date, 'long') }}</p>
        </div>
      </div>
      
      <div class="text-right">
        <div class="text-lg font-semibold text-cyber-cyan font-mono">
          {{ formatDuration(workout.duration) }}
        </div>
        <div class="text-sm text-cyber-cyan/60 font-mono">
          强度 {{ workout.intensity }}/5
        </div>
      </div>
    </div>

    <div v-if="showDetails" class="mt-4 pt-4 border-t border-cyber-cyan/20">
      <div class="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span class="text-cyber-cyan/60 font-mono">消耗热量</span>
          <p class="font-medium text-cyber-cyan font-mono">{{ estimatedCalories }} kcal</p>
        </div>
        <div>
          <span class="text-cyber-cyan/60 font-mono">强度感受</span>
          <p class="font-medium text-cyber-cyan font-mono">{{ getIntensityLabel(workout.intensity) }}</p>
        </div>
      </div>
      
      <p v-if="workout.notes" class="mt-3 text-sm text-cyber-cyan/80 bg-deep-black border border-cyber-cyan/20 p-3 font-mono">
        {{ workout.notes }}
      </p>
      
      <div class="mt-4 flex gap-2">
        <button 
          @click.stop="emit('edit', workout)"
          class="flex-1 py-2 px-4 bg-transparent border-2 border-cyber-blue text-cyber-blue hover:bg-cyber-blue hover:text-black transition-all text-sm font-mono font-bold shadow-glow-blue"
        >
          编辑
        </button>
        <button 
          @click.stop="handleDelete"
          class="flex-1 py-2 px-4 bg-transparent border-2 border-cyber-orange text-cyber-orange hover:bg-cyber-orange hover:text-black transition-all text-sm font-mono font-bold"
        >
          删除
        </button>
      </div>
    </div>
  </div>
</template>
