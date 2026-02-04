import type { Workout, CreateWorkoutDto, UpdateWorkoutDto, WorkoutStats, DateRange, AuthResponse } from './types'

class ApiService {
  private baseUrl = '/api'

  private getAuthHeaders(): HeadersInit {
    const token = localStorage.getItem('auth_token')
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }
    return headers
  }

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      headers: {
        ...this.getAuthHeaders(),
        ...options?.headers,
      },
      ...options,
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: response.statusText }))
      throw new Error(error.message || `API Error: ${response.status}`)
    }

    // 处理空响应（如 DELETE 请求返回 204）
    const contentLength = response.headers.get('content-length')
    if (contentLength === '0' || response.status === 204) {
      return undefined as T
    }

    // 检查内容类型是否为 JSON
    const contentType = response.headers.get('content-type')
    if (contentType?.includes('application/json')) {
      return response.json()
    }

    // 尝试解析 JSON，如果失败则返回 undefined
    const text = await response.text()
    if (!text) {
      return undefined as T
    }
    
    try {
      return JSON.parse(text)
    } catch {
      return undefined as T
    }
  }

  async login(password: string, rememberMe: boolean): Promise<AuthResponse> {
    return this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ password, rememberMe }),
    })
  }

  async logout(): Promise<void> {
    await this.request('/auth/logout', { method: 'POST' })
  }

  async checkAuth(): Promise<{ authenticated: boolean }> {
    return this.request('/auth/check')
  }

  async getWorkouts(params?: { start?: string; end?: string; type?: string }): Promise<Workout[]> {
    const searchParams = new URLSearchParams()
    if (params?.start) searchParams.set('start', params.start)
    if (params?.end) searchParams.set('end', params.end)
    if (params?.type) searchParams.set('type', params.type)
    
    const query = searchParams.toString()
    return this.request<Workout[]>(`/workouts${query ? `?${query}` : ''}`)
  }

  async getWorkout(id: number): Promise<Workout> {
    return this.request<Workout>(`/workouts/${id}`)
  }

  async createWorkout(workout: CreateWorkoutDto): Promise<Workout> {
    return this.request<Workout>('/workouts', {
      method: 'POST',
      body: JSON.stringify(workout),
    })
  }

  async updateWorkout(id: number, workout: UpdateWorkoutDto): Promise<Workout> {
    return this.request<Workout>(`/workouts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(workout),
    })
  }

  async deleteWorkout(id: number): Promise<void> {
    await this.request(`/workouts/${id}`, { method: 'DELETE' })
  }

  async getStats(dateRange: DateRange): Promise<WorkoutStats> {
    return this.request<WorkoutStats>('/stats', {
      method: 'POST',
      body: JSON.stringify(dateRange),
    })
  }
}

export const api = new ApiService()
