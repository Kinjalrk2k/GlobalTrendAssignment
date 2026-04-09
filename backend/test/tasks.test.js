import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { after, test } from 'node:test'
import assert from 'node:assert/strict'

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'task-manager-test-'))
process.env.DB_PATH = path.join(tempDir, 'tasks.test.db')

const { closeDatabase } = await import('../src/db.js')
const { prepareApp } = await import('../src/app.js')
const request = (await import('supertest')).default

const app = await prepareApp()

after(async () => {
  await closeDatabase()
  fs.rmSync(tempDir, { recursive: true, force: true })
})

test('creates and lists tasks', async () => {
  const createResponse = await request(app)
    .post('/tasks')
    .send({ title: 'Write tests' })

  assert.equal(createResponse.status, 201)
  assert.equal(createResponse.body.data.title, 'Write tests')
  assert.equal(createResponse.body.data.completed, false)

  const listResponse = await request(app).get('/tasks')

  assert.equal(listResponse.status, 200)
  assert.equal(listResponse.body.data.length, 1)
})

test('filters tasks by completion status', async () => {
  const createdTask = await request(app)
    .post('/tasks')
    .send({ title: 'Finish filtering' })

  await request(app)
    .patch(`/tasks/${createdTask.body.data.id}`)
    .send({ completed: true })
    .expect(200)

  const completedResponse = await request(app).get('/tasks?completed=true')
  const incompleteResponse = await request(app).get('/tasks?completed=false')

  assert.ok(
    completedResponse.body.data.some((task) => task.title === 'Finish filtering'),
  )
  assert.ok(
    incompleteResponse.body.data.every((task) => task.title !== 'Finish filtering'),
  )
})

test('updates a task title', async () => {
  const createdTask = await request(app)
    .post('/tasks')
    .send({ title: 'Old title' })

  const updateResponse = await request(app)
    .patch(`/tasks/${createdTask.body.data.id}`)
    .send({ title: 'Updated title' })

  assert.equal(updateResponse.status, 200)
  assert.equal(updateResponse.body.data.title, 'Updated title')
})

test('rejects empty titles during update', async () => {
  const createdTask = await request(app)
    .post('/tasks')
    .send({ title: 'Keep me valid' })

  const updateResponse = await request(app)
    .patch(`/tasks/${createdTask.body.data.id}`)
    .send({ title: '   ' })

  assert.equal(updateResponse.status, 400)
  assert.equal(updateResponse.body.error, 'Title must be a non-empty string.')
})
