import { useEffect, useState } from 'react'

interface Device {
  device_id: string
  name: string
  device_type: string
  ip_address: string
  status: 'online' | 'offline' | string
}

function App() {
  const [devices, setDevices] = useState<Device[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadDevices() {
      try {
        setLoading(true)
        setError(null)
        const response = await fetch('/devices', { signal: controller.signal })
        if (!response.ok) throw new Error(`Request failed with status ${response.status}`)
        const data: Device[] = await response.json()
        setDevices(data)
      } catch (requestError) {
        if (requestError instanceof DOMException && requestError.name === 'AbortError') return
        setError(requestError instanceof Error ? requestError.message : 'Unable to load devices')
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    loadDevices()
    return () => controller.abort()
  }, [])

  const online = devices.filter((device) => device.status === 'online').length
  const offline = devices.filter((device) => device.status === 'offline').length

  return (
    <main className="dashboard">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div>
            <p className="eyebrow">Network operations</p>
            <h1>NetPulse</h1>
          </div>
        </div>
        <div className="live-status"><span /> API live</div>
      </header>

      <section className="content" aria-labelledby="inventory-heading">
        <div className="summary-grid" aria-label="Device summary">
          <article className="summary-card total">
            <div className="card-icon" aria-hidden="true">01</div>
            <div><p>Total Devices</p><strong>{loading ? '—' : devices.length}</strong></div>
          </article>
          <article className="summary-card online">
            <div className="card-icon" aria-hidden="true">02</div>
            <div><p>Online Devices</p><strong>{loading ? '—' : online}</strong></div>
          </article>
          <article className="summary-card offline">
            <div className="card-icon" aria-hidden="true">03</div>
            <div><p>Offline Devices</p><strong>{loading ? '—' : offline}</strong></div>
          </article>
        </div>

        <section className="inventory-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Infrastructure</p>
              <h2 id="inventory-heading">Device inventory</h2>
            </div>
            {!loading && !error && <span className="record-count">{devices.length} records</span>}
          </div>

          {loading && <div className="state-message" role="status">Loading devices...</div>}
          {error && <div className="state-message error" role="alert">{error}</div>}
          {!loading && !error && devices.length === 0 && (
            <div className="state-message" role="status">No devices found.</div>
          )}

          {!loading && !error && devices.length > 0 && (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Type</th>
                    <th>IP address</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {devices.map((device) => (
                    <tr key={device.device_id}>
                      <td className="device-id" title={device.device_id}>{device.device_id}</td>
                      <td className="device-name">{device.name}</td>
                      <td><span className="type-label">{device.device_type}</span></td>
                      <td className="ip-address">{device.ip_address}</td>
                      <td>
                        <span className={`status-badge ${device.status}`}>
                          <span />{device.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </section>
    </main>
  )
}

export default App
