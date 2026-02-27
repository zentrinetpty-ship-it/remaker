// SelfDB Client for ExplainaPro - Free Access Mode (No API Key Required)
const SELFDB_URL = process.env.SELFDB_URL || 'http://localhost:8000'
const SELFDB_PROJECT_ID = process.env.SELFDB_PROJECT_ID || 'explainapro'

class SelfDBClient {
  private baseUrl: string
  private projectId: string

  constructor() {
    this.baseUrl = SELFDB_URL
    this.projectId = SELFDB_PROJECT_ID
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${this.baseUrl}${endpoint}`
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    }

    const response = await fetch(url, {
      ...options,
      headers,
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`SelfDB API error: ${response.status} ${response.statusText} - ${errorText}`)
    }

    return response.json()
  }

  // Users
  async createUser(userData: any) {
    return this.request('/users/', {
      method: 'POST',
      body: JSON.stringify(userData),
    })
  }

  async getUser(email: string) {
    // Use search parameter instead of email (SelfDB only allows specific params)
    return this.request(`/users/?search=${encodeURIComponent(email)}`)
  }

  async updateUser(id: string, userData: any) {
    return this.request(`users?id=eq.${id}`, {
      method: 'PATCH',
      body: JSON.stringify(userData),
    })
  }

  // Projects
  async createProject(projectData: any) {
    return this.request('/projects/', {
      method: 'POST',
      body: JSON.stringify(projectData),
    })
  }

  async getProjects(userId: string) {
    return this.request(`/projects/?user_id=${encodeURIComponent(userId)}`)
  }

  async getProject(id: string) {
    return this.request(`/projects/${encodeURIComponent(id)}`)
  }

  async updateProject(id: string, projectData: any) {
    return this.request(`/projects/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(projectData),
    })
  }

  async deleteProject(id: string) {
    return this.request(`/projects/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    })
  }

  // Slides
  async createSlides(projectId: string, slidesData: any[]) {
    return this.request(`/projects/${encodeURIComponent(projectId)}/slides`, {
      method: 'POST',
      body: JSON.stringify(slidesData),
    })
  }

  async getSlides(projectId: string) {
    return this.request(`/projects/${encodeURIComponent(projectId)}/slides`)
  }

  async updateSlide(id: string, slideData: any) {
    return this.request(`/slides/?id=${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(slideData),
    })
  }

  async deleteSlides(projectId: string) {
    return this.request(`/projects/${encodeURIComponent(projectId)}/slides`, {
      method: 'DELETE',
    })
  }

  // Project Settings
  async createSettings(settingsData: any) {
    const projectId = settingsData.project_id
    return this.request(`/projects/${encodeURIComponent(projectId)}/settings`, {
      method: 'POST',
      body: JSON.stringify(settingsData),
    })
  }

  async getSettings(projectId: string) {
    return this.request(`/projects/${encodeURIComponent(projectId)}/settings`)
  }

  async updateSettings(projectId: string, settingsData: any) {
    return this.request(`/projects/${encodeURIComponent(projectId)}/settings`, {
      method: 'PATCH',
      body: JSON.stringify(settingsData),
    })
  }

  // Render Jobs
  async createRenderJob(jobData: any) {
    return this.request('/render_jobs/', {
      method: 'POST',
      body: JSON.stringify(jobData),
    })
  }

  async getRenderJob(id: string) {
    return this.request(`/render_jobs/?id=${encodeURIComponent(id)}`)
  }

  async updateRenderJob(id: string, jobData: any) {
    return this.request(`/render_jobs/?id=${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(jobData),
    })
  }
}

export const selfdb = new SelfDBClient()
