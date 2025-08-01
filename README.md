# Wearable IoT Integration Project

## Features

- User registration and login (local and Google OAuth)
- Role-based access (user, admin, super-admin)
- Secure password storage (bcrypt)
- Health vitals storage and retrieval
- Menstrual cycle tracking
- JWT-based authentication
- Admin access to user stats

## Tech Stack

- Node.js
- Express.js
- MongoDB (Mongoose)
- JWT for authentication
- bcryptjs for password hashing

## Getting Started

### Prerequisites

- Node.js and npm installed
- MongoDB instance running (local or cloud)

### Installation

1. Clone the repository:
    '''git clone https://github.com/codeloom-studio/p1-backend.git
        cd WearableIoTIntegrationProject'''

2. Install dependencies:
    'npm install'

3. Create a `.env` file in the root directory and add:
    ```
    PORT=your_port_number
    MONGODB_URI=your_mongodb_connection_string
    JWT_SECRET_KEY=your_jwt_secret
    ```

4. Start the server:
    'npm start '

## API Endpoints

- `POST /app/auth/register` - Register a new user
- `POST /app/auth/login` - Login user
- `POST /app/auth/store/vitals` - Store health vitals
- `POST /app/auth/store/menstrualTrack` - Store menstrual tracking data
- `GET /app/auth/stats/mensesTrack/past` - Get all previous menstrual tracking data
- `GET /app/auth/admin/stats` - Get stats as admin
- `GET /app/auth/stats/latest` - Get the most recent uploaded stat
- `GET /app/auth/stats/past` - Get all the previous uploaded stats
- `PUT /app/auth/add/accessUsers` - Add users under a particular admin
- `GET /app/auth/superadmin/stats` - Get the stats for all the users those are registered
- `PUT /app/auth/stats/update` - Update any basic stats or user info
- `GET /app/auth/stats/mensesTrack/latest` - Get the latest stored menstrual Track

