export function formatDate(date: string | Date, format: 'short' | 'long' | 'time' = 'short'): string {
  const d = new Date(date)
  
  if (format === 'short') {
    return d.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
  }
  
  if (format === 'long') {
    return d.toLocaleDateString('zh-CN', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      weekday: 'long'
    })
  }
  
  if (format === 'time') {
    return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  }
  
  return d.toLocaleDateString('zh-CN')
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}分钟`
  }
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`
}

export function formatCalories(calories: number): string {
  return `${calories} kcal`
}

export function getWeekStart(date: Date): Date {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  d.setHours(0, 0, 0, 0)
  return d
}

export function getWeekEnd(date: Date): Date {
  const start = getWeekStart(date)
  return new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000 - 1)
}

export function getMonthStart(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

export function getMonthEnd(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59)
}

export function getDateRangeLabel(start: string, end: string): string {
  const startDate = new Date(start)
  const endDate = new Date(end)
  
  if (startDate.getMonth() === endDate.getMonth() && startDate.getFullYear() === endDate.getFullYear()) {
    return `${startDate.getFullYear()}年${startDate.getMonth() + 1}月`
  }
  
  return `${formatDate(start, 'short')} - ${formatDate(end, 'short') || ''}`
}

export function calculateCalories(type: string, duration: number, intensity: number): number {
  const METValues: Record<string, number> = {
    running: 9.8,
    cycling: 7.5,
    swimming: 8.0,
    walking: 3.8,
    hiit: 11.0,
    strength: 5.0,
    yoga: 3.0,
    other: 5.0,
  }
  
  const met = METValues[type] || 5.0
  const weight = 70
  const intensityMultiplier = intensity / 3
  return Math.round(met * weight * (duration / 60) * intensityMultiplier)
}

export function getIntensityLabel(intensity: 1 | 2 | 3 | 4 | 5): string {
  const labels: Record<number, string> = {
    1: '很轻松',
    2: '轻松',
    3: '中等',
    4: '较难',
    5: '极难',
  }
  return labels[intensity] || ''
}

export function getIntensityColor(intensity: 1 | 2 | 3 | 4 | 5): string {
  const colors: Record<number, string> = {
    1: '#22c55e',
    2: '#84cc16',
    3: '#eab308',
    4: '#f97316',
    5: '#ef4444',
  }
  return colors[intensity] || '#6b7280'
}
