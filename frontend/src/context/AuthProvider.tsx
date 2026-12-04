import { useState, type ReactNode } from 'react'
import * as authApi from '../services/api'
import type { AuthResponse } from '../services/api'
import {
    AuthContext,
    STORAGE_KEY,
    type AuthSession,
} from './AuthContext'

function loadSession(): AuthSession | null {
    const storedSession = sessionStorage.getItem(STORAGE_KEY)

    if (!storedSession) {
        return null
    }

    try {
        const session = JSON.parse(storedSession) as AuthSession

        if (!session.token || !session.user?.id || !session.user?.email) {
            sessionStorage.removeItem(STORAGE_KEY)
            return null
        }

        return session
    } catch {
        sessionStorage.removeItem(STORAGE_KEY)
        return null
    }
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [session, setSession] = useState<AuthSession | null>(loadSession)

    function saveSession(response: AuthResponse) {
        const newSession: AuthSession = {
            user: {
                id: response.id,
                email: response.email,
                createdAt: response.createdAt,
            },
            token: response.token,
        }

        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(newSession))
        setSession(newSession)
    }

    async function login(email: string, password: string) {
        const response = await authApi.login({ email, password })
        saveSession(response)
    }

    async function register(email: string, password: string) {
        const response = await authApi.register({ email, password })
        saveSession(response)
    }

    function logout() {
        sessionStorage.removeItem(STORAGE_KEY)
        setSession(null)
    }

    const value = {
        user: session?.user ?? null,
        token: session?.token ?? null,
        isAuthenticated: Boolean(session?.token),
        login,
        register,
        logout,
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}