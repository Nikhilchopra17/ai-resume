import { Router } from 'express'
import mongoose from 'mongoose'
import Application from '../models/Application.js'
import requireAuth from '../middleware/auth.js'
import { isText } from '../utils.js'

const router = Router()
router.use(requireAuth)

const editable = ['company', 'role', 'status', 'appliedOn', 'matchScore', 'jobDescription', 'jobUrl', 'source', 'location']
function pickFields(body) {
  const data = {}
  for (const key of editable) {
    if (body[key] !== undefined) data[key] = body[key]
  }
  return data
}

router.param('id', (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ message: 'Application not found' })
  }
  next()
})

router.get('/', async (req, res) => {
  const applications = await Application.find({ user: req.user.id }).sort({
    appliedOn: -1,
    createdAt: -1,
  })
  res.json(applications)
})

router.get('/:id', async (req, res) => {
  const application = await Application.findOne({ _id: req.params.id, user: req.user.id })
  if (!application) return res.status(404).json({ message: 'Application not found' })
  res.json(application)
})

router.post('/', async (req, res) => {
  const data = pickFields(req.body)

  if (!isText(data.company) || !isText(data.role)) {
    return res.status(400).json({ message: 'Company and role are required' })
  }

  const application = await Application.create({ ...data, user: req.user.id })
  res.status(201).json(application)
})

router.put('/:id', async (req, res) => {
  const application = await Application.findOne({ _id: req.params.id, user: req.user.id })
  if (!application) return res.status(404).json({ message: 'Application not found' })

  const data = pickFields(req.body)

  if (
    (data.company !== undefined && !isText(data.company)) ||
    (data.role !== undefined && !isText(data.role))
  ) {
    return res.status(400).json({ message: 'Company and role cannot be empty' })
  }

    if (data.status === 'Applied' && application.status === 'Saved' && data.appliedOn === undefined) {
    data.appliedOn = new Date()
  }

  application.set(data)
  await application.save()
  res.json(application)
})

router.delete('/:id', async (req, res) => {
  const deleted = await Application.findOneAndDelete({ _id: req.params.id, user: req.user.id })
  if (!deleted) return res.status(404).json({ message: 'Application not found' })
  res.json({ message: 'Deleted' })
})

export default router