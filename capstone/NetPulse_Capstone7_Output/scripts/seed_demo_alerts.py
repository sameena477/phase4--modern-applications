import shutil
import sys
import uuid
from datetime import datetime, timedelta
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT))

from app.database import Base, SessionLocal, engine
from app.models import Alert, Device

DEMO_PREFIX = "DEMO-ALERT-"


def main():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    database_path = PROJECT_ROOT / "netpulse.db"
    backup_path = PROJECT_ROOT / f"netpulse_before_demo_alert_seed_{datetime.now().strftime('%Y%m%d_%H%M%S')}.db"
    if database_path.exists():
        shutil.copy2(database_path, backup_path)

    inserted = 0
    skipped = 0

    try:
        devices = db.query(Device).order_by(Device.device_id.asc()).all()
        if not devices:
            print("Inserted: 0")
            print("Skipped: 0")
            print("No devices available for demo alerts.")
            return

        repeated_device = next((device for device in devices if "RTR" in device.name.upper()), devices[0])
        other_device = next((device for device in devices if device.device_id != repeated_device.device_id), None)

        demo_specs = [
            (repeated_device, "warning", "DEMO-ALERT-01: High packet loss detected", datetime.now() - timedelta(hours=2)),
            (repeated_device, "critical", "DEMO-ALERT-02: Interface link instability", datetime.now() - timedelta(minutes=35)),
        ]
        if other_device:
            demo_specs.extend([
                (other_device, "warning", "DEMO-ALERT-03: Configuration drift detected", datetime.now() - timedelta(hours=5)),
                (other_device, "info", "DEMO-ALERT-04: Device health check completed", datetime.now() - timedelta(minutes=10)),
            ])

        for device, severity, message, created_at in demo_specs:
            existing = db.query(Alert).filter(
                Alert.is_demo == 1,
                Alert.device_id == device.device_id,
                Alert.message == message,
            ).first()
            if existing:
                skipped += 1
                continue

            db.add(Alert(
                alert_id=str(uuid.uuid4()),
                device_id=device.device_id,
                severity=severity,
                message=message,
                created_at=created_at,
                is_demo=1,
            ))
            inserted += 1

        db.commit()
    finally:
        db.close()

    print(f"Backup: {backup_path}")
    print(f"Inserted: {inserted}")
    print(f"Skipped: {skipped}")


if __name__ == "__main__":
    main()
