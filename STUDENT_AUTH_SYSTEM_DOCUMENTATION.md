# Student Role Authentication and Account System Documentation

## Overview
This document details the authentication and account management system specifically designed for the student role in the RVU Library Management System. It covers registration, login, profile management, and student-specific functionality.

## 1. Student Registration

### Endpoint: `POST /api/auth/register/student`
Handles creation of new student accounts with validation and automatic token generation.

#### Request Body
```json
{
  "name": "string (required)",
  "email": "string (required, must be @rvu.edu.in)",
  "password": "string (required)",
  "usn": "string (required, unique)",
  "branch": "string (required)",
  "semester": "number (required, 1-8)",
  "section": "string (required)"
}
```

#### Features
- **Duplicate Prevention**: Checks for existing email and USN before registration
- **Email Validation**: Enforces @rvu.edu.in domain requirement
- **Password Security**: Automatic bcrypt hashing (12 rounds) via mongoose pre-save hook
- **USN Normalization**: Automatically converts to uppercase
- **Section Normalization**: Automatically converts to uppercase
- **Semester Validation**: Ensures value is between 1-8
- **Automatic Department Assignment**: Derives department from branch if not provided
- **Immediate Token Generation**: Returns access and refresh tokens upon successful registration (OTP disabled)
- **Refresh Token Persistence**: Stores hashed refresh token with 7-day expiry

#### Response (Success)
```json
{
  "success": true,
  "message": "Registered successfully",
  "data": {
    "accessToken": "jwt-token",
    "refreshToken": "jwt-token",
    "user": {
      "id": "mongodb-objectid",
      "name": "string",
      "email": "string",
      "role": "student",
      "usn": "string",
      "branch": "string",
      "semester": "number",
      "section": "string",
      "department": "string"
    }
  }
}
```

#### Error Responses
- `409 Conflict`: Email or USN already registered
- `400 Bad Request`: Validation errors (missing fields, invalid email format, etc.)
- `500 Internal Server Error`: Database or server errors

## 2. Student Login

### Endpoint: `POST /api/auth/login`
Authenticates student credentials and returns access tokens.

#### Request Body
```json
{
  "email": "string (required)",
  "password": "string (required)"
}
```

#### Features
- **Cross-Role Lookup**: Searches both Student and Staff collections for the email
- **Password Verification**: Uses bcrypt.compare() for secure password validation
- **Account Status Check**: Verifies `isActive` flag is true
- **Session Management**: Generates and persists refresh token with 7-day expiry
- **Role Detection**: Automatically determines if user is student or staff

#### Response (Success)
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "jwt-token",
    "refreshToken": "jwt-token",
    "user": {
      "id": "mongodb-objectid",
      "name": "string",
      "email": "string",
      "role": "student",
      "usn": "string",
      "branch": "string",
      "semester": "number",
      "section": "string",
      "department": "string"
    }
  }
}
```

#### Error Responses
- `401 Unauthorized`: Invalid credentials or inactive account
- `400 Bad Request`: Missing email or password
- `500 Internal Server Error`: Database or server errors

## 3. Student Profile Management

### Endpoints

#### GET `/api/student/profile`
Retrieves the authenticated student's profile information.

##### Response (Success)
```json
{
  "success": true,
  "message": "Profile fetched",
  "data": {
    "_id": "mongodb-objectid",
    "name": "string",
    "email": "string",
    "usn": "string",
    "branch": "string",
    "semester": "number",
    "section": "string",
    "department": "string",
    "isActive": true,
    "createdAt": "timestamp",
    "updatedAt": "timestamp"
  }
}
```

#### PATCH `/api/student/profile`
Updates specific profile fields for the authenticated student.

##### Request Body
```json
{
  "name": "string (optional)",
  "section": "string (optional)",
  "semester": "number (optional, 1-8)"
}
```

##### Features
- **Selective Updates**: Only modifies provided fields
- **Section Normalization**: Converts to uppercase
- **Semester Validation**: Ensures value is between 1-8
- **Validators**: Runs mongoose schema validators on update
- **Password Protection**: Never returns password field in response

##### Response (Success)
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "_id": "mongodb-objectid",
    "name": "string",
    "email": "string",
    "usn": "string",
    "branch": "string",
    "semester": "number",
    "section": "string",
    "department": "string",
    "isActive": true,
    "createdAt": "timestamp",
    "updatedAt": "timestamp"
  }
}
```

## 4. Student-Specific Features

### Entry Logs

#### GET `/api/student/entry-logs`
Retrieves paginated entry logs for the student.

##### Query Parameters
- `page`: Page number (default: 1)
- `limit`: Items per page (max: 100, default: 20)

##### Response Features
- Duration calculation for completed visits (in minutes)
- Pagination metadata
- Populated `recordedBy` field with staff name
- Sorted by entry time (newest first)

### Borrowed Books

#### GET `/api/student/borrowed-books`
Retrieves paginated borrowed books for the student.

##### Query Parameters
- `status`: Filter by status (optional, excludes 'all')
- `page`: Page number (default: 1)
- `limit`: Items per page (max: 100, default: 20)

##### Response Features
- Dynamic overdue calculation (without database mutation)
- Book details populated (title, author, ISBN)
- Pagination metadata
- Sorted by borrow date (newest first)

#### PATCH `/api/student/borrowed-books/:id/renew`
Renews a borrowed book for an additional 7 days.

##### Requirements
- Book must not be already returned
- Book must not be overdue (must return and pay fines first)

##### Response
Returns updated borrow record with new due date.

### Fines

#### GET `/api/student/fines`
Retrieves all unpaid fines for the student.

##### Response Features
- List of borrow records with unpaid fines (> 0 and finePaid: false)
- Book details populated for each record
- Total unpaid fine amount in INR
- Dynamic overdue calculation

### Catalogue Search

#### GET `/api/student/catalogue`
Searches and retrieves available books from the library catalogue.

##### Query Parameters
- `search`: Text to search in title, author, or ISBN
- `page`: Page number (default: 1)
- `limit`: Items per page (max: 100, default: 20)

##### Features
- Case-insensitive regex search
- Special character escaping to prevent ReDoS
- Results sorted by title alphabetically
- Pagination metadata

## 5. Authentication Utilities

### Token Management
- **Access Token**: Short-lived JWT for API authentication
- **Refresh Token**: Long-lived JWT (7 days) for obtaining new access tokens
- **Token Hashing**: Refresh tokens are hashed with SHA-256 before database storage
- **Token Verification**: Validates both JWT signature and database existence

### Password Security
- **Hashing Algorithm**: bcrypt with 12 salt rounds
- **Protection**: Password field excluded from default queries (`select: false`)
- **Update Handling**: Password hashing applied on both save and findOneAndUpdate operations

### Account Security
- **Email Enumeration Protection**: Forgot/reset password endpoints don't reveal whether email exists
- **Session Invalidation**: All refresh tokens invalidated on password reset
- **Active Status Check**: Login blocked for inactive accounts (`isActive: false`)

## 6. Data Validation & Sanitization

### Student Schema Validation
- **Email**: Required, unique, lowercase, trimmed, @rvu.edu.in domain
- **Password**: Required, minimum strength via bcrypt
- **Name**: Required, trimmed
- **USN**: Required, unique, uppercase, trimmed
- **Branch**: Required, trimmed
- **Section**: Required, uppercase, trimmed
- **Semester**: Required, number between 1-8
- **Department**: Optional, trimmed, auto-derived from branch if missing

### Input Sanitization
- **USN/Section**: Automatic uppercase conversion
- **Search Input**: Special character escaping in catalogue search to prevent ReDoS
- **Email**: Lowercase conversion before storage

## 7. Error Handling

### Standard Error Response Format
```json
{
  "success": false,
  "error": "ErrorType",
  "message": "Human-readable error description"
}
```

### Common HTTP Status Codes
- `200 OK`: Successful GET, PATCH operations
- `201 Created`: Successful registration
- `400 Bad Request`: Missing/invalid input data
- `401 Unauthorized`: Invalid credentials or expired session
- `403 Forbidden`: Insufficient permissions (handled by middleware)
- `404 Not Found`: Resource not found
- `409 Conflict`: Duplicate email/USN during registration
- `500 Internal Server Error`: Unexpected server/database errors

## 8. Middleware & Security

### Authentication Middleware
- Protects all `/api/student/*` endpoints
- Verifies JWT access token from Authorization header
- Attaches user data to `req.user` for controller access
- Validates token signature and expiration

### Rate Limiting
- Implemented via express-rate-limit (configuration in app.js)
- Prevents brute-force attacks on authentication endpoints

### CORS
- Configured to allow requests from frontend domain
- Prevents unauthorized cross-origin requests

## 9. Database Models

### Student Model (Student.js)
- **Fields**: email, password, role, name, usn, branch, semester, section, department, isActive, timestamps
- **Indexes**: Unique on email and USN
- **Hooks**: 
  - Pre-save: Hash password, derive department from branch
  - Pre-findOneAndUpdate: Hash password if being updated
- **Methods**: Inherits standard Mongoose document methods

### Refresh Token Model
- **Fields**: token (hashed), userId, role, expiresAt, timestamps
- **Purpose**: Track active sessions and enable logout functionality
- **Cleanup**: Manual deletion on logout, automatic expiration via TTL index

## 10. Implementation Notes

### Design Decisions
1. **OTP Disabled**: Current implementation skips OTP verification for faster registration/login
2. **Unified Auth Controller**: Single controller handles both student and staff authentication
3. **Role-Based Response**: Different user data returned based on role (student vs staff)
4. **Password Never Returned**: Schema configuration prevents password leakage in queries
5. **Stateless Authentication**: JWT-based with refresh token rotation for security

### Potential Improvements
1. **Re-enable OTP**: Add email/SMS verification for registration
2. **Rate Limiting Per IP**: Stricter limits on authentication endpoints
3. **Login Attempts Tracking**: Temporary locks after failed attempts
4. **Password Strength Enforcement**: Minimum complexity requirements
5. **Session Management UI**: Allow users to view and revoke active sessions

## Conclusion
The student authentication and account system provides a secure, feature-complete foundation for student users in the RVU Library Management System. It implements industry-standard security practices including proper password hashing, JWT-based authentication with refresh tokens, input validation, and protection against common vulnerabilities while offering all necessary functionality for student library interactions.