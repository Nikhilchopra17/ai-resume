import mongoose from 'mongoose'
import cleanJson from './cleanJson.js'

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'],
      default: 'Applied',
    },
    jobUrl: { type: String, default: '', maxlength: 2000, validate: isWebUrl },
    source: { type: String, default: '', maxlength: 50 },
    location: { type: String, default: '', trim: true, maxlength: 150 },
    appliedOn: { type: Date, default: Date.now },
    matchScore: { type: Number, default: null },
    jobDescription: { type: String, default: '', maxlength: 10000 },  },
  { timestamps: true }
)

function isWebUrl(value) {
  if (value === '') return true
  try {
    const { protocol } = new URL(value)
    return protocol === 'http:' || protocol === 'https:'
  } catch {
    return false
  }
}



applicationSchema.set('toJSON', { transform: cleanJson })

export default mongoose.model('Application', applicationSchema)