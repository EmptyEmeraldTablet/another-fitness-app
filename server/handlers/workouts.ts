import type { Env } from './auth'
import type { Workout, CreateWorkoutDto, UpdateWorkoutDto, WorkoutType } from '../../src/services/types'

const WORKOUT_TYPES: Record<string, string> = {
  running: '跑步',
  cycling: '骑行',
  swimming: '游泳',
  walking: '步行',
  hiit: 'HIIT',
  strength: '力量训练',
  yoga: '瑜伽',
  other: '其他',
}

interface WorkoutRecord {
  id: number
  date: string
  type: string
  duration: number
  intensity: number
  calories: number | null
  notes: string | null
  created_at: string
  updated_at: string
}

function mapToWorkout(record: WorkoutRecord): Workout {
  return {
    id: record.id,
    date: record.date,
    type: record.type as WorkoutType,
    duration: record.duration,
    intensity: record.intensity as 1 | 2 | 3 | 4 | 5,
    calories: record.calories || undefined,
    notes: record.notes || undefined,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  }
}

async function ensureTableExists(env: Env): Promise<void> {
  try {
    await env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS workouts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL,
        type TEXT NOT NULL,
        duration INTEGER NOT NULL,
        intensity INTEGER NOT NULL CHECK(intensity >= 1 AND intensity <= 5),
        calories INTEGER,
        notes TEXT,
        user_id TEXT NOT NULL DEFAULT 'single_user',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `).run()
  } catch (e) {
    console.error('Failed to create table:', e)
  }
}

export async function handleGetWorkouts(request: Request, env: Env): Promise<Response> {
  await ensureTableExists(env)
  
  const url = new URL(request.url)
  const start = url.searchParams.get('start')
  const end = url.searchParams.get('end')
  const type = url.searchParams.get('type')

  const conditions: string[] = ['user_id = ?']
  const params: (string | number)[] = ['single_user']

  if (start) {
    conditions.push('date >= ?')
    params.push(start)
  }
  if (end) {
    conditions.push('date <= ?')
    params.push(end)
  }
  if (type) {
    conditions.push('type = ?')
    params.push(type)
  }

  const query = `SELECT * FROM workouts WHERE ${conditions.join(' AND ')} ORDER BY date DESC, created_at DESC`

  try {
    const result = await env.DB.prepare(query).bind(...params).all<WorkoutRecord>()
    const workouts = (result.results || []).map(mapToWorkout)
    return Response.json(workouts)
  } catch (e) {
    console.error('DB error:', e)
    return Response.json({ error: 'Failed to fetch workouts' }, { status: 500 })
  }
}

export async function handleGetWorkout(request: Request, env: Env, id: number): Promise<Response> {
  try {
    const result = await env.DB.prepare(
      'SELECT * FROM workouts WHERE id = ? AND user_id = ?'
    ).bind(id, 'single_user').first<WorkoutRecord>()

    if (!result) {
      return Response.json({ error: 'Workout not found' }, { status: 404 })
    }

    return Response.json(mapToWorkout(result))
  } catch (e) {
    console.error('DB error:', e)
    return Response.json({ error: 'Failed to fetch workout' }, { status: 500 })
  }
}

export async function handleCreateWorkout(request: Request, env: Env): Promise<Response> {
  await ensureTableExists(env)
  
  try {
    const body: CreateWorkoutDto = await request.json()
    
    const result = await env.DB.prepare(`
      INSERT INTO workouts (date, type, duration, intensity, calories, notes, user_id)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      RETURNING *
    `).bind(
      body.date,
      body.type,
      body.duration,
      body.intensity,
      body.calories || null,
      body.notes || null,
      'single_user'
    ).first<WorkoutRecord>()

    if (!result) {
      return Response.json({ error: 'Failed to create workout' }, { status: 500 })
    }

    return Response.json(mapToWorkout(result), { status: 201 })
  } catch (e) {
    console.error('DB error:', e)
    return Response.json({ error: 'Failed to create workout' }, { status: 500 })
  }
}

export async function handleUpdateWorkout(request: Request, env: Env, id: number): Promise<Response> {
  try {
    const body: UpdateWorkoutDto = await request.json()
    
    const updates: string[] = []
    const params: (string | number | null)[] = []

    if (body.date !== undefined) {
      updates.push('date = ?')
      params.push(body.date)
    }
    if (body.type !== undefined) {
      updates.push('type = ?')
      params.push(body.type)
    }
    if (body.duration !== undefined) {
      updates.push('duration = ?')
      params.push(body.duration)
    }
    if (body.intensity !== undefined) {
      updates.push('intensity = ?')
      params.push(body.intensity)
    }
    if ('calories' in body) {
      updates.push('calories = ?')
      params.push(body.calories ?? null)
    }
    if ('notes' in body) {
      updates.push('notes = ?')
      params.push(body.notes ?? null)
    }

    updates.push('updated_at = datetime("now")')
    params.push(id)

    const result = await env.DB.prepare(`
      UPDATE workouts SET ${updates.join(', ')} WHERE id = ? AND user_id = ? RETURNING *
    `).bind(...params, 'single_user').first<WorkoutRecord>()

    if (!result) {
      return Response.json({ error: 'Workout not found' }, { status: 404 })
    }

    return Response.json(mapToWorkout(result))
  } catch (e) {
    console.error('DB error:', e)
    return Response.json({ error: 'Failed to update workout' }, { status: 500 })
  }
}

export async function handleDeleteWorkout(request: Request, env: Env, id: number): Promise<Response> {
  try {
    const result = await env.DB.prepare(
      'DELETE FROM workouts WHERE id = ? AND user_id = ? RETURNING id'
    ).bind(id, 'single_user').first<{ id: number }>()

    if (!result) {
      return Response.json({ error: 'Workout not found' }, { status: 404 })
    }

    return new Response(null, { status: 204 })
  } catch (e) {
    console.error('DB error:', e)
    return Response.json({ error: 'Failed to delete workout' }, { status: 500 })
  }
}
