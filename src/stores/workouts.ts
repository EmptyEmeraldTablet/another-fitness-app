import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Workout, CreateWorkoutDto, UpdateWorkoutDto, WorkoutStats, DateRange } from '@/services/types'
import { api } from '@/services/api'
import { WORKOUT_TYPES } from '@/services/types'

export const useWorkoutsStore = defineStore('workouts', () => {
  const workouts = ref<Workout[]>([])
  const currentWorkout = ref<Workout | null>(null)
  const stats = ref<WorkoutStats | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const sortedWorkouts = computed(() => {
    return [...workouts.value].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  })

  const thisWeekWorkouts = computed(() => {
    const now = new Date()
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    return workouts.value.filter(w => new Date(w.date) >= weekAgo)
  })

  function getWorkoutTypeInfo(type: string) {
    const found = WORKOUT_TYPES.find(t => t.id === type)
    return found || WORKOUT_TYPES.find(t => t.id === 'other')!
  }

  async function fetchWorkouts(params?: { start?: string; end?: string; type?: string }) {
    try {
      isLoading.value = true
      error.value = null
      workouts.value = await api.getWorkouts(params)
    } catch (e) {
      error.value = e instanceof Error ? e.message : '获取运动记录失败'
    } finally {
      isLoading.value = false
    }
  }

  async function fetchWorkout(id: number) {
    try {
      isLoading.value = true
      error.value = null
      currentWorkout.value = await api.getWorkout(id)
      return currentWorkout.value
    } catch (e) {
      error.value = e instanceof Error ? e.message : '获取运动详情失败'
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function addWorkout(workout: CreateWorkoutDto) {
    try {
      isLoading.value = true
      error.value = null
      const newWorkout = await api.createWorkout(workout)
      workouts.value.unshift(newWorkout)
      return newWorkout
    } catch (e) {
      error.value = e instanceof Error ? e.message : '添加运动记录失败'
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function updateWorkout(id: number, workout: UpdateWorkoutDto) {
    try {
      isLoading.value = true
      error.value = null
      const updated = await api.updateWorkout(id, workout)
      const index = workouts.value.findIndex(w => w.id === id)
      if (index !== -1) {
        workouts.value[index] = updated
      }
      return updated
    } catch (e) {
      error.value = e instanceof Error ? e.message : '更新运动记录失败'
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function deleteWorkout(id: number) {
    try {
      isLoading.value = true
      error.value = null
      console.log('[Store] Deleting workout:', id)
      await api.deleteWorkout(id)
      console.log('[Store] Delete API success')
      const index = workouts.value.findIndex(w => w.id === id)
      if (index !== -1) {
        workouts.value.splice(index, 1)
        console.log('[Store] Workout removed from array, remaining:', workouts.value.length)
      }
      return true
    } catch (e) {
      console.error('[Store] Delete error:', e)
      error.value = e instanceof Error ? e.message : '删除运动记录失败'
      return false
    } finally {
      isLoading.value = false
    }
  }

  async function fetchStats(dateRange: DateRange) {
    try {
      isLoading.value = true
      error.value = null
      stats.value = await api.getStats(dateRange)
      return stats.value
    } catch (e) {
      error.value = e instanceof Error ? e.message : '获取统计数据失败'
      return null
    } finally {
      isLoading.value = false
    }
  }

  return {
    workouts,
    currentWorkout,
    stats,
    isLoading,
    error,
    sortedWorkouts,
    thisWeekWorkouts,
    getWorkoutTypeInfo,
    fetchWorkouts,
    fetchWorkout,
    addWorkout,
    updateWorkout,
    deleteWorkout,
    fetchStats,
  }
})
