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
    isVerified: { type: Boolean, default: false },
    otpCode: { type: String, select: false },
    otpExpires: { type: Date, select: false },
  },
  { timestamps: true }
)

userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password
    delete ret.otpCode
    delete ret.otpExpires
    return cleanJson(doc, ret)
  },
})
export default mongoose.model('User', userSchema)