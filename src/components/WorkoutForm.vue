<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import type { Workout, CreateWorkoutDto, UpdateWorkoutDto, WorkoutType } from '@/services/types'
import { WORKOUT_TYPES } from '@/services/types'
import { formatDate, calculateCalories } from '@/utils/date'

const props = defineProps<{
  workout?: Workout | null
  isLoading?: boolean
}>()

const emit = defineEmits<{
  submit: [data: CreateWorkoutDto | UpdateWorkoutDto]
  cancel: []
}>()

const form = ref<CreateWorkoutDto>({
  date: new Date().toISOString().split('T')[0] || '',
  type: 'running',
  duration: 30,
  intensity: 3,
  calories: undefined,
  notes: '',
})

watch(() => props.workout, (workout) => {
  if (workout) {
    form.value = {
      date: workout.date,
      type: workout.type,
      duration: workout.duration,
      intensity: workout.intensity,
      calories: workout.calories,
      notes: workout.notes || '',
    }
  }
}, { immediate: true })

const isEdit = computed(() => !!props.workout?.id)

const estimatedCalories = computed(() => {
  return calculateCalories(form.value.type, form.value.duration, form.value.intensity)
})

const intensityLabels = ['很轻松', '轻松', '中等', '较难', '极难']

function handleSubmit() {
  emit('submit', { ...form.value })
}
</script>

<template>
  <form @submit.prevent="handleSubmit" class="space-y-6">
    <div>
      <label class="block text-sm font-medium text-cyber-cyan mb-2 font-mono">运动类型</label>
      <div class="grid grid-cols-4 gap-2">
        <button
          v-for="type in WORKOUT_TYPES"
          :key="type.id"
          type="button"
          @click="form.type = type.id as WorkoutType"
          class="p-3 border-2 transition-all text-center"
          :class="form.type === type.id 
            ? 'bg-deep-black' 
            : 'border-cyber-cyan/20 hover:border-cyber-cyan/50'"
          :style="form.type === type.id ? { borderColor: type.color, color: type.color, boxShadow: `0 0 15px ${type.color}40` } : {}"
        >
          <div class="text-2xl mb-1">{{ type.icon }}</div>
          <div class="text-xs font-medium font-mono">{{ type.name }}</div>
        </button>
      </div>
    </div>

    <div class="grid grid-cols-2 gap-4">
      <div>
        <label class="block text-sm font-medium text-cyber-cyan mb-2 font-mono">日期</label>
        <input
          v-model="form.date"
          type="date"
          required
          class="w-full px-4 py-3 border-2 border-cyber-cyan/30 bg-deep-black text-cyber-cyan focus:border-cyber-cyan focus:shadow-glow-cyan outline-none font-mono transition-all"
        />
      </div>
      
      <div>
        <label class="block text-sm font-medium text-cyber-cyan mb-2 font-mono">时长 (分钟)</label>
        <input
          v-model.number="form.duration"
          type="number"
          min="1"
          required
          class="w-full px-4 py-3 border-2 border-cyber-cyan/30 bg-deep-black text-cyber-cyan focus:border-cyber-cyan focus:shadow-glow-cyan outline-none font-mono transition-all"
        />
      </div>
    </div>

    <div>
      <label class="block text-sm font-medium text-gray-700 mb-2">
        强度 ({{ intensityLabels[form.intensity - 1] }})
      </label>
      <div class="flex gap-2">
        <button
          v-for="n in 5"
          :key="n"
          type="button"
          @click="form.intensity = n as 1 | 2 | 3 | 4 | 5"
          class="flex-1 py-3 border-2 transition-all font-mono font-bold"
          :class="form.intensity === n 
            ? 'border-cyber-green bg-cyber-green/20 text-cyber-green shadow-glow-green' 
            : 'border-cyber-cyan/20 hover:border-cyber-cyan/50 text-cyber-cyan/60'"
        >
          {{ n }}
        </button>
      </div>
    </div>

    <div>
      <label class="block text-sm font-medium text-cyber-cyan mb-2 font-mono">
        消耗热量 (可选)
        <span class="text-cyber-cyan/40 font-normal">预计: {{ estimatedCalories }} kcal</span>
      </label>
      <input
        v-model.number="form.calories"
        type="number"
        min="0"
        placeholder="OPTIONAL - AUTO CALCULATED"
        class="w-full px-4 py-3 border-2 border-cyber-cyan/30 bg-deep-black text-cyber-cyan placeholder-cyber-cyan/30 focus:border-cyber-cyan focus:shadow-glow-cyan outline-none font-mono transition-all"
      />
    </div>

    <div>
      <label class="block text-sm font-medium text-cyber-cyan mb-2 font-mono">备注 (可选)</label>
      <textarea
        v-model="form.notes"
        rows="3"
        placeholder="ADD NOTES..."
        class="w-full px-4 py-3 border-2 border-cyber-cyan/30 bg-deep-black text-cyber-cyan placeholder-cyber-cyan/30 focus:border-cyber-cyan focus:shadow-glow-cyan outline-none resize-none font-mono transition-all"
      ></textarea>
    </div>

    <div class="flex gap-3">
      <button
        type="submit"
        :disabled="isLoading"
        class="flex-1 py-3 px-6 bg-transparent border-2 border-cyber-cyan text-cyber-cyan font-mono font-bold hover:bg-cyber-cyan hover:text-black transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-glow-cyan"
      >
        {{ isLoading ? '[ SAVING... ]' : (isEdit ? '[ UPDATE ]' : '[ ADD RECORD ]') }}
      </button>
      <button
        type="button"
        @click="emit('cancel')"
        class="py-3 px-6 bg-transparent border-2 border-cyber-cyan/30 text-cyber-cyan/70 font-mono font-bold hover:border-cyber-cyan/50 transition-all"
      >
        [ CANCEL ]
      </button>
    </div>
  </form>
</template>
