import { createContext } from 'react'
import type { AuthResponse } from '../services/api'

export interface AuthContextValue {
    user: Pick<AuthResponse, 'id' | 'email' | 'createdAt'> | null
    token: string | null
    isAuthenticated: boolean
    login: (email: string, password: string) => Promise<void>
    register: (email: string, password: string) => Promise<void>
    logout: () => void
}

export interface AuthSession {
    user: Pick<AuthResponse, 'id' | 'email' | 'createdAt'>
    token: string
}

export const STORAGE_KEY = 'incident-monitoring-auth'

export const AuthContext = createContext<AuthContextValue | null>(null)