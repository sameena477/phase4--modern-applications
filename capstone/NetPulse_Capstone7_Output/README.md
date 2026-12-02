# NetPulse Capstone 7 Output

This folder contains the incremental implementation of NetPulse Hands-on 7. It preserves the Hands-on 5-6 application and adds advanced SQLite analytics, demo alerts, JOIN/HAVING/latest-alert views, and React analytics panels.

## Analytics API

- `GET /analytics/devices`
- Device totals and online/offline distribution
- Router/switch/server grouped counts
- Total alerts and repeated-alert devices
- Latest alerts with device names

Demo alerts are created by `scripts/seed_demo_alerts.py`. The script backs up `netpulse.db` before writing and is idempotent. Use `scripts/cleanup_demo_alerts.py` to remove only demo alerts.

## Run the backend

```bash
cd NetPulse_Capstone7_Output
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python scripts/seed_devices.py
python scripts/seed_demo_alerts.py
python -m pytest -q
python -m uvicorn app.main:app --reload --port 8002
```

Open Swagger at http://127.0.0.1:8002/docs.

## Run the React dashboard

In a second terminal:

```bash
cd NetPulse_Capstone7_Output/frontend
npm install
npm run build
npm run dev -- --port 5175
```

Open http://localhost:5175.

## API checks

- `GET /devices`
- `GET /devices?status=offline`
- `GET /devices?device_type=router`
- `GET /devices?search=Cisco`
- `GET /devices?limit=5&offset=5`
- `GET /devices?limit=101` should return HTTP 422

The seed script uses names and IP addresses as stable identifiers and does not overwrite or delete unrelated records.
