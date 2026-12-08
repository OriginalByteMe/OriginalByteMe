'use client'

import { useEffect } from 'react'
import type { Corpus } from '@/lib/corpus/types'

interface WebMcpTool {
  name: string
  description: string
  inputSchema: Record<string, unknown>
  execute: (input: Record<string, unknown>, options?: { signal?: AbortSignal }) => Promise<unknown>
}

interface ModelContext {
  registerTool: (tool: WebMcpTool, options?: { signal?: AbortSignal }) => void
}

const PAGES = { home: '/', story: '/#story', benchmark: '/benchmark', blog: 'https://blog.noahrijkaard.com' } as const
const SECTIONS = ['bio', 'careerTimeline', 'skills', 'operatingSystems', 'projects', 'contact', 'funFacts'] as const

export default function WebMcpTools({ corpus }: { corpus: Corpus }) {
  useEffect(() => {
    type WithModelContext = { modelContext?: ModelContext }
    const modelContext = (document as Document & WithModelContext).modelContext ?? (navigator as Navigator & WithModelContext).modelContext
    if (!modelContext) return
    const controller = new AbortController()
    const tools: WebMcpTool[] = [
      {
        name: 'search_portfolio',
        description: "Search Noah Rijkaard's projects, jobs and skills by keyword.",
        inputSchema: {
          type: 'object',
          properties: { query: { type: 'string', description: 'Keyword to search for' } },
          required: ['query'],
        },
        execute: async ({ query }) => {
          const q = String(query).toLowerCase()
          const hit = (value: unknown) => JSON.stringify(value).toLowerCase().includes(q)
          return {
            projects: corpus.projects.filter(hit),
            jobs: corpus.careerTimeline.filter(hit),
            skills: corpus.skills.flatMap((c) => c.skills.filter(hit).map((s) => ({ category: c.category, name: s.name }))),
          }
        },
      },
      {
        name: 'get_profile',
        description: "Get one section of Noah Rijkaard's profile: bio, career, skills, projects, contact and more.",
        inputSchema: {
          type: 'object',
          properties: { section: { type: 'string', enum: SECTIONS } },
          required: ['section'],
        },
        execute: async ({ section }) => corpus[section as (typeof SECTIONS)[number]] ?? { error: `Unknown section ${String(section)}` },
      },
      {
        name: 'navigate',
        description: 'Navigate to a page on the site.',
        inputSchema: {
          type: 'object',
          properties: { page: { type: 'string', enum: Object.keys(PAGES) } },
          required: ['page'],
        },
        execute: async ({ page }) => {
          const url = PAGES[page as keyof typeof PAGES]
          if (!url) return { error: `Unknown page ${String(page)}` }
          window.location.assign(url)
          return { navigatedTo: url }
        },
      },
      {
        name: 'ask_noah',
        description:
          "Ask Noah Rijkaard a question. Returns a JSON answer (a small generated site grounded in Noah's real experience) and a URL that renders it as a web page.",
        inputSchema: {
          type: 'object',
          properties: { question: { type: 'string', description: 'Question for Noah', minLength: 1 } },
          required: ['question'],
        },
        execute: async ({ question }, { signal } = {}) => {
          const response = await fetch('/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ question }),
            signal,
          })
          if (!response.ok) return { error: (await response.json().catch(() => null)) ?? `Request failed (${response.status})` }
          const events = (await response.text()).split('\n').filter(Boolean).map((line) => JSON.parse(line))
          const terminal = events.findLast((e) => e.type === 'complete' || e.type === 'error' || e.publicationToken)
          if (!terminal || terminal.type === 'error') return { error: terminal?.message ?? 'No answer was generated' }
          let story = terminal.story
          if (!story) {
            const published = await fetch('/api/generate/publish', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ publicationToken: terminal.publicationToken }),
              signal,
            })
            if (!published.ok) return { error: `Publication failed (${published.status})` }
            story = (await published.json()).story
          }
          return { url: `${window.location.origin}/ask/${encodeURIComponent(story.id)}`, answer: story }
        },
      },
    ]
    for (const tool of tools) modelContext.registerTool(tool, { signal: controller.signal })
    return () => controller.abort()
  }, [corpus])
  return null
}
