import { prepareApp } from './app.js'
const port = process.env.PORT || 3001

const startServer = async () => {
  const app = await prepareApp()

  app.listen(port, () => {
    console.log(`Server listening on http://localhost:${port}`)
  })
}

startServer().catch((error) => {
  console.error('Failed to start server', error)
  process.exit(1)
})
