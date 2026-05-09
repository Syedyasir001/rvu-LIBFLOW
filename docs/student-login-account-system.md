# Student Role — Login & Account Creation System

## Table of Contents

1. [System Overview](#1-system-overview)
2. [Authentication Flow (Frontend Navigation)](#2-authentication-flow-frontend-navigation)
3. [Student Account Registration](#3-student-account-registration)
4. [Student Login](#4-student-login)
5. [Token-Based Session Management](#5-token-based-session-management)
6. [Password Recovery](#6-password-recovery)
7. [Security Features](#7-security-features)
8. [Role-Based Access Control](#8-role-based-access-control)
9. [Data Models](#9-data-models)
10. [API Endpoint Reference](#10-api-endpoint-reference)
11. [State Management (Zustand Store)](#11-state-management-zustand-store)
12. [Client-Side Validation](#12-client-side-validation)
13. [Server-Side Validation](#13-server-side-validation)

---

## 1. System Overview

The student authentication system is part of **RVUlibflow**, a university library management app for RV University. It provides a full registration, login, and session management workflow with JWT-based authentication, bcrypt password hashing, role-based access control, and persistent session storage.

**Tech Stack:**

| Layer | Technology |
|-------|-----------|
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Frontend | React Native 0.84 + TypeScript |
| State Mgmt | Zustand |
| Auth | JWT (access + refresh tokens) |
| Password | bcrypt (12 salt rounds) |

---

## 2. Authentication Flow (Frontend Navigation)

The student auth flow is defined in `AuthStack.tsx` as a native stack navigator with the following screen sequence:

```
App Launch
    │
    ├── [OnboardingScreen]        (first-time only)
    │         │
    │         └── Skip / Get Started
    │
    ├── [RoleSelectionScreen]     (Student / Staff)
    │         │
    │         └── Select "Student"
    │
    ├── [AuthOptionsScreen]       (Login / Create Account)
    │         │
    │         ├── "Login"          ──→ LoginScreen
    │         └── "Create a New Account" ──→ RegisterScreen
    │
    ├── [LoginScreen]             (email + password form)
    │         │
    │         └── Success ──→ RootNavigator → StudentTabs
    │
    └── [RegisterScreen]          (student registration form)
              │
              └── Success ──→ LoginScreen
```

**Routing decision** in `RootNavigator.tsx`:
- If `isAuthenticated === false` → render `AuthStack` (all auth screens)
- If `isAuthenticated === true` → render `StudentTabs` or `StaffTabs` based on `selectedRole`
- On app launch, `initAuth()` in the Zustand store restores persisted session from AsyncStorage

---

## 3. Student Account Registration

### 3.1 Frontend — RegisterScreen (`screens/auth/RegisterScreen.tsx`)

**Form Fields** (student role):

| Field | Type | Validation | Notes |
|-------|------|-----------|-------|
| Email | email | Must end with `@rvu.edu.in` | Lowercased before submit |
| Password | password | ≥8 chars, uppercase + lowercase + digit | Matched against confirm |
| Confirm Password | password | Must match password | Client-side only |
| USN | text | Pattern: `^1RUA\d{2}[A-Za-z]{2,5}\d{3,4}$` | Uppercased, e.g. `1RUA24BCA0091` |
| Branch | text | Required | e.g. CSE, ECE |
| Semester | number | 1–8 | Parsed to integer |
| Section | text | Required, 1–5 chars | Uppercased, e.g. A, B |

**Student-specific behavior:**
- Name is automatically extracted from email via `extractNameFromEmail()` (not manually entered)
- All student-specific fields (USN, Branch, Semester, Section) are conditionally rendered when `role === 'student'`

**Registration flow:**
1. Client-side validation runs (email domain, password strength, USN format, semester range)
2. `useAuthStore.register('student', data)` is called
3. Store calls `api.ts` → `registerStudent()` → `POST /api/auth/register/student`
4. On success, navigates to `LoginScreen`
5. On error, displays error message inline

### 3.2 Backend — `registerStudent` Controller (`controllers/authController.js`)

```
POST /api/auth/register/student
Body: { name, email, password, usn, branch, semester, section }
```

**Processing steps:**
1. Checks for duplicate email in Student collection → `409 Conflict`
2. Checks for duplicate USN → `409 Conflict`
3. Creates `Student` document via Mongoose (password hash handled by pre-save hook)
4. Generates JWT access token (15 min) + refresh token (7 days) via `generateTokens(payload)`
5. SHA-256 hashes the refresh token and stores it in `RefreshToken` collection with expiry
6. Returns `201 Created` with `{ accessToken, refreshToken, user }`

**Note:** OTP verification is disabled in the current implementation — tokens are returned directly upon registration without email verification.

### 3.3 Student Model (`models/Student.js`)

```javascript
{
  email:      String (unique, lowercase, @rvu.edu.in domain only),
  password:   String (bcrypt hashed, select: false — never returned by default),
  role:       String (enum: ['student'], default: 'student' — hardcoded),
  name:       String (required, trimmed),
  usn:        String (unique, uppercase, required — e.g. 1RUA24BCA0091),
  branch:     String (required),
  semester:   Number (1–8, required),
  section:    String (uppercase, required),
  department: String (auto-derived from branch via pre-save hook),
  isActive:   Boolean (default: true),
  timestamps: true (createdAt, updatedAt)
}
```

**Pre-save hooks:**
- Hashes password with bcrypt (12 rounds) when modified
- Derives `department` from `branch` if not explicitly set
- `findOneAndUpdate` also hashes password if included in the update

---

## 4. Student Login

### 4.1 Frontend — LoginScreen (`screens/auth/LoginScreen.tsx`)

**Form Fields:**

| Field | Type | Validation |
|-------|------|-----------|
| Email | email | Must end with `@rvu.edu.in` |
| Password | password | ≥6 chars (relaxed client-side) |

**Validation rules (client-side):**
1. Email is trimmed + lowercased
2. Must end with `@rvu.edu.in` domain
3. Password must not be empty and ≥6 characters

**Login flow:**
1. `handleLogin()` validates fields
2. Extracts name from email via `extractNameFromEmail()`
3. Calls `useAuthStore.login(role, finalName, normalized, password)`
4. Store calls `api.ts` → `login()` → `POST /api/auth/login`
5. On success:
   - Saves session data to AsyncStorage (`SESSION_KEY`, `TOKEN_KEY`, `REFRESH_TOKEN_KEY`)
   - Sets Zustand state: `isAuthenticated: true`, stores tokens and user info
   - `RootNavigator` detects authentication change and renders `StudentTabs`
6. On error, displays error message

**Additional UI features:**
- "Forgot password?" link → navigates to `ForgotPasswordScreen`
- "Don't have an account? Register" → navigates to `RegisterScreen`
- Shows current selected role: "Logging in as: Student"
- Loading state with "Logging in..." label and disabled button

### 4.2 Backend — `login` Controller (`controllers/authController.js`)

```
POST /api/auth/login
Body: { email, password }
```

**Processing steps:**
1. Looks up user across **both** `Student` and `Staff` collections by email (via `findUserByEmail()`)
2. If user not found or `isActive === false` → `401 Invalid credentials`
3. Compares password with bcrypt → `401` if mismatch
4. Generates JWT access token (15m) + refresh token (7d)
5. SHA-256 hashes refresh token, stores in `RefreshToken` collection with 7-day expiry
6. Returns `200 OK` with `{ accessToken, refreshToken, user }`

**`findUserByEmail` helper:**
- First queries `Student.findOne({ email }).select('+password')`
- If not found, queries `Staff.findOne({ email }).select('+password')`
- Returns `{ user, userType }` where `userType` is `'student'` or `'staff'`

**`buildUserResponse` helper:**
- Returns role-specific user object (excludes password)
- Student response includes: `id, name, email, role, usn, branch, semester, section, department`

---

## 5. Token-Based Session Management

### 5.1 JWT Token Generation (`utils/jwt.js`)

| Token | Secret Env Var | Expiry | Usage |
|-------|---------------|--------|-------|
| Access Token | `ACCESS_TOKEN_SECRET` | 15 minutes | Authorizes API requests |
| Refresh Token | `REFRESH_TOKEN_SECRET` | 7 days | Obtains new access tokens |

**Payload structure:** `{ id, role, email }`

### 5.2 Token Refresh

```
POST /api/auth/refresh-token
Body: { refreshToken }
```

1. Validates refresh token exists in DB (SHA-256 hashed lookup)
2. Verifies refresh token JWT signature
3. If invalid/expired → deletes stored token, returns `401 Session expired`
4. Generates **new access token only** (no token rotation — old refresh token remains valid)
5. Returns `{ accessToken }`

### 5.3 Session Persistence (Frontend)

AsyncStorage keys used:
- `@rvulibflow_session` — JSON with `{ isAuthenticated, userName, userEmail, selectedRole, token, refreshToken }`
- `@rvulibflow_token` — Access token (separate for quick access)
- `@rvulibflow_refresh_token` — Refresh token
- `@rvulibflow_onboarded` — Boolean flag for onboarding completion

**`initAuth()` on app launch:**
- Restores all persisted keys
- If session data exists, rehydrates Zustand state
- Sets `onboardingComplete` flag to skip OnboardingScreen on subsequent launches

### 5.4 Logout

```
POST /api/auth/logout  (requires Bearer token)
Body: { refreshToken }
```

1. Backend: Deletes the refresh token from `RefreshToken` collection
2. Frontend: Removes all session data from AsyncStorage (`SESSION_KEY`, `TOKEN_KEY`, `REFRESH_TOKEN_KEY`)
3. Zustand state reset: `isAuthenticated: false`, tokens cleared
4. `RootNavigator` detects and re-renders `AuthStack`

---

## 6. Password Recovery

### 6.1 Forgot Password Request

```
POST /api/auth/forgot-password
Body: { email }
```

- Rate-limited (10/15 min)
- Silently looks up email to prevent enumeration
- Always returns `200 OK` with same message: *"If this email is registered, password reset instructions have been sent."*
- Currently returns a generic success message (actual email sending is not implemented)

### 6.2 Reset Password

```
POST /api/auth/reset-password
Body: { email, code, newPassword }
```

- Finds user by email (both Student and Staff collections)
- Hashes `newPassword` with bcrypt (12 rounds)
- Updates password on the user document
- Invalidates all existing refresh tokens for that user (`deleteMany`)
- Returns success message

---

## 7. Security Features

| Feature | Implementation | Details |
|---------|---------------|---------|
| Password Hashing | bcrypt | 12 salt rounds in Student model pre-save hook |
| JWT Access Tokens | jsonwebtoken | 15-minute expiry, separate secret |
| JWT Refresh Tokens | jsonwebtoken | 7-day expiry, separate secret, stored SHA-256 hashed |
| Rate Limiting | express-rate-limit | 10 requests per 15 min per email/IP |
| Input Validation | express-validator | All fields validated with regex and type checks |
| Role Guard | Custom middleware | 403 Forbidden for unauthorized roles |
| Email Domain Restriction | Server + Client | Must end with `@rvu.edu.in` |
| USN Pattern | Strict regex | `^1RUA\d{2}[A-Za-z]{2,5}\d{3,4}$` |
| Password Policy | Server + Client | ≥8 chars, uppercase + lowercase + digit |
| Helmet | HTTP headers | Security headers via `helmet` middleware |
| CORS | Configurable | Allowed origins in env config |
| Body Size Limit | 10kb | express.json({ limit: '10kb' }) |
| Phone Enumeration Prevention | Silent response | Forgot-password always returns same message |
| Refresh Token Revocation | DB deletion | Logout deletes stored token |

---

## 8. Role-Based Access Control

### 8.1 Middleware Chain

For protected student routes, the middleware chain is:

```
Request → verifyToken → roleGuard('student') → Route Handler
```

### 8.2 `verifyToken` Middleware (`middleware/auth.js`)

1. Extracts `Bearer <token>` from `Authorization` header
2. Verifies JWT access token using `ACCESS_TOKEN_SECRET`
3. Attaches `{ id, role, email }` to `req.user`
4. Returns `401` if token missing, expired, or invalid

### 8.3 `roleGuard` Middleware (`middleware/roleGuard.js`)

- Factory function: `roleGuard(...allowedRoles)` 
- Checks `req.user.role` against allowed roles
- Returns `403 Forbidden` with role-specific error message if not authorized
- Usage: `roleGuard('student')`, `roleGuard('staff')`, `roleGuard('student', 'staff')`

### 8.4 Route Protection

**Auth routes** (`/api/auth`): Public (no role guard), rate-limited
- Registration, login, refresh token, forgot/reset password

**Logout**: Protected but role-agnostic (any authenticated user)

**Student routes** (`/api/student`): `verifyToken + roleGuard('student')`
- Profile CRUD, entry logs, borrowed books, renewals, fines, catalogue

---

## 9. Data Models

### 9.1 Student Schema

| Field | Type | Constraints |
|-------|------|------------|
| `email` | String | unique, lowercase, @rvu.edu.in, required |
| `password` | String | bcrypt hashed, `select: false`, required |
| `role` | String | enum: `['student']`, default: `'student'` |
| `name` | String | required, trimmed |
| `usn` | String | unique, uppercase, required |
| `branch` | String | required |
| `semester` | Number | min 1, max 8, required |
| `section` | String | uppercase, required |
| `department` | String | auto-derived from branch |
| `isActive` | Boolean | default: `true` |
| `createdAt` | Date | auto (timestamps) |
| `updatedAt` | Date | auto (timestamps) |

### 9.2 RefreshToken Schema

| Field | Type | Constraints |
|-------|------|------------|
| `token` | String | SHA-256 hash, unique, required |
| `userId` | String | Student or Staff _id |
| `role` | String | enum: `['student', 'staff']` |
| `expiresAt` | Date | TTL index (auto-delete expired docs) |
| `createdAt` | Date | auto |

---

## 10. API Endpoint Reference

### Authentication Endpoints (Rate Limited: 10/15 min)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register/student` | No | Register new student |
| POST | `/api/auth/register/staff` | No | Register new staff |
| POST | `/api/auth/login` | No | Login (email + password) |
| POST | `/api/auth/refresh-token` | No | Refresh access token |
| POST | `/api/auth/logout` | JWT | Logout (revokes refresh token) |
| POST | `/api/auth/forgot-password` | No | Request password reset |
| POST | `/api/auth/reset-password` | No | Reset password with code |

### Student Protected Endpoints (JWT + roleGuard 'student')

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/student/profile` | Get own profile |
| PATCH | `/api/student/profile` | Update profile (name, section, semester) |
| GET | `/api/student/entry-logs` | Get entry/exit logs (paginated) |
| GET | `/api/student/borrowed-books` | Get borrowed books (filterable, paginated) |
| PATCH | `/api/student/borrowed-books/:id/renew` | Renew a book (+7 days) |
| GET | `/api/student/fines` | Get outstanding fines |
| GET | `/api/student/catalogue` | Browse/search book catalogue |

---

## 11. State Management (Zustand Store)

### `authStore.ts`

**State Properties:**

| Property | Type | Default |
|----------|------|---------|
| `isAuthenticated` | boolean | `false` |
| `userName` | string | `''` |
| `userEmail` | string | `''` |
| `selectedRole` | `'student' \| 'staff' \| null` | `null` |
| `token` | string \| null | `null` |
| `refreshToken` | string \| null | `null` |
| `onboardingComplete` | boolean | `false` |

**Actions:**

| Action | Parameters | Behavior |
|--------|-----------|----------|
| `initAuth()` | none | Restores session from AsyncStorage |
| `completeOnboarding()` | none | Persists `@rvulibflow_onboarded` flag |
| `setSelectedRole(role)` | `'student' \| 'staff'` | Sets role for navigation |
| `register(role, data)` | role + form data | Calls API, navigates to Login on success |
| `login(role, name, email, password)` | credentials | Calls API, persists session to AsyncStorage |
| `logout()` | none | Clears AsyncStorage, resets state |

**Session persistence** writes to AsyncStorage after login:
- `@rvulibflow_session`: Full session JSON
- `@rvulibflow_token`: Access token
- `@rvulibflow_refresh_token`: Refresh token

---

## 12. Client-Side Validation

### `validation.ts`

| Function | Rule |
|----------|------|
| `isValidUniversityEmail(email, domain)` | Ends with `@rvu.edu.in`, valid email format |
| `extractNameFromEmail(email)` | Converts `firstname.lastname@rvu.edu.in` → `Firstname Lastname` |
| `isValidPassword(password)` | ≥8 chars, has lowercase, uppercase, digit |
| `isValidUSN(usn)` | Pattern: `^1RUA\d{2}[A-Za-z]{2,5}\d{3,4}$` |

### RegisterScreen Validations

- Email: required, valid format, `@rvu.edu.in` domain
- Password: required, ≥8 chars, uppercase + lowercase + digit
- Confirm password: must match password
- Name: required for staff (auto-extracted for students)
- USN (student only): required, valid pattern
- Branch (student only): required
- Semester (student only): required, 1–8
- Section (student only): required

### LoginScreen Validations

- Email: required, valid format, `@rvu.edu.in` domain
- Password: required, ≥6 chars

---

## 13. Server-Side Validation

### `validators.js` — `registerStudentValidators`

| Field | Validation |
|-------|-----------|
| `name` | Trimmed, 2–100 chars |
| `email` | Trimmed, valid email, `@rvu.edu.in` domain |
| `password` | ≥8 chars, uppercase + digit required |
| `usn` | Trimmed, pattern `^1RUA\d{2}[A-Za-z]{2,5}\d{3,4}$` |
| `branch` | Trimmed, required |
| `semester` | Integer, 1–8 |
| `section` | Trimmed, 1–5 chars |

### `loginValidators`

- `email`: trimmed, valid email, `@rvu.edu.in` domain
- `password`: required (no strength check for login)
