from datetime import datetime, timedelta

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database import Base, get_db
from app.main import app
from app.models import Alert, Device

TEST_DATABASE_URL = "sqlite:///./test_netpulse_analytics.db"
test_engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)


def override_get_db():
    db = TestSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)


def setup_function():
    app.dependency_overrides[get_db] = override_get_db
    Base.metadata.drop_all(bind=test_engine)
    Base.metadata.create_all(bind=test_engine)
    db = TestSessionLocal()
    router = Device(device_id="router-1", name="RTR-103", device_type="router", ip_address="10.0.0.103", status="offline")
    switch = Device(device_id="switch-1", name="SW-200", device_type="switch", ip_address="10.0.0.200", status="online")
    db.add_all([router, switch])
    db.flush()
    now = datetime.now()
    db.add_all([
        Alert(alert_id="a1", device_id="router-1", severity="warning", message="packet loss", created_at=now - timedelta(hours=1), is_demo=1),
        Alert(alert_id="a2", device_id="router-1", severity="critical", message="link down", created_at=now, is_demo=1),
        Alert(alert_id="a3", device_id="switch-1", severity="info", message="health check", created_at=now - timedelta(minutes=10), is_demo=1),
    ])
    db.commit()
    db.close()


def test_analytics_totals_and_distribution():
    response = client.get("/analytics/devices")
    assert response.status_code == 200
    data = response.json()
    assert data["devices"] == {"total": 2, "online": 1, "offline": 1}
    assert data["device_distribution"]["router"] == {"online": 0, "offline": 1}


def test_alert_analytics_join_having_and_latest():
    data = client.get("/analytics/devices").json()
    assert data["alerts"]["total"] == 3
    assert data["alerts"]["repeated_device_count"] == 1
    assert data["alerts"]["repeated_devices"][0]["device_name"] == "RTR-103"
    assert data["alerts"]["latest_alerts"][0]["device_name"] == "RTR-103"


def test_analytics_empty_alert_results():
    db = TestSessionLocal()
    db.query(Alert).delete()
    db.commit()
    db.close()
    data = client.get("/analytics/devices").json()
    assert data["alerts"]["total"] == 0
    assert data["alerts"]["repeated_alert_devices"] if "repeated_alert_devices" in data["alerts"] else True
    assert data["alerts"]["repeated_devices"] == []
    assert data["alerts"]["latest_alerts"] == []


def test_analytics_query_plan():
    data = client.get("/analytics/devices").json()
    assert isinstance(data["query_plan"], list)
    assert data["query_plan"]
