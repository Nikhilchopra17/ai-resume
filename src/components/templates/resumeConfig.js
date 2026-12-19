export const RESUME_TEMPLATES = [
  { id: 'standard', label: 'Standard' },
  { id: 'classic', label: 'Classic Centered' },
]

export const RESUME_FONTS = [
  { id: 'sans', label: 'Inter', family: "'Inter', ui-sans-serif, system-ui, sans-serif" },
  { id: 'arial', label: 'Arial', family: 'Arial, Helvetica, sans-serif' },
  { id: 'serif', label: 'Serif', family: "'Lora', Georgia, 'Times New Roman', serif" },
  { id: 'calibri', label: 'Calibri', family: "Calibri, 'Segoe UI', Tahoma, sans-serif" },
]

export const DEFAULT_SECTION_ORDER = [
  'summary',
  'skills',
  'experience',
  'projects',
  'education',
]

export const SECTION_LABELS = {
  summary: 'Summary',
  skills: 'Skills',
  experience: 'Experience',
  projects: 'Projects',
  education: 'Education',
}

export function getSectionOrder(savedOrder) {
  const valid = (savedOrder || []).filter(key => DEFAULT_SECTION_ORDER.includes(key))
  const missing = DEFAULT_SECTION_ORDER.filter(key => !valid.includes(key))
  return [...valid, ...missing]
}

export function getFontFamily(fontId) {
  const match = RESUME_FONTS.find(font => font.id === fontId)
  return match ? match.family : RESUME_FONTS[0].family
}