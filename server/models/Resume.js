import mongoose from 'mongoose'
import cleanJson from './cleanJson.js'

const contentSchema = new mongoose.Schema(
  {
    name: { type: String, default: '' },
    title: { type: String, default: '' },
    email: { type: String, default: '' },
    location: { type: String, default: '' },
    summary: { type: String, default: '' },
    sectionOrder: { type: [String], default: ['summary', 'experience', 'skills', 'education'] },
    experience: [
      {
        _id: false,
        company: String,
        role: String,
        period: String,
        bullets: [String],
      },
    ],
    skills: [String],
    education: [
      {
        _id: false,
        institution: String,
        degree: String,
        period: String,
      },
    ],
  },
  { _id: false }
)

const resumeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    template: { type: String, default: 'classic' },
    isBase: { type: Boolean, default: false },
    tailoredFor: { type: String, default: null },
    content: { type: contentSchema, default: () => ({}) },
  },
  { timestamps: true }
)

resumeSchema.set('toJSON', { transform: cleanJson })

export default mongoose.model('Resume', resumeSchema)