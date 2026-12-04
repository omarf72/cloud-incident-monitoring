export interface AuthResponse {
    id: number
    email: string
    createdAt: string
    token: string
}

export interface ServiceSummary {
    id: number
    name: string
    type: string
}

export interface ApplicationResponse {
    id: number
    name: string
    services: ServiceSummary[]
    experimentsRan: number
}

export interface MonitoredServiceResponse {
    id: number
    name: string
    type: string
    createdAt: string
}

export interface ServiceRequest {
    name: string
    type: string
}

export interface MetricResponse {
    id: number
    applicationId: number
    serviceId: number
    type: string
    value: number
    recordedAt: string
}

export interface MetricRequest {
    type: string
    value: number
}


interface AuthCredentials {
    email: string
    password: string
}

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8081'

async function request<T>(
    path: string,
    options: RequestInit = {},
    token?: string,
): Promise<T> {
    const headers = new Headers(options.headers)

    headers.set('Content-Type', 'application/json')

    if (token) {
        headers.set('Authorization', `Bearer ${token}`)
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers,
    })

    const data: unknown = await response.json().catch(() => null)

    if (!response.ok) {
        const errorData = data as {
            message?: string
            error?: string
        } | null

        throw new Error(
            errorData?.message ??
            errorData?.error ??
            `Request failed with status ${response.status}`,
        )
    }

    return data as T
}

export function login(credentials: AuthCredentials) {
    return request<AuthResponse>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
    })
}

export function register(credentials: AuthCredentials) {
    return request<AuthResponse>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(credentials),
    })
}

export function apiRequest<T>(
    path: string,
    options: RequestInit = {},
    token?: string,
) {
    return request<T>(path, options, token)
}

export function getApplications(token: string) {
    return request<ApplicationResponse[]>(
        '/api/applications',
        {},
        token,
    )
}

export function createApplication(name: string, token: string) {
    return request<ApplicationResponse>(
        '/api/applications',
        {
            method: 'POST',
            body: JSON.stringify({ name }),
        },
        token,
    )
}

export function getServices(
    applicationId: number,
    token: string,
) {
    return request<MonitoredServiceResponse[]>(
        `/api/applications/${applicationId}/services`,
        {},
        token,
    )
}

export function createService(
    applicationId: number,
    service: ServiceRequest,
    token: string,
) {
    return request<MonitoredServiceResponse>(
        `/api/applications/${applicationId}/services`,
        {
            method: 'POST',
            body: JSON.stringify(service),
        },
        token,
    )
}

export function updateService(
    applicationId: number,
    serviceId: number,
    service: ServiceRequest,
    token: string,
) {
    return request<MonitoredServiceResponse>(
        `/api/applications/${applicationId}/services/${serviceId}`,
        {
            method: 'PUT',
            body: JSON.stringify(service),
        },
        token,
    )
}

export function deleteService(
    applicationId: number,
    serviceId: number,
    token: string,
) {
    return request<void>(
        `/api/applications/${applicationId}/services/${serviceId}`,
        {
            method: 'DELETE',
        },
        token,
    )
}

export function createMetric(
    applicationId: number,
    serviceId: number,
    metric: MetricRequest,
    token: string,
) {
    return request<MetricResponse>(
        `/api/applications/${applicationId}/services/${serviceId}/metrics`,
        {
            method: 'POST',
            body: JSON.stringify(metric),
        },
        token,
    )
}

export function getMetrics(
    applicationId: number,
    serviceId: number,
    start: string,
    end: string,
    token: string,
) {
    const params = new URLSearchParams({ start, end })

    return request<MetricResponse[]>(
        `/api/applications/${applicationId}/services/${serviceId}/metrics?${params.toString()}`,
        {},
        token,
    )
}