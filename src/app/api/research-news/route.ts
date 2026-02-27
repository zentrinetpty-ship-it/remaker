import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const { query, country = 'Global' } = await req.json()

    const newsApiKey = process.env.NEWS_API_KEY
    if (!newsApiKey) {
      // Return mock data if API key is missing
      return NextResponse.json({
        success: true,
        articles: [
          {
            title: `Latest developments in ${query}`,
            description: 'Comprehensive coverage of recent events and analysis.',
            source: 'News Source',
            publishedAt: new Date().toISOString(),
            url: '#'
          }
        ]
      })
    }

    const countryMap: { [key: string]: string } = {
      'Nigeria': 'ng',
      'South Africa': 'za', 
      'America': 'us',
      'Global': ''
    }

    const countryCode = countryMap[country] || ''
    const baseUrl = countryCode 
      ? `https://newsapi.org/v2/top-headlines?country=${countryCode}&q=${encodeURIComponent(query)}`
      : `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&sortBy=publishedAt`

    const response = await fetch(`${baseUrl}&apiKey=${newsApiKey}`)
    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'News API failed')
    }

    return NextResponse.json({
      success: true,
      articles: data.articles?.slice(0, 10) || []
    })

  } catch (error) {
    console.error('News research failed:', error)
    return NextResponse.json(
      { error: 'Failed to fetch news' },
      { status: 500 }
    )
  }
}
