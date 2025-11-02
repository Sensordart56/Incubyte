# Sweet Shop Management System

Due to time constraints relating to unavailability of the problem statement, I have used simple html+css+javascript for the frontend instead of something more modern like react.

A comprehensive full-stack web application for managing a sweet shop with user authentication, inventory management, and a modern, visually appealing interface.

## 🍭 Features

### Backend (FastAPI + SQLite)
- **User Authentication**: JWT-based authentication with registration and login
- **Sweet Management**: CRUD operations for sweets with search and filtering
- **Inventory Management**: Purchase and restock functionality
- **Admin Controls**: Admin-only access for adding, updating, and deleting sweets
- **RESTful API**: Well-structured API endpoints with proper error handling

### Frontend (HTML/CSS/JavaScript)
- **Modern Design**: Editorial-style design with soft pastels and surgical intensity
- **Responsive UI**: Works seamlessly on desktop and mobile devices
- **Real-time Updates**: Dynamic content loading and updates
- **User-friendly Interface**: Intuitive navigation and smooth interactions
- **Visual Feedback**: Loading states, notifications, and hover effects

## 📸 Screenshots

### Authentication
| Login | Register |
| :---: | :---: |
| ![Login](images/Login.png) | ![Register](images/Register.png) |

### Main Dashboard
![Dashboard](images/Dashboard.png)

### Inventory Management
![Inventory](images/Inventory.png)

### Adding and Searching for Sweets
| Add New Sweet | Search and Filter |
| :---: | :---: |
| ![Add New](images/AddNew.png) | ![Search](images/Search.png) |

## 🎨 Design Philosophy

The application follows a modern editorial design aesthetic inspired by publications like Kinfolk and The Gentlewoman:

- **Color Palette**: Soft pastels (primary pink #FF6B9D, primary blue #4ECDC4) with cream backgrounds
- **Typography**: Playfair Display for headings, Inter for body text
- **Visual Language**: Clean, sophisticated, with generous white space
- **Interactions**: Smooth transitions and hover effects that enhance user experience
- **Layout**: Grid-aligned, scroll-native design with cinematic hero imagery

## 🛠 Technology Stack

### Backend
- **Framework**: FastAPI (Python)
- **Database**: SQLite with SQLAlchemy ORM
- **Authentication**: JWT tokens with PassLib for password hashing
- **Testing**: Pytest with async support
- **Validation**: Pydantic for data validation

### Frontend
- **Framework**: Vanilla JavaScript (ES6+)
- **Styling**: Custom CSS with modern design principles
- **Icons**: Font Awesome 6
- **Typography**: Google Fonts (Playfair Display, Inter)
- **HTTP Client**: Fetch API

## My AI Usage

This project was developed with the assistance of AI. The following tools were used:

- **Kimi K2 OK Computer**: Created the structure of the backend and frontend and allowed easy access to frontend
debugging.
- **Gemini Pro API**: Used via Roo Code in VS Code for code generation, debugging, and refactoring.
- **Claude Sonnet**: Used via GitHub Copilot for code completion and suggestions.

## 📁 Project Structure

```
sweet-shop-system/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth.py          # Authentication endpoints
│   │   │   └── sweets.py        # Sweet management endpoints
│   │   ├── auth.py              # JWT authentication utilities
│   │   ├── crud.py              # Database operations
│   │   ├── database.py          # Database connection
│   │   ├── main.py              # FastAPI application
│   │   ├── models.py            # SQLAlchemy models
│   │   └── schemas.py           # Pydantic schemas
│   ├── tests/
│   │   ├── test_auth.py         # Authentication tests
│   │   └── test_sweets.py       # Sweet management tests
│   ├── requirements.txt         # Python dependencies
│   ├── .env                     # Environment variables
│   └── init_db.py              # Database initialization
├── frontend/
│   ├── index.html              # Main HTML file
│   ├── styles.css              # Custom CSS styles
│   └── script.js               # JavaScript functionality
└── README.md                   # Project documentation
```

## 🚀 Getting Started

### Prerequisites
- Python 3.8+
- Node.js 16+ (for frontend development tools)
- Modern web browser

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Initialize the database:
```bash
python init_db.py
```

5. Run the development server:
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Open `index.html` in a web browser, or serve it using a local server:
```bash
python -m http.server 3000
```

The frontend will be available at `http://localhost:3000`

### Default Credentials

**Admin User:**
- Email: `admin@sweetshop.com`
- Password: `admin123`

**Regular User:**
- Register a new account through the frontend

## 📖 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
    "email": "user@example.com",
    "username": "user",
    "password": "password123"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
    "username": "user@example.com",
    "password": "password123"
}
```

### Sweet Management Endpoints

#### Get All Sweets
```http
GET /api/sweets/
Authorization: Bearer <token>
```

#### Search Sweets
```http
GET /api/sweets/search?name=chocolate&category=Chocolate&min_price=1.0&max_price=5.0
Authorization: Bearer <token>
```

#### Add New Sweet (Admin Only)
```http
POST /api/sweets/
Authorization: Bearer <token>
Content-Type: application/json

{
    "name": "Chocolate Truffle",
    "category": "Chocolate",
    "price": 2.50,
    "quantity": 100,
    "description": "Rich dark chocolate truffle"
}
```

#### Purchase Sweet
```http
POST /api/sweets/{id}/purchase
Authorization: Bearer <token>
```

#### Restock Sweet (Admin Only)
```http
POST /api/sweets/{id}/restock
Authorization: Bearer <token>
Content-Type: application/json

{
    "quantity": 50
}
```

## 🧪 Testing

### Backend Tests

Run the test suite:
```bash
cd backend
pytest tests/ -v
```

The test suite includes:
- User registration and authentication
- Sweet CRUD operations
- Search and filtering functionality
- Purchase and restock operations
- Authorization checks

### Test Coverage
- Authentication endpoints
- Sweet management (CRUD)
- Inventory operations
- Admin-only functionality
- Error handling and validation

## 🎨 Customization

### Color Scheme
The color palette can be customized in the CSS variables:
```css
:root {
    --primary-pink: #FF6B9D;
    --primary-blue: #4ECDC4;
    --cream: #FFF8E7;
    /* ... other colors */
}
```

### Typography
Fonts can be changed in the CSS:
```css
:root {
    --font-display: 'Playfair Display', serif;
    --font-body: 'Inter', sans-serif;
}
```

## 🔧 Development

### Adding New Features

1. **Backend**: Add new endpoints in the appropriate API file
2. **Frontend**: Update the JavaScript to handle new API calls
3. **Styling**: Add new CSS classes following the existing design system
4. **Testing**: Add tests for new functionality

### Database Migrations

For production use, consider using Alembic for database migrations:
```bash
alembic init alembic
alembic revision --autogenerate -m "Initial migration"
alembic upgrade head
```

## 🚀 Deployment

### Backend Deployment
The backend can be deployed to various platforms:
- **Heroku**: Use the Heroku CLI with a Procfile
- **AWS**: Deploy to EC2 or use AWS Lambda
- **DigitalOcean**: Use their App Platform
- **Docker**: Create a Dockerfile for containerized deployment

### Frontend Deployment
The frontend can be deployed to static hosting platforms:
- **Netlify**: Drag and drop the frontend folder
- **Vercel**: Connect your Git repository
- **GitHub Pages**: Use GitHub Actions for deployment
- **AWS S3**: Upload files to an S3 bucket

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Implement your changes with tests
4. Submit a pull request

Please follow the existing code style and add tests for new functionality.

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- Design inspiration from Kinfolk and The Gentlewoman magazines
- Color palette inspired by modern editorial designs
- Typography recommendations from Typewolf
- Icons from Font Awesome

## 🔗 Links

- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [SQLAlchemy Documentation](https://docs.sqlalchemy.org/)
- [Font Awesome Icons](https://fontawesome.com/)
- [Google Fonts](https://fonts.google.com/)

---

Built with ❤️ using FastAPI, modern JavaScript, and thoughtful design principles.