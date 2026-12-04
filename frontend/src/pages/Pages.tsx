import { useEffect, useState, type FormEvent } from 'react'

import { useAuth } from '../context/useAuth'

import {
    createApplication,
    getApplications,
    createService,
    getServices,
    updateService,
    deleteService,
    createMetric,
    getMetrics,
    type ApplicationResponse,
    type MonitoredServiceResponse,
    type MetricResponse,

} from '../services/api'

const metrics = [
    { label: 'Applications', value: '—', detail: 'Registered applications' },
    { label: 'Services', value: '—', detail: 'Monitored services' },
    { label: 'Active incidents', value: '—', detail: 'Unresolved incidents' },
    { label: 'Service health', value: '—', detail: 'Overall platform health' },
]

export function DashboardPage() {
    return (
        <div className="page">
            <div className="page-intro">
                <div>
                    <h2>System overview</h2>
                    <p>Monitor the health and performance of your applications.</p>
                </div>
                <span className="coming-soon-badge">MVP preview</span>
            </div>

            <section className="stats-grid">
                {metrics.map((metric) => (
                    <article className="stat-card" key={metric.label}>
                        <p>{metric.label}</p>
                        <strong>{metric.value}</strong>
                        <span>{metric.detail}</span>
                    </article>
                ))}
            </section>

            <section className="dashboard-grid">
                <article className="content-card">
                    <div className="card-heading">
                        <div>
                            <h3>Application performance</h3>
                            <p>Performance metrics will appear here.</p>
                        </div>
                        <span className="muted-label">No data yet</span>
                    </div>

                    <div className="empty-state">
                        <div className="empty-state-icon">⌁</div>
                        <h3>Waiting for telemetry</h3>
                        <p>
                            Connect an application and begin sending metrics to see
                            performance data here.
                        </p>
                    </div>
                </article>

                <article className="content-card">
                    <div className="card-heading">
                        <div>
                            <h3>Recent incidents</h3>
                            <p>Latest detected issues.</p>
                        </div>
                    </div>

                    <div className="empty-state">
                        <div className="empty-state-icon">✓</div>
                        <h3>No incidents displayed</h3>
                        <p>Incident information will appear here once connected.</p>
                    </div>
                </article>
            </section>
        </div>
    )
}

function PlaceholderPage({
    description,
}: {
    description: string
}) {
    return (
        <div className="page">
            <div className="page-intro">
                <div>
                    <h2>Workspace</h2>
                    <p>{description}</p>
                </div>
            </div>

            <section className="content-card placeholder-card">
                <div className="empty-state">
                    <div className="empty-state-icon">◈</div>
                    <h3>Coming soon</h3>
                    <p>This section will be implemented in an upcoming MVP step.</p>
                </div>
            </section>
        </div>
    )
}

export function ApplicationsPage() {
    const { token } = useAuth()

    const [applications, setApplications] = useState<ApplicationResponse[]>([])
    const [applicationName, setApplicationName] = useState('')
    const [isLoading, setIsLoading] = useState(true)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)

    async function loadApplications() {
        if (!token) {
            setError('Your session is unavailable. Please sign in again.')
            setIsLoading(false)
            return
        }

        setIsLoading(true)
        setError(null)

        try {
            const data = await getApplications(token)
            setApplications(data)
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to load applications.',
            )
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        let isCurrent = true

        async function fetchApplications() {
            if (!token) {
                setError('Your session is unavailable. Please sign in again.')
                setIsLoading(false)
                return
            }

            try {
                const data = await getApplications(token)

                if (isCurrent) {
                    setApplications(data)
                    setError(null)
                }
            } catch (err) {
                if (isCurrent) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : 'Unable to load applications.',
                    )
                }
            } finally {
                if (isCurrent) {
                    setIsLoading(false)
                }
            }
        }

        void fetchApplications()

        return () => {
            isCurrent = false
        }
    }, [token])

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()

        const name = applicationName.trim()

        if (!name || !token) {
            return
        }

        setIsSubmitting(true)
        setError(null)
        setSuccess(null)

        try {
            const createdApplication = await createApplication(name, token)

            // Immediately display the application returned by the backend.
            setApplications((current) => [...current, createdApplication])
            setApplicationName('')
            setSuccess(`"${name}" was registered successfully.`)

            // Refresh from the backend to confirm the saved list.
            await loadApplications()
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to register application.',
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    const totalServices = applications.reduce(
        (total, application) => total + (application.services?.length ?? 0),
        0,
    )

    const totalExperiments = applications.reduce(
        (total, application) => total + (application.experimentsRan ?? 0),
        0,
    )

    return (
        <div className="page">
            <div className="page-intro">
                <div>
                    <h2>Applications</h2>
                    <p>Register and manage the applications you monitor.</p>
                </div>

                <button
                    type="button"
                    className="secondary-button"
                    onClick={() => void loadApplications()}
                    disabled={isLoading}
                >
                    Refresh
                </button>
            </div>

            <section className="stats-grid">
                <article className="stat-card">
                    <p>Total applications</p>
                    <strong>{applications.length}</strong>
                    <span>Registered applications</span>
                </article>

                <article className="stat-card">
                    <p>Monitored services</p>
                    <strong>{totalServices}</strong>
                    <span>Across your applications</span>
                </article>

                <article className="stat-card">
                    <p>Experiments run</p>
                    <strong>{totalExperiments}</strong>
                    <span>Total recorded experiments</span>
                </article>
            </section>

            <section className="content-card application-form-card">
                <div className="card-heading">
                    <div>
                        <h3>Register an application</h3>
                        <p>Add an application to your monitoring workspace.</p>
                    </div>
                </div>

                <form className="application-form" onSubmit={handleSubmit}>
                    <div className="application-input-group">
                        <label htmlFor="application-name">
                            Application name
                        </label>

                        <input
                            id="application-name"
                            type="text"
                            value={applicationName}
                            onChange={(event) =>
                                setApplicationName(event.target.value)
                            }
                            placeholder="e.g. Payment API"
                            maxLength={100}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="primary-button"
                        disabled={isSubmitting || !applicationName.trim()}
                    >
                        {isSubmitting ? 'Registering...' : 'Add application'}
                    </button>
                </form>

                {error && (
                    <p className="form-feedback error-feedback" role="alert">
                        {error}
                    </p>
                )}

                {success && (
                    <p className="form-feedback success-feedback" role="status">
                        {success}
                    </p>
                )}
            </section>

            <section className="content-card applications-list-card">
                <div className="card-heading">
                    <div>
                        <h3>Your applications</h3>
                        <p>Applications registered to your account.</p>
                    </div>
                </div>

                {isLoading ? (
                    <div className="empty-state">
                        <h3>Loading applications...</h3>
                    </div>
                ) : applications.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">◈</div>
                        <h3>No applications yet</h3>
                        <p>
                            Register your first application above to start
                            monitoring its services.
                        </p>
                    </div>
                ) : (
                    <div className="applications-list">
                        {applications.map((application) => (
                            <article
                                className="application-row"
                                key={application.id}
                            >
                                <div className="application-main">
                                    <div className="application-icon">A</div>

                                    <div>
                                        <h4>{application.name}</h4>
                                        <p>Application ID: {application.id}</p>
                                    </div>
                                </div>

                                <div className="application-details">
                                    <span>
                                        {application.services?.length ?? 0} services
                                    </span>

                                    <span>
                                        {application.experimentsRan ?? 0} experiments
                                    </span>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </div>
    )
}

export function ServicesPage() {
    const { token } = useAuth()

    const [applications, setApplications] = useState<ApplicationResponse[]>([])
    const [selectedApplicationId, setSelectedApplicationId] = useState('')
    const [services, setServices] = useState<MonitoredServiceResponse[]>([])

    const [serviceName, setServiceName] = useState('')
    const [serviceType, setServiceType] = useState('')

    const [editingService, setEditingService] =
        useState<MonitoredServiceResponse | null>(null)

    const [isLoadingApplications, setIsLoadingApplications] = useState(true)
    const [isLoadingServices, setIsLoadingServices] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)

    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)

    // Load the applications available to this user.
    useEffect(() => {
        let isCurrent = true

        async function fetchApplications() {
            if (!token) {
                setError('Your session is unavailable. Please sign in again.')
                setIsLoadingApplications(false)
                return
            }

            try {
                const data = await getApplications(token)

                if (isCurrent) {
                    setApplications(data)

                    if (data.length > 0) {
                        setSelectedApplicationId(String(data[0].id))
                    }
                }
            } catch (err) {
                if (isCurrent) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : 'Unable to load applications.',
                    )
                }
            } finally {
                if (isCurrent) {
                    setIsLoadingApplications(false)
                }
            }
        }

        void fetchApplications()

        return () => {
            isCurrent = false
        }
    }, [token])

    // Load services whenever the selected application changes.
    useEffect(() => {
        let isCurrent = true

        async function fetchServices() {
            if (!token || !selectedApplicationId) {
                setServices([])
                return
            }

            setIsLoadingServices(true)
            setError(null)

            try {
                const data = await getServices(
                    Number(selectedApplicationId),
                    token,
                )

                if (isCurrent) {
                    setServices(data)
                }
            } catch (err) {
                if (isCurrent) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : 'Unable to load services.',
                    )
                }
            } finally {
                if (isCurrent) {
                    setIsLoadingServices(false)
                }
            }
        }

        void fetchServices()

        return () => {
            isCurrent = false
        }
    }, [selectedApplicationId, token])

    function resetForm() {
        setServiceName('')
        setServiceType('')
        setEditingService(null)
    }

    async function refreshServices() {
        if (!token || !selectedApplicationId) {
            return
        }

        setIsLoadingServices(true)
        setError(null)

        try {
            const data = await getServices(
                Number(selectedApplicationId),
                token,
            )
            setServices(data)
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to refresh services.',
            )
        } finally {
            setIsLoadingServices(false)
        }
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()

        if (!token || !selectedApplicationId) {
            return
        }

        const service = {
            name: serviceName.trim(),
            type: serviceType.trim(),
        }

        if (!service.name || !service.type) {
            return
        }

        setIsSubmitting(true)
        setError(null)
        setSuccess(null)

        try {
            if (editingService) {
                await updateService(
                    Number(selectedApplicationId),
                    editingService.id,
                    service,
                    token,
                )

                setSuccess(`"${service.name}" was updated successfully.`)
            } else {
                await createService(
                    Number(selectedApplicationId),
                    service,
                    token,
                )

                setSuccess(`"${service.name}" was created successfully.`)
            }

            resetForm()
            await refreshServices()
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to save service.',
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    function handleEdit(service: MonitoredServiceResponse) {
        setEditingService(service)
        setServiceName(service.name)
        setServiceType(service.type)
        setError(null)
        setSuccess(null)
    }

    async function handleDelete(service: MonitoredServiceResponse) {
        if (!token || !selectedApplicationId) {
            return
        }

        const confirmed = window.confirm(
            `Are you sure you want to delete "${service.name}"?`,
        )

        if (!confirmed) {
            return
        }

        setError(null)
        setSuccess(null)

        try {
            await deleteService(
                Number(selectedApplicationId),
                service.id,
                token,
            )

            setServices((current) =>
                current.filter((item) => item.id !== service.id),
            )

            if (editingService?.id === service.id) {
                resetForm()
            }

            setSuccess(`"${service.name}" was deleted successfully.`)
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to delete service.',
            )
        }
    }

    const selectedApplication = applications.find(
        (application) => application.id === Number(selectedApplicationId),
    )

    return (
        <div className="page">
            <div className="page-intro">
                <div>
                    <h2>Services</h2>
                    <p>Register and manage the services within your applications.</p>
                </div>

                <button
                    type="button"
                    className="secondary-button"
                    onClick={() => void refreshServices()}
                    disabled={isLoadingServices || !selectedApplicationId}
                >
                    Refresh
                </button>
            </div>

            <section className="content-card services-toolbar">
                <div className="application-input-group">
                    <label htmlFor="service-application">
                        Select application
                    </label>

                    <select
                        id="service-application"
                        value={selectedApplicationId}
                        onChange={(event) => {
                            setSelectedApplicationId(event.target.value)
                            resetForm()
                            setError(null)
                            setSuccess(null)
                        }}
                        disabled={isLoadingApplications || applications.length === 0}
                    >
                        {applications.length === 0 && (
                            <option value="">No applications available</option>
                        )}

                        {applications.map((application) => (
                            <option
                                key={application.id}
                                value={application.id}
                            >
                                {application.name}
                            </option>
                        ))}
                    </select>
                </div>

                {selectedApplication && (
                    <p className="selected-application-info">
                        Managing services for <strong>{selectedApplication.name}</strong>
                    </p>
                )}
            </section>

            {error && (
                <p className="form-feedback error-feedback" role="alert">
                    {error}
                </p>
            )}

            {success && (
                <p className="form-feedback success-feedback" role="status">
                    {success}
                </p>
            )}

            {applications.length === 0 && !isLoadingApplications ? (
                <section className="content-card">
                    <div className="empty-state">
                        <div className="empty-state-icon">◈</div>
                        <h3>No applications available</h3>
                        <p>
                            Create an application before registering its services.
                        </p>
                    </div>
                </section>
            ) : (
                <>
                    <section className="content-card service-form-card">
                        <div className="card-heading">
                            <div>
                                <h3>
                                    {editingService ? 'Edit service' : 'Register a service'}
                                </h3>
                                <p>
                                    {editingService
                                        ? 'Update the selected service.'
                                        : 'Add a monitored service to this application.'}
                                </p>
                            </div>
                        </div>

                        <form className="service-form" onSubmit={handleSubmit}>
                            <div className="application-input-group">
                                <label htmlFor="service-name">Service name</label>
                                <input
                                    id="service-name"
                                    value={serviceName}
                                    onChange={(event) =>
                                        setServiceName(event.target.value)
                                    }
                                    placeholder="e.g. Payment Processor"
                                    maxLength={100}
                                    required
                                />
                            </div>

                            <div className="application-input-group">
                                <label htmlFor="service-type">Service type</label>
                                <input
                                    id="service-type"
                                    value={serviceType}
                                    onChange={(event) =>
                                        setServiceType(event.target.value)
                                    }
                                    placeholder="e.g. REST API"
                                    maxLength={50}
                                    required
                                />
                            </div>

                            <div className="service-form-actions">
                                <button
                                    type="submit"
                                    className="primary-button"
                                    disabled={
                                        isSubmitting ||
                                        !serviceName.trim() ||
                                        !serviceType.trim()
                                    }
                                >
                                    {isSubmitting
                                        ? 'Saving...'
                                        : editingService
                                            ? 'Save changes'
                                            : 'Add service'}
                                </button>

                                {editingService && (
                                    <button
                                        type="button"
                                        className="secondary-button"
                                        onClick={resetForm}
                                        disabled={isSubmitting}
                                    >
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </form>
                    </section>

                    <section className="content-card services-list-card">
                        <div className="card-heading">
                            <div>
                                <h3>Registered services</h3>
                                <p>
                                    {services.length} service
                                    {services.length === 1 ? '' : 's'} in this application.
                                </p>
                            </div>
                        </div>

                        {isLoadingApplications || isLoadingServices ? (
                            <div className="empty-state">
                                <h3>Loading services...</h3>
                            </div>
                        ) : services.length === 0 ? (
                            <div className="empty-state">
                                <div className="empty-state-icon">◈</div>
                                <h3>No services registered</h3>
                                <p>
                                    Add your first service using the form above.
                                </p>
                            </div>
                        ) : (
                            <div className="services-list">
                                {services.map((service) => (
                                    <article className="service-row" key={service.id}>
                                        <div className="service-main">
                                            <div className="application-icon">S</div>

                                            <div>
                                                <h4>{service.name}</h4>
                                                <p>
                                                    {service.type} · ID: {service.id}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="service-actions">
                                            <button
                                                type="button"
                                                className="secondary-button"
                                                onClick={() => handleEdit(service)}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                className="danger-button"
                                                onClick={() => void handleDelete(service)}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                </>
            )}
        </div>
    )
}

export function MetricsPage() {
    const { token } = useAuth()

    const [applications, setApplications] = useState<ApplicationResponse[]>([])
    const [services, setServices] = useState<MonitoredServiceResponse[]>([])
    const [metrics, setMetrics] = useState<MetricResponse[]>([])

    const [selectedApplicationId, setSelectedApplicationId] = useState('')
    const [selectedServiceId, setSelectedServiceId] = useState('')

    const [metricType, setMetricType] = useState('CPU_USAGE_PERCENT')
    const [metricValue, setMetricValue] = useState('')

    const [isLoadingApplications, setIsLoadingApplications] = useState(true)
    const [isLoadingServices, setIsLoadingServices] = useState(false)
    const [isLoadingMetrics, setIsLoadingMetrics] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)

    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)

    const metricTypes = [
        'CPU_USAGE_PERCENT',
        'MEMORY_USAGE_PERCENT',
        'DISK_USAGE_PERCENT',
        'ERROR_RATE_PERCENT',
        'SUCCESS_RATE_PERCENT',
        'DB_CONNECTIONS_ACTIVE',
        'REQUEST_COUNT',
        'ERROR_COUNT',
        'TIMEOUT_COUNT',
        'QUEUE_DEPTH',
        'THREAD_COUNT',
        'RESPONSE_TIME_MS',
    ]

    // Format a JavaScript Date as a local ISO date-time without timezone.
    function toLocalDateTime(date: Date) {
        const pad = (value: number) => String(value).padStart(2, '0')

        return (
            `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
            `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
        )
    }

    // Load applications for the first dropdown.
    useEffect(() => {
        let isCurrent = true

        async function fetchApplications() {
            if (!token) {
                setError('Your session is unavailable. Please sign in again.')
                setIsLoadingApplications(false)
                return
            }

            try {
                const data = await getApplications(token)

                if (isCurrent) {
                    setApplications(data)

                    if (data.length > 0) {
                        setSelectedApplicationId(String(data[0].id))
                    }
                }
            } catch (err) {
                if (isCurrent) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : 'Unable to load applications.',
                    )
                }
            } finally {
                if (isCurrent) {
                    setIsLoadingApplications(false)
                }
            }
        }

        void fetchApplications()

        return () => {
            isCurrent = false
        }
    }, [token])

    // Load services when the selected application changes.
    useEffect(() => {
        let isCurrent = true

        async function fetchServices() {
            if (!token || !selectedApplicationId) {
                setServices([])
                setSelectedServiceId('')
                return
            }

            setIsLoadingServices(true)
            setError(null)
            setServices([])
            setSelectedServiceId('')

            try {
                const data = await getServices(
                    Number(selectedApplicationId),
                    token,
                )

                if (isCurrent) {
                    setServices(data)

                    if (data.length > 0) {
                        setSelectedServiceId(String(data[0].id))
                    }
                }
            } catch (err) {
                if (isCurrent) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : 'Unable to load services.',
                    )
                }
            } finally {
                if (isCurrent) {
                    setIsLoadingServices(false)
                }
            }
        }

        void fetchServices()

        return () => {
            isCurrent = false
        }
    }, [selectedApplicationId, token])

    // Load the selected service's metrics from the last 24 hours.
    useEffect(() => {
        let isCurrent = true

        async function fetchMetrics() {
            if (!token || !selectedApplicationId || !selectedServiceId) {
                setMetrics([])
                return
            }

            setIsLoadingMetrics(true)
            setError(null)

            const endDate = new Date()
            const startDate = new Date(
                endDate.getTime() - 24 * 60 * 60 * 1000,
            )

            try {
                const data = await getMetrics(
                    Number(selectedApplicationId),
                    Number(selectedServiceId),
                    toLocalDateTime(startDate),
                    toLocalDateTime(endDate),
                    token,
                )

                if (isCurrent) {
                    setMetrics(data)
                }
            } catch (err) {
                if (isCurrent) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : 'Unable to load metric history.',
                    )
                }
            } finally {
                if (isCurrent) {
                    setIsLoadingMetrics(false)
                }
            }
        }

        void fetchMetrics()

        return () => {
            isCurrent = false
        }
    }, [selectedApplicationId, selectedServiceId, token])

    async function refreshMetrics() {
        if (!token || !selectedApplicationId || !selectedServiceId) {
            return
        }

        setIsLoadingMetrics(true)
        setError(null)

        const endDate = new Date()
        const startDate = new Date(
            endDate.getTime() - 24 * 60 * 60 * 1000,
        )

        try {
            const data = await getMetrics(
                Number(selectedApplicationId),
                Number(selectedServiceId),
                toLocalDateTime(startDate),
                toLocalDateTime(endDate),
                token,
            )

            setMetrics(data)
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to refresh metrics.',
            )
        } finally {
            setIsLoadingMetrics(false)
        }
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()

        if (!token || !selectedApplicationId || !selectedServiceId) {
            return
        }

        const value = Number(metricValue)

        if (!metricValue.trim() || !Number.isFinite(value) || value < 0) {
            setError('Enter a valid, nonnegative metric value.')
            return
        }

        setIsSubmitting(true)
        setError(null)
        setSuccess(null)

        try {
            await createMetric(
                Number(selectedApplicationId),
                Number(selectedServiceId),
                {
                    type: metricType,
                    value,
                },
                token,
            )

            setMetricValue('')
            setSuccess('Metric recorded successfully.')

            await refreshMetrics()
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to record metric.',
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    const distinctMetricTypes = new Set(
        metrics.map((metric) => metric.type),
    ).size

    const latestMetric = metrics.length > 0
        ? metrics[metrics.length - 1]
        : null

    const selectedApplication = applications.find(
        (application) => application.id === Number(selectedApplicationId),
    )

    const selectedService = services.find(
        (service) => service.id === Number(selectedServiceId),
    )

    return (
        <div className="page">
            <div className="page-intro">
                <div>
                    <h2>Metrics</h2>
                    <p>Record and inspect application performance measurements.</p>
                </div>

                <button
                    type="button"
                    className="secondary-button"
                    onClick={() => void refreshMetrics()}
                    disabled={isLoadingMetrics || !selectedServiceId}
                >
                    Refresh
                </button>
            </div>

            <section className="content-card metrics-toolbar">
                <div className="application-input-group">
                    <label htmlFor="metrics-application">
                        Application
                    </label>

                    <select
                        id="metrics-application"
                        value={selectedApplicationId}
                        onChange={(event) => {
                            setSelectedApplicationId(event.target.value)
                            setSuccess(null)
                        }}
                        disabled={isLoadingApplications || applications.length === 0}
                    >
                        {applications.length === 0 && (
                            <option value="">No applications available</option>
                        )}

                        {applications.map((application) => (
                            <option
                                key={application.id}
                                value={application.id}
                            >
                                {application.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="application-input-group">
                    <label htmlFor="metrics-service">
                        Service
                    </label>

                    <select
                        id="metrics-service"
                        value={selectedServiceId}
                        onChange={(event) => {
                            setSelectedServiceId(event.target.value)
                            setSuccess(null)
                        }}
                        disabled={isLoadingServices || services.length === 0}
                    >
                        {services.length === 0 && (
                            <option value="">No services available</option>
                        )}

                        {services.map((service) => (
                            <option key={service.id} value={service.id}>
                                {service.name}
                            </option>
                        ))}
                    </select>
                </div>
            </section>

            {error && (
                <p className="form-feedback error-feedback" role="alert">
                    {error}
                </p>
            )}

            {success && (
                <p className="form-feedback success-feedback" role="status">
                    {success}
                </p>
            )}

            {applications.length === 0 && !isLoadingApplications ? (
                <section className="content-card">
                    <div className="empty-state">
                        <h3>No applications available</h3>
                        <p>Create an application and service before recording metrics.</p>
                    </div>
                </section>
            ) : services.length === 0 && !isLoadingServices ? (
                <section className="content-card">
                    <div className="empty-state">
                        <h3>No services available</h3>
                        <p>Register a service for this application before recording metrics.</p>
                    </div>
                </section>
            ) : (
                <>
                    <section className="stats-grid">
                        <article className="stat-card">
                            <p>Recorded measurements</p>
                            <strong>{metrics.length}</strong>
                            <span>Within the last 24 hours</span>
                        </article>

                        <article className="stat-card">
                            <p>Latest value</p>
                            <strong>
                                {latestMetric ? latestMetric.value : '—'}
                            </strong>
                            <span>
                                {latestMetric?.type ?? 'No measurements yet'}
                            </span>
                        </article>

                        <article className="stat-card">
                            <p>Metric types</p>
                            <strong>{distinctMetricTypes}</strong>
                            <span>Different measurement types recorded</span>
                        </article>
                    </section>

                    <section className="content-card metric-form-card">
                        <div className="card-heading">
                            <div>
                                <h3>Record a metric</h3>
                                <p>
                                    Submit a measurement for {selectedService?.name ?? 'the selected service'}.
                                </p>
                            </div>
                        </div>

                        <form className="metric-form" onSubmit={handleSubmit}>
                            <div className="application-input-group">
                                <label htmlFor="metric-type">Metric type</label>

                                <select
                                    id="metric-type"
                                    value={metricType}
                                    onChange={(event) =>
                                        setMetricType(event.target.value)
                                    }
                                >
                                    {metricTypes.map((type) => (
                                        <option key={type} value={type}>
                                            {type}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="application-input-group">
                                <label htmlFor="metric-value">Metric value</label>

                                <input
                                    id="metric-value"
                                    type="number"
                                    min="0"
                                    step="any"
                                    value={metricValue}
                                    onChange={(event) =>
                                        setMetricValue(event.target.value)
                                    }
                                    placeholder="e.g. 75.5"
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="primary-button"
                                disabled={
                                    isSubmitting ||
                                    !selectedServiceId ||
                                    !metricValue.trim()
                                }
                            >
                                {isSubmitting ? 'Recording...' : 'Record metric'}
                            </button>
                        </form>
                    </section>

                    <section className="content-card metrics-history-card">
                        <div className="card-heading">
                            <div>
                                <h3>Metric history</h3>
                                <p>
                                    {selectedApplication?.name} / {selectedService?.name}
                                    {' · '}Last 24 hours
                                </p>
                            </div>
                        </div>

                        {isLoadingMetrics ? (
                            <div className="empty-state">
                                <h3>Loading metric history...</h3>
                            </div>
                        ) : metrics.length === 0 ? (
                            <div className="empty-state">
                                <div className="empty-state-icon">⌁</div>
                                <h3>No metrics recorded</h3>
                                <p>
                                    Record a measurement above to start building metric history.
                                </p>
                            </div>
                        ) : (
                            <div className="metrics-table-wrapper">
                                <table className="metrics-table">
                                    <thead>
                                        <tr>
                                            <th>Metric type</th>
                                            <th>Value</th>
                                            <th>Recorded at</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {metrics.map((metric) => (
                                            <tr key={metric.id}>
                                                <td>{metric.type}</td>
                                                <td>{metric.value}</td>
                                                <td>
                                                    {new Date(
                                                        metric.recordedAt,
                                                    ).toLocaleString()}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </>
            )}
        </div>
    )
}

export function IncidentsPage() {
    return <PlaceholderPage description="Investigate, acknowledge, and resolve incidents." />
}

export function ThresholdsPage() {
    return <PlaceholderPage description="Configure metric thresholds and alert conditions." />
}