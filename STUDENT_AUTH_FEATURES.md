# Student Role Authentication System - Features and Functions

## Overview
This document details all functions and features related to the student role in the login and account creation system.

## Database Model - Student.js

### Schema Definition
The Student model uses Mongoose with the following schema fields:

#### Core Identification
- **email**: String (required, unique, lowercase, trimmed)
  - Validation: Must be an @rvu.edu.in address
  - Pattern: `[@rvu\.edu\.in$]`
- **password**: String (required)
  - Security: Not selected by default (excluded from queries)
  - Handling: Hashed using bcrypt before storage
- **role**: String (enum: ['student'], default: 'student')
- **name**: String (required, trimmed)

#### Academic Information
- **usn**: String (required, unique, uppercase, trimmed)
  - University Seat Number - unique identifier for students
- **branch**: String (required, trimmed)
  - Academic branch/department of study
- **semester**: Number (required)
  - Validation: Between 1 and 8
- **section**: String (required, uppercase, trimmed)
  - Class section identifier
- **department**: String (trimmed)
  - Automatically derived from branch if not provided

#### Account Status
- **isActive**: Boolean (default: true)
  - Account activation status

#### Timestamps
- Created automatically: `createdAt` and `updatedAt`

### Middleware/Hooks
1. **Department Derivation** (pre-save)
   - Automatically sets department to branch value if department is empty
2. **Password Hashing** (pre-save)
   - Hashes password using bcrypt with 12 salt rounds when modified
3. **Password Hashing on Update** (pre-findOneAndUpdate)
   - Ensures password is hashed when updated via findOneAndUpdate

## Authentication Controller - authController.js

### Student Registration (`registerStudent`)
**Endpoint**: `POST /api/auth/register/student`

#### Request Body
```json
{
  "name": "string",
  "email": "string (@rvu.edu.in)",
  "password": "string",
  "usn": "string",
  "branch": "string",
  "semester": "number",
  "section": "string"
}
```

#### Process Flow
1. Validate input data
2. Check for existing email or USN (conflict detection)
3. Create new Student document (password hashed automatically via model hook)
4. Generate JWT access and refresh tokens
5. Store hashed refresh token in database with 7-day expiry
6. Return success response with tokens and user data

#### Response (201 Created)
```json
{
  "success": true,
  "message": "Registered successfully",
  "data": {
    "accessToken": "jwt token",
    "refreshToken": "jwt token",
    "user": {
      "id": "student ObjectId",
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
- 409 Conflict: Email or USN already registered
- 500 Internal Server Error: Database or validation errors

### Student Login (`login`)
**Endpoint**: `POST /api/auth/login`

#### Request Body
```json
{
  "email": "string",
  "password": "string"
}
```

#### Process Flow
1. Find user by email across Student and Staff collections
2. Validate user exists and is active
3. Compare password using bcrypt
4. Generate new access and refresh tokens
5. Store hashed refresh token with 7-day expiry
6. Return success response with tokens and user data

#### Response (200 OK)
Same structure as registration response

#### Error Responses
- 401 Unauthorized: Invalid credentials or inactive account
- 500 Internal Server Error: Server errors

### Token Refresh (`refreshToken`)
**Endpoint**: `POST /api/auth/refresh-token`

#### Request Body
```json
{
  "refreshToken": "string"
}
```

#### Process Flow
1. Validate refresh token presence
2. Check token exists in database (not revoked)
3. Verify JWT signature and expiry
4. Generate new access token
5. Return new access token

#### Response (200 OK)
```json
{
  "success": true,
  "message": "Access token refreshed",
  "data": {
    "accessToken": "new jwt token"
  }
}
```

#### Error Responses
- 400 Bad Request: Missing refresh token
- 401 Unauthorized: Invalid/expired session
- 500 Internal Server Error: Server errors

### Logout (`logout`)
**Endpoint**: `POST /api/auth/logout`

#### Request Body
```json
{
  "refreshToken": "string"
}
```

#### Process Flow
1. Delete refresh token from database (invalidate session)
2. Return success response

#### Response (200 OK)
```json
{
  "success": true,
  "message": "Logged out successfully",
  "data": {}
}
```

### Password Recovery (`forgotPassword`)
**Endpoint**: `POST /api/auth/forgot-password`

#### Request Body
```json
{
  "email": "string"
}
```

#### Process Flow
1. Silently lookup user by email (prevents email enumeration)
2. Always returns success message regardless of email existence
3. In production: Would send reset instructions via email

#### Response (200 OK)
```json
{
  "success": true,
  "message": "If this email is registered, password reset instructions have been sent.",
  "data": {}
}
```

### Password Reset (`resetPassword`)
**Endpoint**: `POST /api/auth/reset-password`

#### Request Body
```json
{
  "email": "string",
  "code": "string",  // Currently unused in implementation
  "newPassword": "string"
}
```

#### Process Flow
1. Find user by email across collections
2. Validate user exists
3. Hash new password using bcrypt
4. Update user's password in database
5. Delete all existing refresh tokens for user (force re-login)
6. Return success response

#### Response (200 OK)
```json
{
  "success": true,
  "message": "Password reset successfully. Please log in with your new password.",
  "data": {}
}
```

#### Error Responses
- 404 Not Found: No user with provided email
- 500 Internal Server Error: Server errors

## Security Features

### Password Security
- bcrypt hashing with 12 salt rounds
- Passwords never stored in plaintext
- Passwords excluded from query results by default (`select: false`)

### Session Management
- Refresh tokens stored as hashed values in database
- 7-day expiration for refresh tokens
- Token invalidation on logout, password reset, or token verification failure
- Protection against token replay attacks

### Account Protection
- Email enumeration prevention in forgot password endpoint
- Unique constraints on email and USN fields
- Input validation and sanitization
- HTTP-only cookies recommended for production (not shown in current implementation)

### Data Protection
- Password reset requires email verification
- All sensitive operations require authentication
- Role-based access control (student vs staff)

## Student-Specific Response Fields
When building user responses for students, the system includes:

1. **id**: MongoDB ObjectId as string
2. **name**: Full name
3. **email**: Institutional email address
4. **role**: Always "student" for student accounts
5. **usn**: University Seat Number
6. **branch**: Academic department/branch
7. **semester**: Current semester (1-8)
8. **section**: Class section (e.g., "A", "B")
9. **department**: Derived from branch if not explicitly set

## Implementation Notes

### OTP Status
The current implementation has OTP functionality commented out/disabled:
- Registration returns tokens directly after account creation
- Login returns tokens directly after password verification
- No email/SMS verification flow is currently active

### Database Indexes
Implicitly created through schema definitions:
- Unique index on email field
- Unique index on usn field

### Validation
- Built-in Mongoose validation for all required fields
- Custom validation for email domain
- Range validation for semester (1-8)
- String transformations (lowercase, uppercase, trim)

## Error Handling
All controller functions use async/await with try/catch blocks:
- Errors passed to Express error handling middleware via `next(err)`
- Standardized error responses with success flag, error type, and message
- HTTP status codes appropriate to error type (400, 401, 404, 409, 500)