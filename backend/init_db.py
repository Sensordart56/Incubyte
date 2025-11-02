#!/usr/bin/env python3
"""
Initialize the database with sample data
"""

from app.database import SessionLocal, engine
from app.models import Base, User, Sweet
from app.auth import get_password_hash

def init_db():
    # Create tables
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    
    # Create admin user
    admin_user = db.query(User).filter(User.username == "admin").first()
    if not admin_user:
        admin_user = User(
            email="admin@sweetshop.com",
            username="admin",
            hashed_password=get_password_hash("admin123"),
            is_admin=True
        )
        db.add(admin_user)
        db.commit()
        print("Admin user created: admin@sweetshop.com / admin123")
    
    # Create sample sweets if none exist
    if db.query(Sweet).count() == 0:
        sample_sweets = [
            {
                "name": "Chocolate Truffles",
                "category": "Chocolate",
                "price": 2.50,
                "quantity": 100,
                "description": "Rich dark chocolate truffles with a smooth ganache center"
            },
            {
                "name": "Gummy Bears",
                "category": "Gummy",
                "price": 1.50,
                "quantity": 200,
                "description": "Colorful fruit-flavored gummy bears"
            },
            {
                "name": "Lollipops",
                "category": "Hard Candy",
                "price": 0.75,
                "quantity": 150,
                "description": "Classic swirl lollipops in various flavors"
            },
            {
                "name": "Caramel Chews",
                "category": "Chewy",
                "price": 1.25,
                "quantity": 75,
                "description": "Soft and chewy caramel candies"
            },
            {
                "name": "Jelly Beans",
                "category": "Jelly",
                "price": 2.00,
                "quantity": 120,
                "description": "Assorted flavored jelly beans"
            },
            {
                "name": "Marshmallow Puffs",
                "category": "Marshmallow",
                "price": 1.75,
                "quantity": 90,
                "description": "Fluffy vanilla marshmallow treats"
            }
        ]
        
        for sweet_data in sample_sweets:
            sweet = Sweet(**sweet_data)
            db.add(sweet)
        
        db.commit()
        print(f"Created {len(sample_sweets)} sample sweets")
    
    db.close()
    print("Database initialized successfully!")

if __name__ == "__main__":
    init_db()