import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { generateExcerpt } from '@/lib/blog-content-utils'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const q = (searchParams.get('search') || '').trim()
    const limit = parseInt(searchParams.get('limit') || '5') || 5

    if (!q) {
      return NextResponse.json({ success: true, data: [] })
    }

    // Query each model for relevant items (simple, safe contains checks)
    const [destinations, experiences, tours] = await Promise.all([
      prisma.destinations.findMany({
        where: {
          isActive: true,
          OR: [
            { name: { contains: q } },
            { description: { contains: q } },
            { location: { contains: q } },
          ],
        },
        take: limit,
      }),
      prisma.experiences.findMany({
        where: {
          OR: [
            { title: { contains: q } },
            { description: { contains: q } },
          ],
        },
        take: limit,
      }),
      prisma.tours.findMany({
        where: {
          OR: [
            { title: { contains: q } },
            { description: { contains: q } },
          ],
        },
        take: limit,
      }),
    ])

    // Map to unified shape with a simple score heuristic
    const items: Array<any> = []

    destinations.forEach((d) => {
      const titleMatch = d.name?.toLowerCase().includes(q.toLowerCase())
      const descMatch = d.description?.toLowerCase().includes(q.toLowerCase())
      const score = (titleMatch ? 2 : 0) + (descMatch ? 1 : 0)
      items.push({
        id: d.id,
        type: 'destination',
        title: d.name,
        excerpt: generateExcerpt(d.description || '', 100),
        href: `/destinations/${d.id}`,
        rating: d.rating || null,
        score,
      })
    })

    experiences.forEach((e) => {
      const titleMatch = e.title?.toLowerCase().includes(q.toLowerCase())
      const descMatch = e.description?.toLowerCase().includes(q.toLowerCase())
      const score = (titleMatch ? 2 : 0) + (descMatch ? 1 : 0)
      items.push({
        id: e.id,
        type: 'experience',
        title: e.title,
        excerpt: generateExcerpt(e.description || '', 100),
        href: `/experiences/${e.id}`,
        rating: e.rating || null,
        score,
      })
    })

    tours.forEach((t) => {
      const titleMatch = t.title?.toLowerCase().includes(q.toLowerCase())
      const descMatch = t.description?.toLowerCase().includes(q.toLowerCase())
      const score = (titleMatch ? 2 : 0) + (descMatch ? 1 : 0)
      items.push({
        id: t.id,
        type: 'tour',
        title: t.title,
        excerpt: generateExcerpt(t.description || '', 100),
        href: `/tours/${t.id}`,
        rating: t.rating || null,
        score,
      })
    })

    // Sort by score desc then rating desc
    items.sort((a, b) => {
      if ((b.score || 0) - (a.score || 0) !== 0) return (b.score || 0) - (a.score || 0)
      return (b.rating || 0) - (a.rating || 0)
    })

    const limited = items.slice(0, limit)

    return NextResponse.json({ success: true, data: limited })
  } catch (error) {
    console.error('Search error', error)
    return NextResponse.json({ success: false, error: 'Search failed' }, { status: 500 })
  }
}