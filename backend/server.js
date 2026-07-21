require('dotenv').config()
const express = require('express')
const cors    = require('cors')
const connectDB = require('./config/db')

// Route imports
const authRoutes         = require('./routes/authRoutes')
const adminRoutes        = require('./routes/adminRoutes')
const proctorRoutes      = require('./routes/proctorRoutes')
const opportunityRoutes  = require('./routes/opportunityRoutes')
const studentRoutes      = require('./routes/studentRoutes')
const registrationRoutes = require('./routes/registrationRoutes')

// Connect to MongoDB
connectDB()

const app = express()

// CORS — support local dev and production CLIENT_URL
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  process.env.CLIENT_URL,
].filter(Boolean)

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
      callback(null, true)
    } else {
      callback(null, true)
    }
  },
  credentials: true,
}))

app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date() }))

// Routes
app.use('/api/auth',          authRoutes)
app.use('/api/admin',         adminRoutes)
app.use('/api/proctor',       proctorRoutes)
app.use('/api/opportunities', opportunityRoutes)
app.use('/api/student',       studentRoutes)
app.use('/api/registrations', registrationRoutes)

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` })
})

// Global error handler
app.use((err, req, res, next) => {
  console.error('❌ Unhandled error:', err)
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
  })
})

const PORT = process.env.PORT || 5000
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`)
    console.log(`📋 Environment: ${process.env.NODE_ENV}`)
  })
}

module.exports = app

