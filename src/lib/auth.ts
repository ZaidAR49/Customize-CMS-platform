import type { NextAuthOptions } from 'next-auth'
import type { Session } from 'next-auth'
import { getServerSession } from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import CredentialsProvider from 'next-auth/providers/credentials'
import { usersService } from '@/lib/services/users.service'

const DEMO_VIEWER_USER = {
  id: 'demo-viewer',
  name: 'Demo Viewer',
  email: 'demo-viewer@ofoq-academy.example',
  image: '',
  role: 'viewer',
  isDemo: true,
}

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    ...(process.env.DEMO_MODE === 'true'
      ? [
          CredentialsProvider({
            id: 'demo',
            name: 'Demo Viewer',
            credentials: {},
            async authorize() {
              if (process.env.DEMO_MODE !== 'true') return null
              return DEMO_VIEWER_USER
            },
          }),
        ]
      : []),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === 'demo' && user?.isDemo) {
        return process.env.DEMO_MODE === 'true'
      }

      try {
        // Use the service layer directly — NOT server actions.
        // Server actions call getServerSession() internally, which
        // would trigger these callbacks again → infinite recursion.
        const existingUser = await usersService.getUserByEmail(user.email!)

        if (existingUser) {
          const nextAvatar = user.image?.trim() || null
          const current = existingUser.avatarUrl?.trim() || null
          if (nextAvatar && !current) {
            await usersService.updateUserAvatar(existingUser.id, nextAvatar)
          }
          return true
        }

        // If user doesn't exist, check if they are the first one
        const allUsers = await usersService.getAllUsers()
        const isFirst = !allUsers || allUsers.length === 0

        if (isFirst) {
          await usersService.createUser({
            email: user.email!,
            name: user.name!,
            avatarUrl: user.image?.trim() || undefined,
            role: 'admin',
          })
          return true
        }

        return '/unauthorized'
      } catch (error) {
        console.error('SignIn Error:', error)
        return '/unauthorized'
      }
    },

    async jwt({ token, user }) {
      if (user?.isDemo || token.isDemo) {
        token.sub = DEMO_VIEWER_USER.id
        token.name = DEMO_VIEWER_USER.name
        token.email = DEMO_VIEWER_USER.email
        token.role = 'viewer'
        token.isDemo = true
        return token
      }

      // Use the service layer directly to avoid infinite recursion
      const dbUser = await usersService.getUserByEmail(token.email!)
      if (dbUser) {
        token.sub = dbUser.id
        token.role = dbUser.role
        token.isDemo = false
      }
      return token
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub!
        session.user.role = token.role as string
        session.user.isDemo = Boolean(token.isDemo)
      }
      return session
    },
  },
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60,
    updateAge: 24 * 60 * 60,
  },
  pages: {
    signIn: '/auth/signin',
    error: '/unauthorized',
  },
}


export async function requireAuth(): Promise<Session> {
  const session = await getServerSession(authOptions)
  if (!session) {
    throw new Error('Unauthorized')
  }
  return session
}

/**
 * Asserts that the current request belongs to an admin.
 * Throws an `Error` with message "Forbidden" when the user is not an admin.
 */
export async function requireAdmin(): Promise<Session> {
  const session = await requireAuth()
  if (session.user.role !== 'admin') {
    throw new Error('Forbidden')
  }
  return session
}
export async function requireEditor(): Promise<Session> {
  const session = await requireAuth()
  if (session.user.role !== 'admin' && session.user.role !== 'editor') {
    throw new Error('Forbidden')
  }
  return session
}
