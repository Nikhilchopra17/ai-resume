const BASE = 'https://generativelanguage.googleapis.com/v1beta/openai'

// Words that mark models we can't use for text-to-JSON work
const SKIP = ['image', 'tts', 'audio', 'live', 'embedding', 'robotics', 'computer', 'native', 'learnlm', 'gemma']

let cache = { models: [], savedAt: 0 }

const wait = ms => new Promise(resolve => setTimeout(resolve, ms))

function version(id) {
  return parseFloat(id.match(/\d+(\.\d+)?/)?.[0] || '0')
}

// Stable models first, then regular before lite, then newest first
function rank(a, b) {
  const unstable = id => /preview|exp/.test(id)
  const lite = id => id.includes('lite')
  return (unstable(a) - unstable(b)) || (lite(a) - lite(b)) || (version(b) - version(a))
}

async function getModels(key) {
  // You can still force a list in .env if you want
  if (process.env.GEMINI_MODELS) {
    return process.env.GEMINI_MODELS.split(',').map(name => name.trim()).filter(Boolean)
  }

  const oneHour = 60 * 60 * 1000
  if (cache.models.length && Date.now() - cache.savedAt < oneHour) {
    return cache.models
  }

  try {
    const res = await fetch(`${BASE}/models`, {
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(10000),
    })
    const data = await res.json()

    const models = data.data
      .map(model => model.id.replace(/^models\//, ''))
      .filter(id => id.startsWith('gemini') && id.includes('flash'))
      .filter(id => !SKIP.some(word => id.includes(word)))
      .sort(rank)
      .slice(0, 4)

    if (models.length) {
      console.log('Gemini models in use:', models.join(', '))
      cache = { models, savedAt: Date.now() }
      return models
    }
  } catch (err) {
    console.error('Could not list Gemini models:', err.message)
  }

  return [process.env.GEMINI_MODEL || 'gemini-3.8-flash']
}

async function tryModel(key, model, system, user) {
  try {
    const res = await fetch(`${BASE}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.3,
      }),
      signal: AbortSignal.timeout(25000),
    })

    if (res.ok) {
      const data = await res.json()
      return { text: data.choices[0].message.content }
    }

    const detail = await res.text()
    console.error(`LLM ${model} failed:`, res.status, detail.slice(0, 200))
    return { status: res.status }
  } catch (err) {
    console.error(`LLM ${model} error:`, err.message)
    return {}
  }
}

// Tries each model in order. If all fail, waits a moment and goes round once more.
export async function askLLM(system, user) {
  const key = process.env.GEMINI_API_KEY
  if (!key) throw new Error('GEMINI_API_KEY is not set')

  const models = await getModels(key)

   for (let round = 1; round <= 3; round++) {
    for (const model of models) {
      const result = await tryModel(key, model, system, user)

      if (result.text) return result.text
      if (result.status === 401 || result.status === 403) {
        throw new Error('The API key was rejected')
      }
    }
    if (round < 3) await wait(round * 4000)
  }

  throw new Error('All models failed')
}