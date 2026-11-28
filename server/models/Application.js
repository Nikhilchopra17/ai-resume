import mongoose from 'mongoose'
import cleanJson from './cleanJson.js'

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['Applied', 'Interview', 'Offer', 'Rejected'],
      default: 'Applied',
    },
    appliedOn: { type: Date, default: Date.now },
    matchScore: { type: Number, default: null },
    jobDescription: { type: String, default: '', maxlength: 10000 },  },
  { timestamps: true }
)

applicationSchema.set('toJSON', { transform: cleanJson })

export default mongoose.model('Application', applicationSchema)