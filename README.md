# Task Manager

A full-stack task management app built with Spring Boot, MySQL, and vanilla HTML/CSS/JavaScript.

## Tech Stack

- **Frontend:** HTML, CSS, JavaScript (vanilla)
- **Backend:** Java 17, Spring Boot 3, Spring Data JPA / Hibernate
- **Database:** MySQL 8

## Features

- Create, view, edit, and delete tasks
- Set task priority (Low / Medium / High) and status (To Do / In Progress / Done)
- Assign optional due dates with overdue highlighting
- Filter tasks by status or priority via server-side query params
- Dashboard summary showing live task counts by status

## Project Structure

```
├── backend/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/taskmanager/
│       │   ├── TaskManagerApplication.java
│       │   ├── controller/TaskController.java
│       │   ├── model/Task.java
│       │   ├── repository/TaskRepository.java
│       │   └── service/TaskService.java
│       └── resources/
│           └── application.properties
├── frontend/
│   ├── index.html
│   ├── css/style.css
│   └── js/app.js
├── schema.sql
└── README.md
```

## Prerequisites

- Java 17+
- Maven 3.6+
- MySQL 8+

## Setup

### 1. Database

Run the schema script to create the database and seed sample data:

```bash
mysql -u root -p < schema.sql
```

### 2. Backend

Update the database credentials in `backend/src/main/resources/application.properties`:

```properties
spring.datasource.username=your_username
spring.datasource.password=your_password
```

Then start the server:

```bash
cd backend
mvn spring-boot:run
```

The API will be available at `http://localhost:8080`.

### 3. Frontend

Open `frontend/index.html` directly in your browser. No build step required.

## API Endpoints

| Method | Endpoint          | Description                                                        |
|--------|-------------------|--------------------------------------------------------------------|
| GET    | `/api/tasks`      | List tasks — supports `?status=` and `?priority=` query filters    |
| GET    | `/api/tasks/{id}` | Get a single task by ID                                            |
| POST   | `/api/tasks`      | Create a new task                                                  |
| PUT    | `/api/tasks/{id}` | Update an existing task                                            |
| DELETE | `/api/tasks/{id}` | Delete a task                                                      |
