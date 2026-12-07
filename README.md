# SnapSeat – Real-Time Movie Ticket Booking Platform

SnapSeat is a full-stack movie ticket booking platform built to provide a smooth and reliable booking experience. It features interactive seat selection, real-time seat availability, temporary seat locking, booking management, and an admin dashboard.

The project focuses on backend engineering concepts such as concurrency handling, database transactions, asynchronous processing, and real-time communication.

## Features

### 👤 User Features
- User registration and secure login.
- Browse available movies and view movie details.
- Select the number of tickets and choose seats.
- Real-time seat availability updates.
- Temporary seat locking to prevent double bookings.
- Booking and payment confirmation flow.
- View personal booking history.
- Download PDF tickets.

### 🛠️ Admin Features
- Admin authentication with role-based access control.
- Admin dashboard with booking analytics.
- Monitor revenue and ticket sales.
- Manage events and view seat availability.

### ⚡ Technical Highlights
- JWT-based authentication using Spring Security.
- WebSocket communication for real-time seat updates.
- Database-level locking to handle concurrent seat reservations.
- Automatic expiration of unpaid seat reservations.
- Asynchronous booking post-processing.
- PDF ticket generation.
- REST API architecture.
- Docker-based application setup.

## 🧰 Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript, CSS |
| Backend | Java 21, Spring Boot |
| Database | PostgreSQL |
| Authentication | Spring Security, JWT |
| Real-time Communication | WebSocket, STOMP, SockJS |
| API | REST APIs |
| Testing | JUnit, Mockito, Testcontainers, Vitest |
| Containerization | Docker, Docker Compose |
| Build Tools | Maven, Vite |

## 🏗️ Project Structure

```text
snapSeat/
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   └── resources/
│   │   └── test/
│   └── Dockerfile
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── hooks/
│   └── Dockerfile
│
├── docker-compose.yml
└── README.md
```

## ⚙️ Getting Started

### Prerequisites

Make sure you have installed:

- Java 21
- Node.js and npm
- PostgreSQL
- Maven (if not using the Maven wrapper)
- Docker and Docker Compose (for containerized setup)

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd snapSeat
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Configure your PostgreSQL database and required application properties, including database credentials and JWT configuration.

Run the Spring Boot application on Windows:

```bash
.\mvnw.cmd spring-boot:run
```

Or, if Maven is installed:

```bash
mvn spring-boot:run
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at the local Vite development URL displayed in your terminal.

### 4. Docker Setup

From the project root, run:

```bash
docker compose up --build
```

This starts the configured application services using Docker Compose.

## 🧪 Testing

The project includes automated tests for both frontend and backend.

**Backend:**

```bash
cd backend
.\mvnw.cmd test
```

**Frontend:**

```bash
cd frontend
npm test
```

Use Docker for tests that require Testcontainers.

## 🔐 Security

- Password-based authentication.
- JWT token validation.
- Role-based authorization for users and administrators.
- Protected API endpoints.
- Temporary seat reservations to reduce booking conflicts.

## 📸 Screenshots

Screenshots of the application will be added here.

Suggested screenshots:
- Home page
- Movie details page
- Interactive seat selection
- Booking checkout
- My Bookings page
- Admin dashboard

## 🚀 Future Improvements

- Integration with a real payment gateway.
- Production deployment.
- Enhanced booking analytics.
- Additional movie discovery and filtering features.

## 👩‍💻 Developer

**Haripriya Burase**

B.Tech Computer Engineering Student | Full-Stack Developer

Interested in Java Backend Development, System Design, and Full-Stack Engineering.

---

⭐ If you find this project interesting, consider giving the repository a star!

**Built with Java, Spring Boot, React, and PostgreSQL.**
