from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database import Base, get_db
from app.main import app
from app.models import Device

TEST_DATABASE_URL = "sqlite:///./test_netpulse.db"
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
    db.add(Device(device_id="a-device", name="Cisco-Core-Router-01", device_type="router", ip_address="192.168.60.11", status="online"))
    db.commit()
    db.close()


def test_list_devices():
    response = client.get("/devices")
    assert response.status_code == 200
    assert response.json()[0]["name"] == "Cisco-Core-Router-01"


def test_filters():
    assert client.get("/devices?status=online").status_code == 200
    assert client.get("/devices?device_type=router").status_code == 200
    assert client.get("/devices?search=Cisco").status_code == 200


def test_invalid_pagination():
    assert client.get("/devices?limit=0").status_code == 422
    assert client.get("/devices?limit=101").status_code == 422
    assert client.get("/devices?offset=-1").status_code == 422


def test_request_id_header():
    response = client.get("/devices", headers={"X-Request-ID": "test-request"})
    assert response.headers["X-Request-ID"] == "test-request"


def test_create_device():
    response = client.post("/devices", json={
        "name": "Chennai-Edge-Router",
        "device_type": "router",
        "ip_address": "192.168.80.10",
        "status": "online",
    })
    assert response.status_code == 201
    assert response.json()["name"] == "Chennai-Edge-Router"


def test_duplicate_device():
    response = client.post("/devices", json={
        "name": "Cisco-Core-Router-01",
        "device_type": "router",
        "ip_address": "192.168.60.11",
        "status": "online",
    })
    assert response.status_code == 409


def test_combined_filters():
    response = client.get("/devices?status=online&device_type=router&search=Cisco")
    assert response.status_code == 200
    assert len(response.json()) == 1
