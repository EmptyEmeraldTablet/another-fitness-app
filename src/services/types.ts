export type WorkoutType = '运动'

export interface Workout {
  id: number
  date: string
  type: WorkoutType
  duration: number
  intensity: 1 | 2 | 3 | 4 | 5
  calories?: number
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface CreateWorkoutDto {
  date: string
  type: WorkoutType
  duration: number
  intensity: 1 | 2 | 3 | 4 | 5
  calories?: number
  notes?: string
}

export interface UpdateWorkoutDto extends Partial<CreateWorkoutDto> {}

export interface WorkoutTypeDefinition {
  id: WorkoutType
  name: string
  icon: string
  color: string
  category: 'cardio' | 'strength' | 'flexibility' | 'sports'
}

export interface WorkoutStats {
  totalWorkouts: number
  totalDuration: number
  totalCalories: number
  averageIntensity: number
  weeklyStats: WeeklyStats[]
  monthlyStats: MonthlyStats[]
}

export interface WeeklyStats {
  week: string
  workouts: number
  duration: number
  calories: number
}

export interface MonthlyStats {
  month: string
  workouts: number
  duration: number
  calories: number
}

export interface DateRange {
  start: string
  end: string
}

export interface AuthResponse {
  success: boolean
  token?: string
  message?: string
}

export const WORKOUT_TYPES: WorkoutTypeDefinition[] = [
  { id: '运动', name: '运动', icon: '🦌', color: '#4477ef', category: 'cardio' },
]
