"""
Seed data from ABSTRACT OF COST – 11 Kv line extension work at Manohara Planning, Kathmandu-32
"""
from decimal import Decimal
from sqlalchemy.orm import Session
from app.models import (
    User, UserRole,
    Pole, PoleStatus,
    Material, MaterialUnit,
    Project,
    Inventory, InventoryStatus,
)
from app.core.security import get_password_hash

# Materials from the document (Particulars, Unit, Qty, Unit Rate, Amount)
MATERIALS_SEED = [
    ("PSC pole (11 Meter)", MaterialUnit.NOS, 34, Decimal("20000.00")),
    ("100 sq.mm covered conductor", MaterialUnit.METER, 1147, Decimal("270.00")),
    ("11 Kv pin insulator with spindle", MaterialUnit.NOS, 106, Decimal("450.00")),
    ("11 Kv Disc Insulator with Grafer", MaterialUnit.SETS, 30, Decimal("2000.00")),
    ("4 ft Channel with clamp", MaterialUnit.SETS, 28, Decimal("3000.00")),
    ("1 ft channel with clamp", MaterialUnit.SETS, 26, Decimal("1000.00")),
    ("A Bracket set with clamp", MaterialUnit.SETS, 15, Decimal("5000.00")),
    ("2390mm channel with clamp", MaterialUnit.SETS, 3, Decimal("8150.00")),
    ("Stay Set", MaterialUnit.SETS, 6, Decimal("2100.00")),
    ("Stay insulator", MaterialUnit.NOS, 6, Decimal("100.00")),
    ("Stay Wire", MaterialUnit.KG, 30, Decimal("250.00")),
    ("Nut- Bolts", MaterialUnit.KG, 5, Decimal("300.00")),
]

PROJECT_NAME = "11 Kv line extension work at Manohara Planning, Kathmandu-32"
# Total Labour Cost (B) from document: 262,409.40 Nrs
LABOUR_COST = Decimal("262409.40")


def run_seed(db: Session) -> None:
    # Default project with labour cost
    project = db.query(Project).first()
    if not project:
        project = Project(name=PROJECT_NAME, labour_cost=LABOUR_COST)
        db.add(project)
        db.flush()

    # Materials
    for name, unit, qty, unit_rate in MATERIALS_SEED:
        existing = db.query(Material).filter(Material.name == name).first()
        if not existing:
            mat = Material(name=name, unit=unit, unit_rate=unit_rate)
            db.add(mat)
            db.flush()
            # Create initial inventory for this project
            inv = Inventory(
                material_id=mat.id,
                project_name=PROJECT_NAME,
                quantity=qty,
                current_status=InventoryStatus.WAREHOUSE,
            )
            db.add(inv)

    # Default admin user if none exists
    if db.query(User).filter(User.email == "admin@example.com").first() is None:
        admin = User(
            email="admin@example.com",
            password_hash=get_password_hash("Admin@123"),
            role=UserRole.ADMIN,
        )
        db.add(admin)
    if db.query(User).filter(User.email == "engineering@example.com").first() is None:
        eng = User(
            email="engineering@example.com",
            password_hash=get_password_hash("Eng@123"),
            role=UserRole.ENGINEERING,
        )
        db.add(eng)
    if db.query(User).filter(User.email == "user@example.com").first() is None:
        user = User(
            email="user@example.com",
            password_hash=get_password_hash("User@123"),
            role=UserRole.NORMAL_USER,
        )
        db.add(user)

    # Sample poles (34 as per document)
    if db.query(Pole).count() == 0:
        for i in range(1, 35):
            pole = Pole(
                pole_number=f"P-{i:03d}",
                status=PoleStatus.PLANNED,
            )
            db.add(pole)

    db.commit()
