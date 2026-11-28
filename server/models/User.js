import mongoose from 'mongoose'
import cleanJson from './cleanJson.js'

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    avatar: { type: String, default: 'avatar_1' },
    location: { type: String, default: '', maxlength: 100 },
    title: { type: String, default: '', maxlength: 100 },
    bio: { type: String, default: '', maxlength: 500 },
  },
  { timestamps: true }
)

userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password
    return cleanJson(doc, ret)
  },
})
export default mongoose.model('User', userSchema)