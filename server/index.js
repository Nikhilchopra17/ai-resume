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

app.use(helmet())
app.use(cors({ origin: process.env.CLIENT_URL }))
app.use(express.json({ limit: '100kb' }))

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20 })
app.use('/api/auth/login', authLimiter)
app.use('/api/auth/register', authLimiter)

const aiLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 20 })
app.use(['/api/ai', '/api/resumes/import'], aiLimiter)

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