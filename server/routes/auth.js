import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import requireAuth from '../middleware/auth.js'
import { isText } from '../utils.js'
import Resume from '../models/Resume.js'

const router = Router()

function makeToken(userId, expiresIn = '7d') {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn })
}


router.post('/register', async (req, res) => {
  const { name, email, password } = req.body

  if (!isText(name) || !isText(email) || !isText(password)) {
    return res.status(400).json({ message: 'Name, email and password are required' })
  }
  if (password.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters' })
  }

  const existing = await User.findOne({ email: email.toLowerCase() })
  if (existing) {
    return res.status(409).json({ message: 'An account with this email already exists' })
  }

  const hashed = await bcrypt.hash(password, 10)
  const user = await User.create({ name, email, password: hashed })
  await Resume.create({
  user: user.id,
  name: 'Base resume',
  isBase: true,
  content: { name: user.name, email: user.email },
})

  res.status(201).json({ token: makeToken(user.id), user })
})

router.post('/login', async (req, res) => {
  const { email, password } = req.body

  if (!isText(email) || !isText(password)) {
    return res.status(400).json({ message: 'Email and password are required' })
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password')
  const match = user && (await bcrypt.compare(password, user.password))

  if (!match) {
    return res.status(401).json({ message: 'Invalid email or password' })
  }

  res.json({ token: makeToken(user.id), user })
})

router.get('/me', requireAuth, (req, res) => {
  res.json(req.user)
})

router.put('/me', requireAuth, async (req, res) => {
  const { name, email, title, location, bio, avatar } = req.body

  if (name !== undefined && !isText(name)) {
    return res.status(400).json({ message: 'Name cannot be empty' })
  }
  if (email !== undefined) {
    if (!isText(email)) {
      return res.status(400).json({ message: 'Email cannot be empty' })
    }
    const taken = await User.findOne({ email: email.toLowerCase(), _id: { $ne: req.user.id } })
    if (taken) {
      return res.status(409).json({ message: 'An account with this email already exists' })
    }
  }

  const fields = { name, email, title, location, bio, avatar }
  for (const [key, value] of Object.entries(fields)) {
    if (typeof value === 'string') req.user[key] = value
  }

  await req.user.save()
  res.json(req.user)
})

router.post('/extension-token', requireAuth, (req, res) => {
  res.json({ token: makeToken(req.user.id, '30d') })
})

export default router