# Star Wars Movie Management API

A complete REST API built with NestJS for managing Star Wars movies with automated synchronization from the Star Wars API (SWAPI). Features JWT authentication, role-based access control, and comprehensive CRUD operations.

## 🚀 Features

- **SWAPI Integration**: Automatic synchronization of Star Wars movies every 15 minutes
- **JWT Authentication**: Secure user registration and login system
- **Role-Based Access Control**: Admin and common user roles with different permissions
- **CRUD Operations**: Complete movie management functionality
- **Swagger Documentation**: Interactive API documentation
- **MySQL Database**: Persistent data storage with Sequelize ORM
- **Input Validation**: Request validation using class-validator
- **Automated Testing**: Unit and E2E test suites

## 🛠️ Technologies

- **NestJS** - Progressive Node.js framework
- **TypeScript** - Strongly typed programming language
- **MySQL** - Relational database
- **Sequelize** - ORM for database operations
- **JWT** - JSON Web Tokens for authentication
- **bcryptjs** - Password hashing
- **Swagger/OpenAPI** - API documentation
- **Jest** - Testing framework
- **class-validator** - Request validation

## 📋 Prerequisites

- Node.js (v16 or higher)
- MySQL database
- npm or yarn

## ⚙️ Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd star-wars-api
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   Create a `.env` file in the root directory:
   ```env
   # Database Configuration
   DATABASE_HOST=localhost
   DATABASE_PORT=3306
   DATABASE_USERNAME=your_username
   DATABASE_PASSWORD=your_password
   DATABASE_NAME=star_wars_db
   
   # JWT Configuration
   JWT_SECRET=your_super_secret_jwt_key
   
   # Server Configuration
   PORT=3000
   ```

4. **Database Setup**
   - Create a MySQL database named `star_wars_db` (or your chosen name)
   - The application will automatically create tables on startup

## 🚀 Running the Application

### Development Commands

| Command | Description |
|---------|-------------|
| `npm run start:dev` | Start development server with hot reload |
| `npm run start` | Start production server |
| `npm run start:debug` | Start with debugging enabled |
| `npm run build` | Build the application |
| `npm run start:prod` | Start built production server |

### Testing Commands

| Command | Description |
|---------|-------------|
| `npm test` | Run unit tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:cov` | Run tests with coverage report |
| `npm run test:e2e` | Run end-to-end tests |
| `npm run test:debug` | Run tests in debug mode |

### Code Quality Commands

| Command | Description |
|---------|-------------|
| `npm run lint` | Lint and fix code issues |
| `npm run format` | Format code with Prettier |

## 📚 API Documentation

Once the server is running, access the interactive Swagger documentation at:
```
http://localhost:3000/api/docs
```

## 🔐 Authentication & Authorization

### User Roles
- **common**: Regular users (read-only access to individual movies)
- **admin**: Administrators (full access to all operations)

### Authentication Flow
1. Register a new user via `/auth/sign-up`
2. Login to receive a JWT token via `/auth/login`
3. Include the token in the Authorization header: `Bearer <your-token>`

## 📋 API Endpoints

### Authentication Endpoints

#### POST /auth/sign-up
Register a new user
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### POST /auth/login  
User login
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```
**Response:**
```json
{
  "message": "Login successful",
  "access_token": "jwt.token.here"
}
```

### Movie Endpoints

#### GET /movies/get-all
Get all movies (Public endpoint)
**Response:** Array of movies with id, title, and description

#### GET /movies/get-movie-by-id/:id
Get movie by ID (Requires JWT authentication)
**Response:** Complete movie details

#### POST /movies/sync-movies
Manually sync movies from SWAPI (Admin only)
**Authorization:** Bearer token required
**Role:** admin

#### POST /movies/create-movie
Create a new movie (Admin only)
**Authorization:** Bearer token required
**Role:** admin
```json
{
  "title": "A New Hope",
  "description": "It is a period of civil war...",
  "releaseDate": "1977-05-25",
  "director": "George Lucas",
  "producer": "Gary Kurtz",
  "episodeId": 4
}
```

#### PUT /movies/update-movie/:id
Update existing movie (Admin only)
**Authorization:** Bearer token required
**Role:** admin
**Body:** Same as create-movie

#### DELETE /movies/delete-movie/:id
Delete a movie (Admin only)
**Authorization:** Bearer token required
**Role:** admin

## 🔄 Automated Synchronization

The application automatically synchronizes Star Wars movies from SWAPI every 15 minutes using a cron job. This ensures the database stays updated with the latest information from the Star Wars API.

**Synchronization Details:**
- **Frequency**: Every 15 minutes (`0 */15 * * * *`)
- **Source**: https://swapi.dev/api/films/
- **Operation**: Bulk upsert (create new or update existing)
- **Fields Updated**: title, description, releaseDate, director, producer

## 🧪 Testing

The project includes comprehensive test suites:

### Unit Tests
- Located alongside source files with `.spec.ts` extension
- Test individual services, controllers, and utilities
- Run with `npm test`

### E2E Tests
- Integration tests for complete API flows
- Located in the `test/` directory
- Run with `npm run test:e2e`

### Test Coverage
Generate coverage reports with:
```bash
npm run test:cov
```

## 🏗️ Project Structure

```
src/
├── auth/                 # Authentication module
│   ├── dto/             # Data transfer objects
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   ├── jwt.strategy.ts
│   └── guards/          # JWT and role guards
├── movies/              # Movies module
│   ├── dto/             # Movie DTOs
│   ├── movies.controller.ts
│   ├── movies.service.ts
│   └── movie.model.ts
├── users/               # Users module
│   └── user.model.ts
├── config/              # Configuration files
│   ├── database/
│   └── swagger.config.ts
├── common/              # Shared utilities
│   ├── types/
│   └── utils/
└── main.ts              # Application entry point
```

## 🔧 Development Notes

- **Database Models**: Use Sequelize decorators and TypeScript
- **Error Handling**: Centralized through `responseErrorHandler`
- **Validation**: Automatic validation with class-validator decorators
- **Environment**: All sensitive data should be in `.env` file
- **Logging**: SQL queries are logged in development mode

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Run tests and ensure they pass
6. Submit a pull request