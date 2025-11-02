from sqlalchemy.orm import Session
from typing import Optional, List
from app import models, schemas
from app.auth import get_password_hash, verify_password
from datetime import datetime, timedelta
from app.auth import create_access_token

def get_user(db: Session, user_id: int) -> Optional[models.User]:
    return db.query(models.User).filter(models.User.id == user_id).first()

def get_user_by_email(db: Session, email: str) -> Optional[models.User]:
    return db.query(models.User).filter(models.User.email == email).first()

def get_user_by_username(db: Session, username: str) -> Optional[models.User]:
    return db.query(models.User).filter(models.User.username == username).first()

def create_user(db: Session, user: schemas.UserCreate) -> models.User:
    hashed_password = get_password_hash(user.password)
    db_user = models.User(
        email=user.email,
        username=user.username,
        hashed_password=hashed_password
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def authenticate_user(db: Session, username: str, password: str) -> Optional[models.User]:
    user = get_user_by_username(db, username) or get_user_by_email(db, username)
    if not user:
        return None
    if not verify_password(password, user.hashed_password):
        return None
    return user

def get_sweets(db: Session, skip: int = 0, limit: int = 100) -> List[models.Sweet]:
    return db.query(models.Sweet).filter(models.Sweet.is_active == True).offset(skip).limit(limit).all()

def get_sweet(db: Session, sweet_id: int) -> Optional[models.Sweet]:
    return db.query(models.Sweet).filter(models.Sweet.id == sweet_id).first()

def create_sweet(db: Session, sweet: schemas.SweetCreate) -> models.Sweet:
    db_sweet = models.Sweet(**sweet.dict())
    db.add(db_sweet)
    db.commit()
    db.refresh(db_sweet)
    return db_sweet

def update_sweet(db: Session, sweet_id: int, sweet: schemas.SweetUpdate) -> Optional[models.Sweet]:
    db_sweet = get_sweet(db, sweet_id)
    if not db_sweet:
        return None
    
    update_data = sweet.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_sweet, field, value)
    
    db.commit()
    db.refresh(db_sweet)
    return db_sweet

def delete_sweet(db: Session, sweet_id: int) -> bool:
    db_sweet = get_sweet(db, sweet_id)
    if not db_sweet:
        return False
    
    db.delete(db_sweet)
    db.commit()
    return True

def search_sweets(
    db: Session, 
    name: Optional[str] = None, 
    category: Optional[str] = None, 
    min_price: Optional[float] = None, 
    max_price: Optional[float] = None
) -> List[models.Sweet]:
    query = db.query(models.Sweet).filter(models.Sweet.is_active == True)
    
    if name:
        query = query.filter(models.Sweet.name.ilike(f"%{name}%"))
    if category:
        query = query.filter(models.Sweet.category.ilike(f"%{category}%"))
    if min_price is not None:
        query = query.filter(models.Sweet.price >= min_price)
    if max_price is not None:
        query = query.filter(models.Sweet.price <= max_price)
    
    return query.all()

def purchase_sweet(db: Session, sweet_id: int) -> Optional[models.Sweet]:
    db_sweet = get_sweet(db, sweet_id)
    if not db_sweet or db_sweet.quantity <= 0:
        return None
    
    db_sweet.quantity -= 1
    db.commit()
    db.refresh(db_sweet)
    return db_sweet

def restock_sweet(db: Session, sweet_id: int, quantity: int) -> Optional[models.Sweet]:
    db_sweet = get_sweet(db, sweet_id)
    if not db_sweet:
        return None
    
    db_sweet.quantity += quantity
    db.commit()
    db.refresh(db_sweet)
    return db_sweet