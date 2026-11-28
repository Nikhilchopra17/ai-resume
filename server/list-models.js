import 'dotenv/config'

const res = await fetch('https://generativelanguage.googleapis.com/v1beta/openai/models', {
  headers: { Authorization: `Bearer ${process.env.GEMINI_API_KEY}` },
})
const data = await res.json()
console.log(data.data ? data.data.map(model => model.id).join('\n') : data)