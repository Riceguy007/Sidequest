const express = require('express')
const cors = require('cors')

const app = express()

app.use(cors())
app.use(express.json())

// health check
app.get('/', (req, res) => {
  res.json({ message: 'SideQuest backend is running 🗺️' })
})

const PORT = process.env.PORT || 8000
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})

module.exports = app