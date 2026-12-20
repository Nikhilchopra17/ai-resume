import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import requireAuth from '../middleware/auth.js'
import { isText } from '../utils.js'
import Resume from '../models/Resume.js'
import { sendOtpEmail } from '../utils/sendOtp.js'

const router = Router()

function makeToken(userId, expiresIn = '7d') {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn })
}

function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body

  if (!isText(name) || !isText(email) || !isText(password)) {
    return res.status(400).json({ message: 'Name, email and password are required' })
  }
  if (password.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters' })
  }

  const normalizedEmail = email.toLowerCase().trim()
  const existing = await User.findOne({ email: normalizedEmail })
  if (existing) {
    return res.status(409).json({ message: 'An account with this email already exists' })
  }

  const hashed = await bcrypt.hash(password, 10)
  const otpCode = generateOtp()
  const otpExpires = new Date(Date.now() + 10 * 60 * 1000)

  const user = await User.create({
    name,
    email: normalizedEmail,
    password: hashed,
    isVerified: false,
    otpCode,
    otpExpires,
  })

  await Resume.create({
    user: user.id,
    name: 'Base resume',
    isBase: true,
    content: { name: user.name, email: user.email },
  })

  await sendOtpEmail(user.email, otpCode)

  res.status(201).json({
    needsVerification: true,
    email: user.email,
    message: 'Verification code sent to your email',
  })
})

router.post('/verify-email', async (req, res) => {
  const { email, otp } = req.body

  if (!isText(email) || !isText(otp)) {
    return res.status(400).json({ message: 'Email and verification code are required' })
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+otpCode +otpExpires')
  if (!user) {
    return res.status(404).json({ message: 'Account not found' })
  }
  if (user.isVerified) {
    return res.json({ token: makeToken(user.id), user })
  }
  if (!user.otpCode || user.otpCode !== otp.trim()) {
    return res.status(400).json({ message: 'Invalid verification code' })
  }
  if (!user.otpExpires || user.otpExpires < new Date()) {
    return res.status(400).json({ message: 'Verification code has expired. Please request a new one.' })
  }

  user.isVerified = true
  user.otpCode = undefined
  user.otpExpires = undefined
  await user.save()

  res.json({ token: makeToken(user.id), user })
})

router.post('/resend-otp', async (req, res) => {
  const { email } = req.body

  if (!isText(email)) {
    return res.status(400).json({ message: 'Email is required' })
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() })
  if (!user) {
    return res.status(404).json({ message: 'Account not found' })
  }
  if (user.isVerified) {
    return res.status(400).json({ message: 'This email is already verified' })
  }

  const otpCode = generateOtp()
  user.otpCode = otpCode
  user.otpExpires = new Date(Date.now() + 10 * 60 * 1000)
  await user.save()

  await sendOtpEmail(user.email, otpCode)
  res.json({ message: 'A new verification code has been sent' })
})

router.post('/login', async (req, res) => {
  const { email, password } = req.body

  if (!isText(email) || !isText(password)) {
    return res.status(400).json({ message: 'Email and password are required' })
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password')
  const match = user && (await bcrypt.compare(password, user.password))

  if (!match) {
    return res.status(401).json({ message: 'Invalid email or password' })
  }

  if (!user.isVerified) {
    return res.status(403).json({
      needsVerification: true,
      email: user.email,
      message: 'Please verify your email before logging in',
    })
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