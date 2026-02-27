import { NextRequest, NextResponse } from 'next/server'
import { selfdb } from '@/lib/selfdb'

export async function POST(req: NextRequest) {
  try {
    const { title, project, userId } = await req.json()

    if (!title || !project || !userId) {
      return NextResponse.json({ error: 'Title, project data, and user ID required' }, { status: 400 })
    }

    // Create project
    const projectResult = await selfdb.createProject({
      title,
      description: `${project.slides?.length || 0} slides`,
      category: project.videoTone || 'explainer',
      user_id: userId,
      status: 'draft'
    })

    const projectRecord = projectResult[0]

    // Create project settings
    await selfdb.createSettings({
      project_id: projectRecord.id,
      duration: project.duration || 30,
      tone: project.videoTone || 'professional',
      slide_count: project.slides?.length || 0,
      asset_type: project.assetType || 'image',
      video_provider: project.videoProvider || 'pexels',
      voice_id: project.voiceoverStyle || 'professional',
      music_style: project.musicMood || 'neutral'
    })

    // Create slides if they exist
    if (project.slides && project.slides.length > 0) {
      const slidesData = project.slides.map((slide: any, index: number) => ({
        project_id: projectRecord.id,
        slide_order: index,
        script: slide.narration || slide.title || '',
        image_url: slide.assetType === 'image' ? slide.assetUrl : null,
        video_url: slide.assetType === 'video' ? slide.assetUrl : null,
        duration: slide.duration || 6,
        voice_url: slide.voiceUrl || null,
        visual_description: slide.imagePrompt || slide.videoPrompt || ''
      }))

      await selfdb.createSlides(slidesData)
    }

    // Get full project with relations
    const fullProject = await selfdb.getProject(projectRecord.id)

    return NextResponse.json({ success: true, project: fullProject[0] })
  } catch (error) {
    console.error('Project creation failed:', error)
    return NextResponse.json(
      { error: 'Failed to create project' },
      { status: 500 }
    )
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 })
    }

    const projects = await selfdb.getProjects(userId)

    return NextResponse.json({ success: true, projects })
  } catch (error) {
    console.error('Failed to fetch projects:', error)
    return NextResponse.json(
      { error: 'Failed to fetch projects' },
      { status: 500 }
    )
  }
}
