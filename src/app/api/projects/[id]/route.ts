import { NextRequest, NextResponse } from 'next/server'
import { selfdb } from '@/lib/selfdb'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const project = await selfdb.getProject(params.id)

    if (!project || project.length === 0) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    // Get slides and settings for the project
    const [slides, settings] = await Promise.all([
      selfdb.getSlides(params.id),
      selfdb.getSettings(params.id)
    ])

    const fullProject = {
      ...project[0],
      slides: slides || [],
      settings: settings?.[0] || null
    }

    return NextResponse.json({ success: true, project: fullProject })
  } catch (error) {
    console.error('Failed to fetch project:', error)
    return NextResponse.json(
      { error: 'Failed to fetch project' },
      { status: 500 }
    )
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { title, project, userId } = await req.json()

    // Update project basic info
    await selfdb.updateProject(params.id, {
      title,
      description: `${project.slides?.length || 0} slides`,
      category: project.videoTone || 'explainer'
    })

    // Update settings
    await selfdb.updateSettings(params.id, {
      duration: project.duration || 30,
      tone: project.videoTone || 'professional',
      slide_count: project.slides?.length || 0,
      asset_type: project.assetType || 'image',
      video_provider: project.videoProvider || 'pexels',
      voice_id: project.voiceoverStyle || 'professional',
      music_style: project.musicMood || 'neutral'
    })

    // Delete existing slides and create new ones
    await selfdb.deleteSlides(params.id)
    
    if (project.slides && project.slides.length > 0) {
      const slidesData = project.slides.map((slide: any, index: number) => ({
        project_id: params.id,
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

    // Get updated project
    const updatedProject = await selfdb.getProject(params.id)
    const [slides, settings] = await Promise.all([
      selfdb.getSlides(params.id),
      selfdb.getSettings(params.id)
    ])

    const fullProject = {
      ...updatedProject[0],
      slides: slides || [],
      settings: settings?.[0] || null
    }

    return NextResponse.json({ success: true, project: fullProject })
  } catch (error) {
    console.error('Failed to update project:', error)
    return NextResponse.json(
      { error: 'Failed to update project' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await selfdb.deleteProject(params.id)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete project:', error)
    return NextResponse.json(
      { error: 'Failed to delete project' },
      { status: 500 }
    )
  }
}
