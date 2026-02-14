import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database import SessionLocal
from app.seeds.seed_data import run_seed

if __name__ == "__main__":
    db = SessionLocal()
    try:
        run_seed(db)
        print("Seed completed successfully.")
    finally:
        db.close()
