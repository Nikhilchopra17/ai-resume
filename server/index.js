import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import mongoose from 'mongoose'
import rateLimit from 'express-rate-limit'
import authRoutes from './routes/auth.js'
import resumeRoutes from './routes/resumes.js'
import importRoutes from './routes/importResume.js'
import applicationRoutes from './routes/applications.js'
import aiRoutes from './routes/ai.js'


const app = express()
app.set('trust proxy', 1)

const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean)

app.use(helmet())
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin) || origin.startsWith('chrome-extension://')) {
        return callback(null, true)
      }
      callback(null, false)
    },
    allowedHeaders: ['Content-Type', 'Authorization', 'x-gemini-api-key'],
  })
)
app.use(express.json({ limit: '100kb' }))

const tooMany = { message: 'Too many requests, please try again later' }

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, message: tooMany })
app.use('/api/auth/login', authLimiter)
app.use('/api/auth/register', authLimiter)

const aiLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 40, message: tooMany })
app.use(
  ['/api/ai/tailor', '/api/resumes/import', '/api/ai/interview-prep', '/api/ai/interview-prep/detail'],
  aiLimiter
)

const scoreLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 150, message: tooMany })

app.use('/api/ai/score', scoreLimiter)
app.get('/api/health', (req, res) => {
  res.json({ ok: true })
})

app.use('/api/auth', authRoutes)
app.use('/api/resumes/import', importRoutes)
app.use('/api/resumes', resumeRoutes)
app.use('/api/applications', applicationRoutes)
app.use('/api/ai', aiRoutes)

app.use((err, req, res, next) => {
  if (err.name === 'MulterError') {
    const message = err.code === 'LIMIT_FILE_SIZE' ? 'File is too large (max 2 MB)' : 'Invalid upload'
    return res.status(400).json({ message })
  }
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid data' })
  }
  console.error(err)
  res.status(500).json({ message: 'Something went wrong' })
})

const port = process.env.PORT || 5000

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected')
    app.listen(port, () => console.log(`Server running on port ${port}`))
  })
  .catch(err => {
    console.error('MongoDB connection failed:', err.message)
    process.exit(1)
  })