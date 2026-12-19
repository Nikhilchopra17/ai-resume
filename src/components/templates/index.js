import { createElement } from 'react'
import AtsTemplate from './AtsTemplate'

const StandardTemplate = props => createElement(AtsTemplate, { ...props, variant: 'standard' })
const ClassicTemplate = props => createElement(AtsTemplate, { ...props, variant: 'classic' })

export const resumeTemplateRegistry = {
  standard: StandardTemplate,
  classic: ClassicTemplate,
  // Fallbacks so older saved resumes render cleanly
  modern: StandardTemplate,
  minimal: StandardTemplate,
  technical: StandardTemplate,
}