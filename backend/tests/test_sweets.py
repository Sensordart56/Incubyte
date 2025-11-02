import pytest
from httpx import AsyncClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.main import app
from app.database import Base, get_db

# Test database setup
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

@pytest.fixture(scope="function")
def test_db():
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)

@pytest.fixture(scope="function")
async def client(test_db):
    def override_get_db():
        try:
            yield test_db
        finally:
            pass
    
    app.dependency_overrides[get_db] = override_get_db
    async with AsyncClient(app=app, base_url="http://test") as ac:
        yield ac
    app.dependency_overrides.clear()

@pytest.fixture
async def auth_token(client):
    """Create a user and return auth token"""
    user_data = {
        "email": "admin@example.com",
        "password": "adminpassword123",
        "username": "admin"
    }
    
    # Register user
    await client.post("/api/auth/register", json=user_data)
    
    # Login to get token
    login_data = {
        "username": user_data["email"],
        "password": user_data["password"]
    }
    
    response = await client.post("/api/auth/login", data=login_data)
    return response.json()["access_token"]

@pytest.mark.asyncio
async def test_create_sweet(client, auth_token):
    """Test creating a new sweet"""
    sweet_data = {
        "name": "Chocolate Truffle",
        "category": "Chocolate",
        "price": 2.50,
        "quantity": 100,
        "description": "Rich dark chocolate truffle"
    }
    
    headers = {"Authorization": f"Bearer {auth_token}"}
    response = await client.post("/api/sweets", json=sweet_data, headers=headers)
    
    assert response.status_code == 201
    assert response.json()["name"] == sweet_data["name"]
    assert response.json()["price"] == sweet_data["price"]
    assert "id" in response.json()

@pytest.mark.asyncio
async def test_get_all_sweets(client, auth_token):
    """Test getting all sweets"""
    headers = {"Authorization": f"Bearer {auth_token}"}
    
    # Create a sweet first
    sweet_data = {
        "name": "Gummy Bears",
        "category": "Gummy",
        "price": 1.50,
        "quantity": 200,
        "description": "Colorful gummy bears"
    }
    
    await client.post("/api/sweets", json=sweet_data, headers=headers)
    
    # Get all sweets
    response = await client.get("/api/sweets", headers=headers)
    
    assert response.status_code == 200
    assert len(response.json()) > 0
    assert response.json()[0]["name"] == sweet_data["name"]

@pytest.mark.asyncio
async def test_search_sweets(client, auth_token):
    """Test searching sweets"""
    headers = {"Authorization": f"Bearer {auth_token}"}
    
    # Create multiple sweets
    sweets = [
        {"name": "Dark Chocolate", "category": "Chocolate", "price": 3.00, "quantity": 50},
        {"name": "Milk Chocolate", "category": "Chocolate", "price": 2.50, "quantity": 75},
        {"name": "Gummy Worms", "category": "Gummy", "price": 1.75, "quantity": 100}
    ]
    
    for sweet in sweets:
        await client.post("/api/sweets", json={**sweet, "description": f"Delicious {sweet['name']}"}, headers=headers)
    
    # Search by category
    response = await client.get("/api/sweets/search?category=Chocolate", headers=headers)
    assert response.status_code == 200
    assert len(response.json()) == 2
    
    # Search by name
    response = await client.get("/api/sweets/search?name=Gummy", headers=headers)
    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["name"] == "Gummy Worms"

@pytest.mark.asyncio
async def test_purchase_sweet(client, auth_token):
    """Test purchasing a sweet"""
    headers = {"Authorization": f"Bearer {auth_token}"}
    
    # Create a sweet
    sweet_data = {
        "name": "Lollipop",
        "category": "Hard Candy",
        "price": 0.75,
        "quantity": 50,
        "description": "Classic lollipop"
    }
    
    create_response = await client.post("/api/sweets", json=sweet_data, headers=headers)
    sweet_id = create_response.json()["id"]
    
    # Purchase the sweet
    purchase_response = await client.post(f"/api/sweets/{sweet_id}/purchase", headers=headers)
    assert purchase_response.status_code == 200
    assert purchase_response.json()["message"] == "Sweet purchased successfully"
    
    # Check quantity decreased
    get_response = await client.get(f"/api/sweets/{sweet_id}", headers=headers)
    assert get_response.json()["quantity"] == 49