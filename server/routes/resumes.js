import { Router } from 'express'
import mongoose from 'mongoose'
import Resume from '../models/Resume.js'
import requireAuth from '../middleware/auth.js'
import { isText, isObject } from '../utils.js'

const router = Router()
router.use(requireAuth)

router.param('id', (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ message: 'Resume not found' })
  }
  next()
})

function findOwned(req) {
  return Resume.findOne({ _id: req.params.id, user: req.user.id })
}

router.get('/', async (req, res) => {
  const resumes = await Resume.find({ user: req.user.id }).sort({ updatedAt: -1 })
  res.json(resumes)
})

router.get('/:id', async (req, res) => {
  const resume = await findOwned(req)
  if (!resume) return res.status(404).json({ message: 'Resume not found' })
  res.json(resume)
})

router.post('/', async (req, res) => {
  const { name, template, font, tailoredFor, content } = req.body

  if (!isText(name)) {
    return res.status(400).json({ message: 'Resume name is required' })
  }
  if (content !== undefined && !isObject(content)) {
    return res.status(400).json({ message: 'Invalid resume content' })
  }

  const resume = await Resume.create({
    user: req.user.id,
    name,
    template,
    font,
    tailoredFor,
    content,
  })
  res.status(201).json(resume)
})

router.put('/:id', async (req, res) => {
  const resume = await findOwned(req)
  if (!resume) return res.status(404).json({ message: 'Resume not found' })

  const { name, template, font, tailoredFor, content } = req.body

  if (name !== undefined) {
    if (!isText(name)) return res.status(400).json({ message: 'Resume name is required' })
    resume.name = name
  }
  if (template !== undefined) resume.template = template
  if (font !== undefined) resume.font = font
  if (tailoredFor !== undefined) resume.tailoredFor = tailoredFor
  if (content !== undefined) {
    if (!isObject(content)) return res.status(400).json({ message: 'Invalid resume content' })
    resume.content = { ...resume.content.toObject(), ...content }
  }

  await resume.save()
  res.json(resume)
})

router.post('/:id/duplicate', async (req, res) => {
  const source = await findOwned(req)
  if (!source) return res.status(404).json({ message: 'Resume not found' })

  const name = req.body?.name
  const copy = await Resume.create({
    user: req.user.id,
    name: isText(name) ? name : `${source.name} (Copy)`,
    template: source.template,
    font: source.font,
    tailoredFor: source.tailoredFor,
    content: source.content.toObject(),
  })
  res.status(201).json(copy)
})

router.delete('/:id', async (req, res) => {
  const resume = await findOwned(req)
  if (!resume) return res.status(404).json({ message: 'Resume not found' })

  const count = await Resume.countDocuments({ user: req.user.id })
  if (count === 1) {
    return res.status(400).json({ message: 'You need to keep at least one resume' })
  }

  await resume.deleteOne()

  let newBaseId
  if (resume.isBase) {
    const next = await Resume.findOne({ user: req.user.id }).sort({ updatedAt: -1 })
    await Resume.updateOne({ _id: next._id }, { isBase: true }, { timestamps: false })
    newBaseId = next.id
  }

  res.json({ message: 'Deleted', newBaseId })
})

export default router