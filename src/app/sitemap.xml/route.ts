import { NextResponse } from 'next/server'
import sitemap from '@/lib/sitemap'

export async function GET() {
  const sitemapData = sitemap()
  
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapData.map(page => `
  <url>
    <loc>${page.url}</loc>
    <lastmod>${typeof page.lastModified === 'string' ? page.lastModified : page.lastModified?.toISOString() || new Date().toISOString()}</lastmod>
    <changefreq>${page.changeFrequency}</changefreq>
    <priority>${page.priority}</priority>
  </url>`).join('')}
</urlset>`

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  })
}
