# NetPulse Capstone 5 Output

This folder contains a standalone implementation of the NetPulse Hands-on 5 requirements.

## Run the backend

```bash
cd NetPulse_Capstone5_Output
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python scripts/seed_devices.py
python scripts/seed_devices.py
python -m pytest -q
python -m uvicorn app.main:app --reload
```

Open Swagger at http://127.0.0.1:8000/docs.

## Run the React dashboard

In a second terminal:

```bash
cd NetPulse_Capstone5_Output/frontend
npm install
npm run build
npm run dev
```

Open the Vite URL, normally http://localhost:5173.

## API checks

- `GET /devices`
- `GET /devices?status=offline`
- `GET /devices?device_type=router`
- `GET /devices?search=Cisco`
- `GET /devices?limit=5&offset=5`
- `GET /devices?limit=101` should return HTTP 422

The seed script uses names and IP addresses as stable identifiers and does not overwrite or delete unrelated records.
