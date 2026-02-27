import { NextRequest, NextResponse } from 'next/server'
import { selfdb } from '@/lib/selfdb'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const email = searchParams.get('email')

    if (!email) {
      return NextResponse.json({ error: 'Email required' }, { status: 400 })
    }

    // Search for user by email using search parameter
    let users = await selfdb.getUser(email)

    if (users.length === 0) {
      // Create user if not found with default values
      const name = email.split('@')[0]
      await selfdb.createUser({
        email,
        first_name: name,
        last_name: 'User',
        password: 'Password123!'
      })
      users = await selfdb.getUser(email)
    }

    // Convert SelfDB format to frontend format
    const user = users[0]
    const formattedUser = {
      id: user.id,
      email: user.email,
      name: `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.email.split('@')[0],
      subscriptionTier: 'free'
    }

    return NextResponse.json({ success: true, user: formattedUser })
  } catch (error) {
    console.error('User lookup failed:', error)
    return NextResponse.json(
      { error: 'Failed to get user', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const { email, name, password } = await req.json()

    // Split name into first and last
    const nameParts = (name || '').split(' ')
    const first_name = nameParts[0] || 'User'
    const last_name = nameParts.slice(1).join(' ') || 'Name'

    // Check if user exists
    const existingUsers = await selfdb.getUser(email)

    if (existingUsers.length > 0) {
      return NextResponse.json({ success: true, user: existingUsers[0] })
    }

    // Create new user with SelfDB format
    // Password must be at least 8 chars
    const safePassword = password && password.length >= 8 ? password : 'Password123!'

    const userData = {
      email,
      first_name,
      last_name,
      password: safePassword
    }

    console.log('[USER API] Creating user in SelfDB with:', { email, first_name, last_name })
    const newUser = await selfdb.createUser(userData)
    console.log('[USER API] Received new user from SelfDB:', newUser)

    // SelfDB returns a single object, not an array
    const user = Array.isArray(newUser) ? newUser[0] : newUser

    if (!user) {
      return NextResponse.json(
        { error: 'Failed to create user', details: 'No user returned from database' },
        { status: 500 }
      )
    }

    console.log('[USER API] Final user object formatting:', user)
    // Convert to frontend format
    const formattedUser = {
      id: user.id,
      email: user.email,
      name: `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.email.split('@')[0],
      subscriptionTier: 'free'
    }

    return NextResponse.json({ success: true, user: formattedUser })

  } catch (error) {
    console.error('User creation failed:', error)
    return NextResponse.json(
      { error: 'Failed to create user', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
