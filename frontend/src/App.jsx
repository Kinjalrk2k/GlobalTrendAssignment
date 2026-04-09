import { useEffect, useState } from 'react'
import './App.css'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || ''

const getApiUrl = (path) => `${API_BASE_URL}${path}`

const EditIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M4 20h4.75L19 9.75 14.25 5 4 15.25V20Zm2-1.5v-2.63l8.25-8.24 2.62 2.62-8.24 8.25H6Z"
      fill="currentColor"
    />
  </svg>
)

const SaveIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="m10 16.17-3.88-3.88L4.7 13.7 10 19l10-10-1.41-1.41L10 16.17Z"
      fill="currentColor"
    />
  </svg>
)

const CancelIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M18.3 5.71 12 12l6.3 6.29-1.42 1.42L10.59 13.4 4.3 19.7l-1.42-1.42L9.17 12 2.88 5.71 4.3 4.29l6.29 6.3 6.29-6.3 1.42 1.42Z"
      fill="currentColor"
    />
  </svg>
)

const DeleteIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M9 3h6l1 2h4v2H4V5h4l1-2Zm1 6h2v8h-2V9Zm4 0h2v8h-2V9ZM7 9h2v8H7V9Zm-1 11V8h12v12H6Z"
      fill="currentColor"
    />
  </svg>
)

function App() {
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [filter, setFilter] = useState('all')
  const [editingTaskId, setEditingTaskId] = useState(null)
  const [editingTitle, setEditingTitle] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const loadTasks = async () => {
    const query =
      filter === 'all' ? '' : `?completed=${filter === 'completed'}`

    setIsLoading(true)
    setError('')

    try {
      const response = await fetch(getApiUrl(`/tasks${query}`))
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Unable to load tasks.')
      }

      setTasks(result.data)
    } catch (loadError) {
      setError(loadError.message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadTasks()
  }, [filter])

  const handleSubmit = async (event) => {
    event.preventDefault()

    const normalizedTitle = title.trim()

    if (!normalizedTitle) {
      setError('Please enter a task title.')
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      const response = await fetch(getApiUrl('/tasks'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title: normalizedTitle }),
      })
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Unable to create task.')
      }

      setTasks((currentTasks) => [result.data, ...currentTasks])
      setTitle('')
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleToggleTask = async (taskId, completed) => {
    setError('')

    try {
      const response = await fetch(getApiUrl(`/tasks/${taskId}`), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ completed }),
      })
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Unable to update task.')
      }

      setTasks((currentTasks) =>
        currentTasks.map((task) => (task.id === taskId ? result.data : task)),
      )
    } catch (updateError) {
      setError(updateError.message)
    }
  }

  const handleDeleteTask = async (taskId) => {
    setError('')

    try {
      const response = await fetch(getApiUrl(`/tasks/${taskId}`), {
        method: 'DELETE',
      })
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Unable to delete task.')
      }

      setTasks((currentTasks) =>
        currentTasks.filter((task) => task.id !== taskId),
      )
    } catch (deleteError) {
      setError(deleteError.message)
    }
  }

  const startEditingTask = (task) => {
    setEditingTaskId(task.id)
    setEditingTitle(task.title)
    setError('')
  }

  const cancelEditingTask = () => {
    setEditingTaskId(null)
    setEditingTitle('')
  }

  const handleEditTask = async (taskId) => {
    const normalizedTitle = editingTitle.trim()

    if (!normalizedTitle) {
      setError('Please enter a task title.')
      return
    }

    setError('')

    try {
      const response = await fetch(getApiUrl(`/tasks/${taskId}`), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title: normalizedTitle }),
      })
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Unable to update task title.')
      }

      setTasks((currentTasks) =>
        currentTasks.map((task) => (task.id === taskId ? result.data : task)),
      )
      cancelEditingTask()
    } catch (updateError) {
      setError(updateError.message)
    }
  }

  return (
    <main className="app-shell">
      <section className="hero-panel">
        <p className="eyebrow">Full Stack Assignment</p>
        <h1>Task Manager</h1>
        <p className="hero-copy">
          A small React + Express app backed by SQLite for persistent task
          storage.
        </p>
      </section>

      <section className="task-panel">
        <form className="task-form" onSubmit={handleSubmit}>
          <label htmlFor="title" className="sr-only">
            Task title
          </label>
          <input
            id="title"
            name="title"
            type="text"
            placeholder="Add a task"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            disabled={isSubmitting}
          />
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Adding...' : 'Add Task'}
          </button>
        </form>

        <div className="filter-row" aria-label="Filter tasks">
          <button
            type="button"
            className={filter === 'all' ? 'filter-button active' : 'filter-button'}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button
            type="button"
            className={
              filter === 'incomplete' ? 'filter-button active' : 'filter-button'
            }
            onClick={() => setFilter('incomplete')}
          >
            Incomplete
          </button>
          <button
            type="button"
            className={
              filter === 'completed' ? 'filter-button active' : 'filter-button'
            }
            onClick={() => setFilter('completed')}
          >
            Completed
          </button>
        </div>

        {error ? <p className="status error">{error}</p> : null}
        {isLoading ? <p className="status">Loading tasks...</p> : null}

        {!isLoading && tasks.length === 0 ? (
          <p className="status empty">No tasks yet. Add your first one above.</p>
        ) : null}

        {!isLoading && tasks.length > 0 ? (
          <ul className="task-list">
            {tasks.map((task) => (
              <li key={task.id} className="task-card">
                <div className="task-content">
                  <label className="task-main">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={(event) =>
                        handleToggleTask(task.id, event.target.checked)
                      }
                    />
                    {editingTaskId === task.id ? (
                      <input
                        className="edit-input"
                        type="text"
                        value={editingTitle}
                        onChange={(event) => setEditingTitle(event.target.value)}
                      />
                    ) : (
                      <span
                        className={task.completed ? 'task-title done' : 'task-title'}
                      >
                        {task.title}
                      </span>
                    )}
                  </label>

                  <div className="task-meta">
                    <time dateTime={task.createdAt}>
                      {new Date(task.createdAt).toLocaleString()}
                    </time>
                    <div className="task-actions">
                      {editingTaskId === task.id ? (
                        <>
                          <button
                            type="button"
                            className="icon-button icon-button-primary"
                            onClick={() => handleEditTask(task.id)}
                            aria-label="Save task"
                            title="Save task"
                          >
                            <SaveIcon />
                          </button>
                          <button
                            type="button"
                            className="icon-button icon-button-ghost"
                            onClick={cancelEditingTask}
                            aria-label="Cancel editing"
                            title="Cancel editing"
                          >
                            <CancelIcon />
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="icon-button icon-button-ghost"
                          onClick={() => startEditingTask(task)}
                          aria-label="Edit task"
                          title="Edit task"
                        >
                          <EditIcon />
                        </button>
                      )}
                      <button
                        type="button"
                        className="icon-button icon-button-delete"
                        onClick={() => handleDeleteTask(task.id)}
                        aria-label="Delete task"
                        title="Delete task"
                      >
                        <DeleteIcon />
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </main>
  )
}

export default App
