import type { Env } from './handlers/auth'
import { checkAuth, createSession } from './handlers/auth'
import { 
  handleGetWorkouts, 
  handleGetWorkout, 
  handleCreateWorkout, 
  handleUpdateWorkout, 
  handleDeleteWorkout 
} from './handlers/workouts'
import { handleGetStats } from './handlers/stats'

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)

    if (url.pathname.startsWith('/api/')) {
      const pathname = url.pathname.slice(4)

      if (pathname === '/auth/login' && request.method === 'POST') {
        try {
          const body = await request.json() as { password?: string }
          const password = body.password
          
          if (password && password === env.ADMIN_PASSWORD) {
            const token = await createSession(env)
            return Response.json({ success: true, token })
          } else {
            return Response.json({ success: false, message: '密码错误' }, { status: 401 })
          }
        } catch (e) {
          return Response.json({ success: false, message: '请求格式错误' }, { status: 400 })
        }
      }

      if (pathname === '/auth/logout' && request.method === 'POST') {
        const authHeader = request.headers.get('Authorization')
        if (authHeader?.startsWith('Bearer ')) {
          const token = authHeader.slice(7)
          await env.SESSIONS.delete(token)
        }
        return Response.json({ success: true })
      }

      if (pathname === '/auth/check' && request.method === 'GET') {
        const result = await checkAuth(request, env)
        return Response.json({ authenticated: result.success })
      }

      const authResult = await checkAuth(request, env)
      if (!authResult.success) {
        return new Response('Unauthorized', { status: 401 })
      }

      if (pathname === '/workouts' && request.method === 'GET') {
        return handleGetWorkouts(request, env)
      }

      if (pathname === '/workouts' && request.method === 'POST') {
        return handleCreateWorkout(request, env)
      }

      const workoutMatch = pathname.match(/^\/workouts\/(\d+)$/)
      if (workoutMatch) {
        const id = parseInt(workoutMatch[1])
        
        if (request.method === 'GET') {
          return handleGetWorkout(request, env, id)
        }
        if (request.method === 'PUT') {
          return handleUpdateWorkout(request, env, id)
        }
        if (request.method === 'DELETE') {
          return handleDeleteWorkout(request, env, id)
        }
      }

      if (pathname === '/stats' && request.method === 'POST') {
        return handleGetStats(request, env)
      }

      return new Response('Not Found', { status: 404 })
    }

    return new Response('Not Found', { status: 404 })
  },
} satisfies ExportedHandler<Env>
