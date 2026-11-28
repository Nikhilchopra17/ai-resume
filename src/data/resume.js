export const resumeVersions = [
  {
    id: 1,
    name: 'Base resume',
    updatedOn: '2026-07-20',
    isBase: true,
    tailoredFor: null,
    template: 'classic',
  },
  {
    id: 2,
    name: 'Tailored for Stripe',
    updatedOn: '2026-08-03',
    isBase: false,
    tailoredFor: 'Stripe — Frontend Engineer',
    template: 'technical',
  },
  {
    id: 3,
    name: 'Tailored for Linear',
    updatedOn: '2026-07-16',
    isBase: false,
    tailoredFor: 'Linear — UI Engineer',
    template: 'minimal',
  },
]

export const resumeContent = {
  1: {
    name: 'Alex Morgan',
    title: 'Frontend Engineer',
    email: 'alex.morgan@email.com',
    location: 'Austin, TX',
    summary: 'Frontend engineer with 5 years building React applications, focused on performance and accessibility.',
    sectionOrder: ['summary', 'experience', 'skills', 'education'],
    experience: [
      {
        company: 'Pixel Labs',
        role: 'Frontend Engineer',
        period: '2022 — Present',
        bullets: [
          'Rebuilt the checkout flow, cutting load time by 40%',
          'Led migration from class components to hooks across the codebase',
        ],
      },
      {
        company: 'Buildwise',
        role: 'Junior Developer',
        period: '2020 — 2022',
        bullets: [
          'Shipped internal dashboard used by 200+ employees',
          'Introduced component testing with Jest and RTL',
        ],
      },
    ],
    skills: ['React', 'TypeScript', 'Tailwind', 'Node.js', 'GraphQL'],
    education: [
      {
        institution: 'University of Texas at Austin',
        degree: 'B.S. in Computer Science',
        period: '2016 — 2020',
      },
    ],
  },
  2: {
    name: 'Alex Morgan',
    title: 'Frontend Engineer',
    email: 'alex.morgan@email.com',
    location: 'Austin, TX',
    summary: 'Frontend engineer specializing in payments UI and high-scale checkout systems, 5 years experience.',
    sectionOrder: ['summary', 'experience', 'skills', 'education'],
    experience: [
      {
        company: 'Pixel Labs',
        role: 'Frontend Engineer',
        period: '2022 — Present',
        bullets: [
          'Rebuilt the checkout flow, cutting load time by 40% and improving conversion by 8%',
          'Built reusable payment component library adopted across 3 product teams',
        ],
      },
      {
        company: 'Buildwise',
        role: 'Junior Developer',
        period: '2020 — 2022',
        bullets: [
          'Shipped internal dashboard used by 200+ employees',
          'Introduced component testing with Jest and RTL',
        ],
      },
    ],
    skills: ['React', 'TypeScript', 'Tailwind', 'Stripe API', 'GraphQL'],
    education: [
      {
        institution: 'University of Texas at Austin',
        degree: 'B.S. in Computer Science',
        period: '2016 — 2020',
      },
    ],
  },
  3: {
    name: 'Alex Morgan',
    title: 'Frontend Engineer',
    email: 'alex.morgan@email.com',
    location: 'Austin, TX',
    summary: 'Frontend engineer with a strong eye for interface craft and design systems, 5 years experience.',
    sectionOrder: ['summary', 'experience', 'skills', 'education'],
    experience: [
      {
        company: 'Pixel Labs',
        role: 'Frontend Engineer',
        period: '2022 — Present',
        bullets: [
          'Rebuilt the checkout flow with a new component library and motion system',
          'Led migration from class components to hooks across the codebase',
        ],
      },
      {
        company: 'Buildwise',
        role: 'Junior Developer',
        period: '2020 — 2022',
        bullets: [
          'Designed and shipped internal dashboard used by 200+ employees',
          'Introduced component testing with Jest and RTL',
        ],
      },
    ],
    skills: ['React', 'TypeScript', 'Tailwind', 'Figma', 'Framer Motion'],
    education: [
      {
        institution: 'University of Texas at Austin',
        degree: 'B.S. in Computer Science',
        period: '2016 — 2020',
      },
    ],
  },
}