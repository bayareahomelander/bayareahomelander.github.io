// What only the home page says. Shared facts are in site.ts, the projects in projects.ts.
// Drafted from Paco's résumé and the Medium roadmaps.

import { article, courses, progress, series } from './writing'

export const intro = {
  // Paco prefers LLM inference, optimization and GPU roles; the wording was left to Claude.
  status: 'Open to LLM inference and GPU optimization roles',
  lead: 'Machine learning engineer. I fine-tune large language models and make them fast to serve.',
  about:
    'At Z.AI I fine-tuned GLM-family models and cut median response latency by 28% under multi-user serving loads. I also built Onyx, an inference engine whose speculative decoding keeps greedy output identical to the target model, token for token, and I’m building Baryte, a mixture-of-experts inference engine in C++ and CUDA with hand-written 4-bit kernels. And I write a course-like series on Medium about how LLMs work.',
}

export const experience = [
  {
    role: 'Machine Learning Engineer',
    org: 'Z.AI',
    place: 'Remote, Canada',
    dates: 'June 2022 – February 2025',
    points: [
      'Fine-tuned GLM-family LLMs with LoRA and 4-bit QLoRA: multilingual benchmark accuracy up 8%, adapter training cost down about 30% against full fine-tuning.',
      'Cut median response latency by 28% under multi-user serving loads with TensorRT-LLM, FlashAttention, KV-cache reuse and continuous batching.',
    ],
  },
  {
    role: 'Data Science Research Assistant',
    org: 'University of British Columbia',
    place: 'Vancouver, Canada',
    dates: 'September 2019 – April 2021',
    points: [
      'Built supervised models across 200+ features from 5,000+ social media observations, improving classification precision by 10% over a logistic-regression baseline.',
    ],
  },
]

export const education = {
  /** Its label under Experience, so it doesn't read as a third job. */
  heading: 'Education',
  degree: 'Bachelor’s degree',
  school: 'University of British Columbia',
  place: 'Vancouver, Canada',
  dates: '2016 – 2021',
}

// The articles and courses live in writing.ts; the home page shows the courses and three articles.
const featured = [article(2, 1), article(1, 11), article(1, 1)]

export const writing = {
  intro: series.intro,
  // Each course leads to its section of the Writing page (its heading's id there).
  courses: courses.map((course) => ({ name: course.name, note: `Course ${course.number} · ${progress(course)}`, href: `/writing/#course-${course.number}-title` })),
  featured: featured.map((a) => ({ title: a.title, meta: `Course ${a.course.number}, Article ${a.number}`, href: a.href })),
}
