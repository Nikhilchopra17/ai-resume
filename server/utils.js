export function isText(value) {
  return typeof value === 'string' && value.trim() !== ''
}

export function isObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}