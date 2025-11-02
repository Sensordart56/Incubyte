from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app import schemas, crud
from app.auth import get_current_active_user, get_admin_user
from app.models import User

router = APIRouter(prefix="/api/sweets", tags=["sweets"])

@router.post("/", response_model=schemas.SweetResponse)
async def create_sweet(
    sweet: schemas.SweetCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user)
):
    return crud.create_sweet(db=db, sweet=sweet)

@router.get("/", response_model=List[schemas.SweetResponse])
async def read_sweets(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    sweets = crud.get_sweets(db, skip=skip, limit=limit)
    return sweets

@router.get("/search", response_model=List[schemas.SweetResponse])
async def search_sweets(
    name: Optional[str] = Query(None, description="Search by name"),
    category: Optional[str] = Query(None, description="Filter by category"),
    min_price: Optional[float] = Query(None, description="Minimum price"),
    max_price: Optional[float] = Query(None, description="Maximum price"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    return crud.search_sweets(db, name=name, category=category, min_price=min_price, max_price=max_price)

@router.get("/{sweet_id}", response_model=schemas.SweetResponse)
async def read_sweet(
    sweet_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    db_sweet = crud.get_sweet(db, sweet_id=sweet_id)
    if db_sweet is None:
        raise HTTPException(status_code=404, detail="Sweet not found")
    return db_sweet

@router.put("/{sweet_id}", response_model=schemas.SweetResponse)
async def update_sweet(
    sweet_id: int,
    sweet: schemas.SweetUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user)
):
    db_sweet = crud.update_sweet(db, sweet_id=sweet_id, sweet=sweet)
    if db_sweet is None:
        raise HTTPException(status_code=404, detail="Sweet not found")
    return db_sweet

@router.delete("/{sweet_id}", response_model=dict)
async def delete_sweet(
    sweet_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user)
):
    success = crud.delete_sweet(db, sweet_id=sweet_id)
    if not success:
        raise HTTPException(status_code=404, detail="Sweet not found")
    return {"message": "Sweet deleted successfully"}

@router.post("/{sweet_id}/purchase", response_model=schemas.PurchaseResponse)
async def purchase_sweet(
    sweet_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    db_sweet = crud.purchase_sweet(db, sweet_id=sweet_id)
    if db_sweet is None:
        raise HTTPException(status_code=400, detail="Sweet not available or out of stock")
    return {"message": "Sweet purchased successfully", "remaining_quantity": db_sweet.quantity}

@router.post("/{sweet_id}/restock", response_model=schemas.SweetResponse)
async def restock_sweet(
    sweet_id: int,
    restock_data: schemas.RestockRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user)
):
    if restock_data.quantity <= 0:
        raise HTTPException(status_code=400, detail="Quantity must be positive")
    
    db_sweet = crud.restock_sweet(db, sweet_id=sweet_id, quantity=restock_data.quantity)
    if db_sweet is None:
        raise HTTPException(status_code=404, detail="Sweet not found")
    return db_sweet