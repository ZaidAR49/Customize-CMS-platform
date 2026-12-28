import 'next-auth'

declare module 'next-auth' {
  interface User {
    role?: string
    isDemo?: boolean
  }

  interface Session {
    user: {
      id: string
      name: string
      email: string
      image: string
      role: string
      isDemo?: boolean
    }
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role?: string
    isDemo?: boolean
  }
}
