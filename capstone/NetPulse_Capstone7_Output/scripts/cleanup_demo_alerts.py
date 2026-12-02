import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT))

from app.database import SessionLocal
from app.models import Alert


def main():
    db = SessionLocal()
    try:
        deleted = db.query(Alert).filter(Alert.is_demo == 1).delete(synchronize_session=False)
        db.commit()
    finally:
        db.close()
    print(f"Deleted demo alerts: {deleted}")


if __name__ == "__main__":
    main()
