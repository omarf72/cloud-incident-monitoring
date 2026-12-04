import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export function LoginPage() {
    const { login } = useAuth()
    const navigate = useNavigate()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setError('')
        setIsSubmitting(true)

        try {
            await login(email, password)
            navigate('/', { replace: true })
        } catch (error) {
            setError(
                error instanceof Error ? error.message : 'Unable to log in.',
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <AuthPageLayout
            title="Welcome back"
            description="Sign in to monitor your applications and services."
        >
            <form onSubmit={handleSubmit} className="auth-form">
                <label htmlFor="email">Email address</label>
                <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                />

                <label htmlFor="password">Password</label>
                <input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                />

                {error && <p className="auth-error">{error}</p>}

                <button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Signing in...' : 'Sign in'}
                </button>
            </form>

            <p className="auth-switch">
                Don't have an account? <Link to="/register">Create one</Link>
            </p>
        </AuthPageLayout>
    )
}

export function RegisterPage() {
    const { register } = useAuth()
    const navigate = useNavigate()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [error, setError] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setError('')

        if (password !== confirmPassword) {
            setError('Passwords do not match.')
            return
        }

        setIsSubmitting(true)

        try {
            await register(email, password)
            navigate('/', { replace: true })
        } catch (error) {
            setError(
                error instanceof Error ? error.message : 'Unable to register.',
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <AuthPageLayout
            title="Create your account"
            description="Get started monitoring your applications."
        >
            <form onSubmit={handleSubmit} className="auth-form">
                <label htmlFor="email">Email address</label>
                <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                />

                <label htmlFor="password">Password</label>
                <input
                    id="password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Create a password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                />

                <label htmlFor="confirm-password">Confirm password</label>
                <input
                    id="confirm-password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Enter your password again"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    required
                />

                {error && <p className="auth-error">{error}</p>}

                <button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Creating account...' : 'Create account'}
                </button>
            </form>

            <p className="auth-switch">
                Already have an account? <Link to="/login">Sign in</Link>
            </p>
        </AuthPageLayout>
    )
}

function AuthPageLayout({
    title,
    description,
    children,
}: {
    title: string
    description: string
    children: ReactNode
}) {
    return (
        <main className="auth-page">
            <section className="auth-card">
                <div className="auth-brand">
                    <div className="brand-icon">M</div>
                    <span>Monitor</span>
                </div>

                <h1>{title}</h1>
                <p className="auth-description">{description}</p>

                {children}
            </section>
        </main>
    )
}
