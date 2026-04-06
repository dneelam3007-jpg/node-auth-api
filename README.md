#  Node.js Authentication & User Management API

##  Project Overview
This project is a secure RESTful API built using Node.js and Express.js.  
It provides authentication and user management features such as signup, login, password update, and account deactivation.

---

##  Features
- User Signup & Login (JWT Authentication)
- Protected Routes
- Update Password
- Forgot & Reset Password via Email
- Role-based Authorization
- Soft Delete (Deactivate User Account)
- Global Error Handling

---

## Tech Stack
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT

---

## API Endpoints

### Auth Routes
- POST `/api/v1/auth/signup`
- POST `/api/v1/auth/login`

### User Routes
- PATCH `/api/v1/user/updatePassword`
- PATCH `/api/v1/user/updateMe`
- DELETE `/api/v1/user/deleteMe`

---

## 👩‍💻 Author
Neelam Dwivedi
