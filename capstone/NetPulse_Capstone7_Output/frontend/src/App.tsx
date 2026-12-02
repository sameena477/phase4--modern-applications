import { FormEvent, useEffect, useState } from 'react'

interface Device {
  device_id: string
  name: string
  device_type: string
  ip_address: string
  status: 'online' | 'offline' | string
}

interface AnalyticsResponse {
  devices: { total: number; online: number; offline: number }
  device_distribution: Record<string, { online: number; offline: number }>
  alerts: {
    total: number
    repeated_device_count: number
    repeated_devices: Array<{ device_id: string; device_name: string; alert_count: number }>
    latest_alerts: Array<{ alert_id: string; device_id: string; device_name: string; severity: string; message: string; created_at: string }>
  }
}

interface DeviceForm {
  name: string
  device_type: 'router' | 'switch' | 'server'
  ip_address: string
  status: 'online' | 'offline'
}

const emptyForm: DeviceForm = {
  name: '',
  device_type: 'router',
  ip_address: '',
  status: 'online',
}

function App() {
  const [fullDevices, setFullDevices] = useState<Device[]>([])
  const [devices, setDevices] = useState<Device[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<DeviceForm>(emptyForm)
  const [formError, setFormError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null)
  const [analyticsLoading, setAnalyticsLoading] = useState(true)
  const [analyticsError, setAnalyticsError] = useState<string | null>(null)

  async function loadAnalytics() {
    setAnalyticsLoading(true)
    setAnalyticsError(null)
    try {
      const response = await fetch('/analytics/devices')
      if (!response.ok) throw new Error(`Analytics request failed with status ${response.status}`)
      setAnalytics(await response.json())
    } catch (requestError) {
      setAnalyticsError(requestError instanceof Error ? requestError.message : 'Unable to load analytics')
    } finally {
      setAnalyticsLoading(false)
    }
  }

  async function loadFullInventory() {
    const response = await fetch('/devices')
    if (!response.ok) throw new Error(`Request failed with status ${response.status}`)
    setFullDevices(await response.json())
  }

  useEffect(() => {
    loadAnalytics()
    loadFullInventory().catch((requestError) => {
      setError(requestError instanceof Error ? requestError.message : 'Unable to load devices')
    })
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      try {
        setLoading(true)
        setError(null)
        const params = new URLSearchParams()
        if (search.trim()) params.set('search', search.trim())
        if (statusFilter) params.set('status', statusFilter)
        if (typeFilter) params.set('device_type', typeFilter)
        const response = await fetch(`/devices${params.size ? `?${params}` : ''}`, {
          signal: controller.signal,
        })
        if (!response.ok) throw new Error(`Request failed with status ${response.status}`)
        setDevices(await response.json())
      } catch (requestError) {
        if (requestError instanceof DOMException && requestError.name === 'AbortError') return
        setError(requestError instanceof Error ? requestError.message : 'Unable to load devices')
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }, 250)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [search, statusFilter, typeFilter])

  function clearFilters() {
    setSearch('')
    setStatusFilter('')
    setTypeFilter('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    if (!form.name.trim() || !form.ip_address.trim()) {
      setFormError('Device name and IP address are required.')
      return
    }

    try {
      setSubmitting(true)
      const response = await fetch('/devices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, name: form.name.trim(), ip_address: form.ip_address.trim() }),
      })
      const result = await response.json().catch(() => null)
      if (!response.ok) {
        const message = Array.isArray(result?.detail)
          ? result.detail.map((item: { msg?: string }) => item.msg).join(', ')
          : result?.detail
        throw new Error(message || `Registration failed with status ${response.status}`)
      }

      setSuccessMessage(`${form.name.trim()} registered successfully.`)
      setForm(emptyForm)
      setShowForm(false)
      await Promise.all([loadFullInventory(), refreshFilteredInventory(), loadAnalytics()])
    } catch (requestError) {
      setFormError(requestError instanceof Error ? requestError.message : 'Unable to register device')
    } finally {
      setSubmitting(false)
    }
  }

  async function refreshFilteredInventory() {
    const params = new URLSearchParams()
    if (search.trim()) params.set('search', search.trim())
    if (statusFilter) params.set('status', statusFilter)
    if (typeFilter) params.set('device_type', typeFilter)
    const response = await fetch(`/devices${params.size ? `?${params}` : ''}`)
    if (!response.ok) throw new Error(`Request failed with status ${response.status}`)
    setDevices(await response.json())
  }

  const online = fullDevices.filter((device) => device.status === 'online').length
  const offline = fullDevices.filter((device) => device.status === 'offline').length

  return (
    <main className="dashboard">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true"><span /><span /><span /></div>
          <div><p className="eyebrow">Network operations</p><h1>NetPulse</h1></div>
        </div>
        <div className="topbar-actions">
          <div className="live-status"><span /> API live</div>
          <button className="add-button" type="button" onClick={() => setShowForm(true)}>+ Add Device</button>
        </div>
      </header>

      <section className="content" aria-labelledby="inventory-heading">
        {successMessage && <div className="success-banner" role="status">{successMessage}<button type="button" onClick={() => setSuccessMessage(null)} aria-label="Dismiss">×</button></div>}

        <div className="summary-grid" aria-label="Device summary">
          <article className="summary-card total"><div className="card-icon">01</div><div><p>Total Devices</p><strong>{loading ? '—' : fullDevices.length}</strong></div></article>
          <article className="summary-card online"><div className="card-icon">02</div><div><p>Online Devices</p><strong>{loading ? '—' : online}</strong></div></article>
          <article className="summary-card offline"><div className="card-icon">03</div><div><p>Offline Devices</p><strong>{loading ? '—' : offline}</strong></div></article>
        </div>

        <section className="analytics-grid" aria-label="NetPulse analytics">
          <article className="analytics-panel">
            <div className="panel-heading"><div><p className="eyebrow">SQL distribution</p><h2>Device Analytics</h2></div></div>
            {analyticsLoading && <div className="state-message">Loading analytics...</div>}
            {analyticsError && <div className="state-message error" role="alert">{analyticsError}</div>}
            {!analyticsLoading && !analyticsError && analytics && (
              <div className="distribution-list">
                {(['router', 'switch', 'server'] as const).map((type) => {
                  const onlineCount = analytics.device_distribution[type]?.online ?? 0
                  const offlineCount = analytics.device_distribution[type]?.offline ?? 0
                  const total = onlineCount + offlineCount
                  const onlineWidth = total ? (onlineCount / total) * 100 : 0
                  const offlineWidth = total ? (offlineCount / total) * 100 : 0
                  return (
                    <div className="distribution-row" key={type}>
                      <div className="distribution-label"><strong>{type}</strong><span>{total}</span></div>
                      <div className="stacked-bar" aria-label={`${type}: ${onlineCount} online, ${offlineCount} offline`}>
                        {onlineCount > 0 && <span className="bar-online" style={{ width: `${onlineWidth}%` }} />}
                        {offlineCount > 0 && <span className="bar-offline" style={{ width: `${offlineWidth}%` }} />}
                      </div>
                      <div className="distribution-legend"><span><i className="online-dot" />Online {onlineCount}</span><span><i className="offline-dot" />Offline {offlineCount}</span></div>
                    </div>
                  )
                })}
              </div>
            )}
          </article>

          <article className="analytics-panel">
            <div className="panel-heading"><div><p className="eyebrow">Alert insights</p><h2>Alert Analytics</h2></div></div>
            {analyticsLoading && <div className="state-message">Loading alerts...</div>}
            {analyticsError && <div className="state-message error" role="alert">{analyticsError}</div>}
            {!analyticsLoading && !analyticsError && analytics && (
              <div className="alert-analytics">
                <div className="alert-metrics">
                  <div><span>Total Alerts</span><strong>{analytics.alerts.total}</strong></div>
                  <div><span>Repeated Devices</span><strong>{analytics.alerts.repeated_device_count}</strong></div>
                </div>
                <div className="alert-block">
                  <h3>Repeated Alert Devices</h3>
                  {analytics.alerts.repeated_devices.length === 0 ? <p className="compact-empty">No repeated alerts</p> : (
                    <div className="repeated-list">{analytics.alerts.repeated_devices.map((item) => <div key={item.device_id}><strong>{item.device_name}</strong><span>{item.alert_count} alerts</span></div>)}</div>
                  )}
                </div>
                <div className="alert-block">
                  <h3>Latest Alerts</h3>
                  {analytics.alerts.latest_alerts.length === 0 ? <p className="compact-empty">No alerts recorded</p> : (
                    <div className="latest-list">{analytics.alerts.latest_alerts.slice(0, 4).map((alert) => <div key={alert.alert_id}><span className={`severity ${alert.severity}`}>{alert.severity}</span><div><strong>{alert.device_name}</strong><p>{alert.message}</p></div></div>)}</div>
                  )}
                </div>
              </div>
            )}
          </article>
        </section>

        <section className="inventory-panel">
          <div className="panel-heading">
            <div><p className="eyebrow">Infrastructure</p><h2 id="inventory-heading">Device inventory</h2></div>
            {!loading && !error && <span className="record-count">{devices.length} records</span>}
          </div>

          <div className="filter-bar" aria-label="Device filters">
            <label className="search-control"><span>Search</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name or IP address" /></label>
            <label><span>Status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="">All</option><option value="online">Online</option><option value="offline">Offline</option></select></label>
            <label><span>Device Type</span><select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}><option value="">All</option><option value="router">Router</option><option value="switch">Switch</option><option value="server">Server</option></select></label>
            <button className="clear-button" type="button" onClick={clearFilters}>Clear Filters</button>
          </div>

          {loading && <div className="state-message" role="status">Loading devices...</div>}
          {error && <div className="state-message error" role="alert">{error}</div>}
          {!loading && !error && devices.length === 0 && <div className="state-message" role="status">No devices match the selected filters.</div>}

          {!loading && !error && devices.length > 0 && (
            <div className="table-wrap"><table><thead><tr><th>ID</th><th>Name</th><th>Type</th><th>IP address</th><th>Status</th></tr></thead><tbody>
              {devices.map((device) => <tr key={device.device_id}><td className="device-id" title={device.device_id}>{device.device_id}</td><td className="device-name">{device.name}</td><td><span className="type-label">{device.device_type}</span></td><td className="ip-address">{device.ip_address}</td><td><span className={`status-badge ${device.status}`}><span />{device.status}</span></td></tr>)}
            </tbody></table></div>
          )}
        </section>
      </section>

      {showForm && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowForm(false) }}><section className="device-modal" role="dialog" aria-modal="true" aria-labelledby="add-device-title"><div className="modal-heading"><div><p className="eyebrow">Inventory</p><h2 id="add-device-title">Add Device</h2></div><button type="button" onClick={() => setShowForm(false)} aria-label="Close form">×</button></div>
        <form onSubmit={handleSubmit}>
          {formError && <div className="form-error" role="alert">{formError}</div>}
          <label><span>Device name</span><input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Chennai-Edge-Router" /></label>
          <div className="form-grid"><label><span>Device type</span><select value={form.device_type} onChange={(event) => setForm({ ...form, device_type: event.target.value as DeviceForm['device_type'] })}><option value="router">Router</option><option value="switch">Switch</option><option value="server">Server</option></select></label><label><span>Status</span><select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as DeviceForm['status'] })}><option value="online">Online</option><option value="offline">Offline</option></select></label></div>
          <label><span>IP address</span><input required value={form.ip_address} onChange={(event) => setForm({ ...form, ip_address: event.target.value })} placeholder="192.168.80.10" /></label>
          <div className="form-actions"><button type="button" className="clear-button" onClick={() => { setForm(emptyForm); setFormError(null); setShowForm(false) }}>Cancel</button><button type="submit" className="submit-button" disabled={submitting}>{submitting ? 'Registering...' : 'Register Device'}</button></div>
        </form>
      </section></div>}
    </main>
  )
}

export default App
