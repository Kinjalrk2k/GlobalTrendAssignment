import cors from 'cors'
import express from 'express'
import { all, get, initializeDatabase, run } from './db.js'

const app = express()

app.use(cors())
app.use(express.json())

const mapTask = (task) => ({
  ...task,
  completed: Boolean(task.completed),
})

const parseCompletedFilter = (value) => {
  if (value === undefined) {
    return null
  }

  if (value === 'true') {
    return 1
  }

  if (value === 'false') {
    return 0
  }

  return Number.NaN
}

app.get('/health', (_request, response) => {
  response.json({ success: true, message: 'Task Manager API is running.' })
})

app.get('/tasks', async (request, response, next) => {
  const completedFilter = parseCompletedFilter(request.query.completed)

  if (Number.isNaN(completedFilter)) {
    response.status(400).json({
      success: false,
      error: 'Completed filter must be true or false.',
    })
    return
  }

  try {
    const hasCompletedFilter = completedFilter !== null
    const tasks = await all(
      `
        SELECT id, title, completed, createdAt
        FROM tasks
        ${hasCompletedFilter ? 'WHERE completed = ?' : ''}
        ORDER BY datetime(createdAt) DESC, id DESC
      `,
      hasCompletedFilter ? [completedFilter] : [],
    )

    response.json({
      success: true,
      data: tasks.map(mapTask),
    })
  } catch (error) {
    next(error)
  }
})

app.post('/tasks', async (request, response, next) => {
  const { title } = request.body ?? {}
  const normalizedTitle = typeof title === 'string' ? title.trim() : ''

  if (!normalizedTitle) {
    response.status(400).json({
      success: false,
      error: 'Title is required.',
    })
    return
  }

  try {
    const createdAt = new Date().toISOString()
    const result = await run(
      'INSERT INTO tasks (title, completed, createdAt) VALUES (?, ?, ?)',
      [normalizedTitle, 0, createdAt],
    )

    const task = await get(
      'SELECT id, title, completed, createdAt FROM tasks WHERE id = ?',
      [result.id],
    )

    response.status(201).json({
      success: true,
      data: mapTask(task),
    })
  } catch (error) {
    next(error)
  }
})

app.patch('/tasks/:id', async (request, response, next) => {
  const taskId = Number(request.params.id)
  const { completed, title } = request.body ?? {}
  const updates = []
  const params = []

  if (!Number.isInteger(taskId) || taskId <= 0) {
    response.status(400).json({
      success: false,
      error: 'Task id must be a positive integer.',
    })
    return
  }

  if (completed !== undefined && typeof completed !== 'boolean') {
    response.status(400).json({
      success: false,
      error: 'Completed must be a boolean value.',
    })
    return
  }

  if (title !== undefined) {
    if (typeof title !== 'string' || !title.trim()) {
      response.status(400).json({
        success: false,
        error: 'Title must be a non-empty string.',
      })
      return
    }

    updates.push('title = ?')
    params.push(title.trim())
  }

  if (completed !== undefined) {
    updates.push('completed = ?')
    params.push(completed ? 1 : 0)
  }

  if (!updates.length) {
    response.status(400).json({
      success: false,
      error: 'Provide at least one field to update.',
    })
    return
  }

  try {
    const existingTask = await get('SELECT id FROM tasks WHERE id = ?', [taskId])

    if (!existingTask) {
      response.status(404).json({
        success: false,
        error: 'Task not found.',
      })
      return
    }

    await run(`UPDATE tasks SET ${updates.join(', ')} WHERE id = ?`, [
      ...params,
      taskId,
    ])

    const updatedTask = await get(
      'SELECT id, title, completed, createdAt FROM tasks WHERE id = ?',
      [taskId],
    )

    response.json({
      success: true,
      data: mapTask(updatedTask),
    })
  } catch (error) {
    next(error)
  }
})

app.delete('/tasks/:id', async (request, response, next) => {
  const taskId = Number(request.params.id)

  if (!Number.isInteger(taskId) || taskId <= 0) {
    response.status(400).json({
      success: false,
      error: 'Task id must be a positive integer.',
    })
    return
  }

  try {
    const result = await run('DELETE FROM tasks WHERE id = ?', [taskId])

    if (!result.changes) {
      response.status(404).json({
        success: false,
        error: 'Task not found.',
      })
      return
    }

    response.json({
      success: true,
      message: 'Task deleted successfully.',
    })
  } catch (error) {
    next(error)
  }
})

app.use((error, _request, response, _next) => {
  console.error(error)
  response.status(500).json({
    success: false,
    error: 'Something went wrong on the server.',
  })
})

const prepareApp = async () => {
  await initializeDatabase()
  return app
}

export { app, prepareApp }
