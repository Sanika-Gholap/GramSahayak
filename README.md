# GramSahayak – Web-Based Gram Panchayat Service Management System

GramSahayak is a web-based application designed to make Gram Panchayat services more accessible to citizens. It provides a digital platform where citizens can submit complaints, request government-related documents and track the status of their applications, reducing the need for repeated visits to the Gram Panchayat office.

## Problem Statement

In many villages, citizens need to visit Gram Panchayat offices multiple times to submit complaints, request documents and follow up on applications. Manual processes can make service access and application tracking difficult.

GramSahayak aims to simplify these processes through a centralized web-based platform.

## Key Features

### Citizen Module
- Citizen registration and login.
- Submit complaints related to roads, water supply, sanitation and other civic issues.
- Request Gram Panchayat-related documents.
- Track complaint and document request status.
- Access services through a web-based interface.

### Admin Module
- Manage citizen complaints.
- View and manage document requests.
- Update application and complaint statuses.
- Monitor submitted service requests through an administrative dashboard.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, HTML, CSS, JavaScript |
| Backend | Java, Spring Boot |
| Database | MySQL 8 |
| ORM | Spring Data JPA, Hibernate |
| Security | Spring Security, BCrypt Password Encoder |
| API | REST APIs |
| Tools | VS Code, Git, GitHub, Postman |

## System Architecture

GramSahayak follows a frontend-backend architecture.

1. The React frontend provides interfaces for citizens and administrators.
2. Users submit information through frontend forms.
3. The frontend communicates with the Spring Boot backend through REST APIs.
4. The backend processes requests and applies business logic.
5. Spring Data JPA and Hibernate handle database interactions with MySQL.
6. The frontend displays the response and updated application status.

## Backend API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/hello` | Backend connectivity check |
| API | `/api/complaints` | Complaint management |
| API | `/api/document-requests` | Document request management |

The complaint and document request APIs support the corresponding application operations.

## Database

The application uses MySQL to store application data.

Main database tables include:

- `citizens` – Citizen information.
- `complaint` – Submitted complaints and related information.
- `document_requests` – Citizen document requests.

## Project Structure

```text
GramSahayak/
│
├── backend/
│   └── src/
│       └── main/
│           ├── java/
│           │   └── com/gramsahayak/backend/
│           └── resources/
│               └── application.properties
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── index.html
│
├── .gitignore
└── README.md
```

## Running the Project Locally

### Prerequisites

- Java Development Kit (JDK)
- Node.js and npm
- MySQL Server
- An IDE such as IntelliJ IDEA or VS Code

### 1. Clone the repository

```bash
git clone https://github.com/Sanika-Gholap/GramSahayak.git
cd GramSahayak
```

### 2. Configure the database

- Start MySQL Server.
- Create the database `gramsahayak_db`.
- Configure the database connection in the backend's `application.properties`.
- Set your own local.
