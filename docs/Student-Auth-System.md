# Student Login & Account Creation System

## Architecture Overview

The student authentication system follows a **dual-token JWT** strategy with a **React Native frontend**, **Express.js backend**, and **MongoDB database**. The flow is: onboarding -> role selection -> auth options -> login or register -> student dashboard.

---

## 1. Frontend Auth Screens (React Native / TypeScript)

### 1.1 OnboardingScreen
**File:** `RVUlibflow/src/screens/auth/OnboardingScreen.tsx`

Displays 3 swipeable slides on first launch:
- **Slide 1:** QR scan for fast library entry/exit
- **Slide 2:** Track borrowed books and due dates
- **Slide 3:** Notifications for overdue books

**Features:**
- Skip button to bypass onboarding
- Next/Get Started navigation
- Marks onboarding complete via `authStore.completeOnboarding()` which persists to AsyncStorage (`@rvulibflow_onboarded`)
- On completion, navigates to `RoleSelection`

---

### 1.2 RoleSelectionScreen
**File:** `RVUlibflow/src/screens/auth/RoleSelectionScreen.tsx`

Animated role selection cards with spring press feedback:
- **Student card** — "View visits, borrowed books and profile"
- **Staff card** — "Manage entry/exit and borrowing records"

**Features:**
- Entry animations (fade-in + slide-up with staggered delays)
- Stores selection in `useAuthStore.setSelectedRole()`
- Navigates to `AuthOptions` with `{ role }` param

---

### 1.3 AuthOptionsScreen
**File:** `RVUlibflow/src/screens/auth/AuthOptionsScreen.tsx`

Post-role-selection screen offering two paths:
- **Login** → navigates to `Login` screen
- **Create a New Account** → navigates to `Register` screen

Role is passed via route params to both child screens.

---

### 1.4 RegisterScreen
**File:** `RVUlibflow/src/screens/auth/RegisterScreen.tsx`

Conditional registration form based on role:

| Field | Student | Staff |
|-------|---------|-------|
| Full Name | Auto-extracted from email | Manual input required |
| University Email | Yes | Yes |
| Password | Yes | Yes |
| Confirm Password | Yes | Yes |
| USN | Yes (format: `1RUA24BCA0091`) | — |
| Branch | Yes | — |
| Semester | Yes (1-8) | — |
| Section | Yes (1-5 chars) | — |

**Client-side validation:**
- Email: must end with `@rvu.edu.in`
- Password: min 8 chars, at least one uppercase, one lowercase, one digit
- Confirm password: must match password
- USN: regex `/^1RUA\d{2}[A-Za-z]{2,5}\d{3,4}$/`
- Semester: integer between 1-8
- Branch, Section: required non-empty

**Behavior:**
- Calls `authStore.register(role, data)` which delegates to `api.registerStudent()` or `api.registerStaff()`
- On success: navigates to `Login` screen with `navigation.replace('Login')`
- On error: displays error message from API

---

### 1.5 LoginScreen
**File:** `RVUlibflow/src/screens/auth/LoginScreen.tsx`

Unified login for both Student and Staff roles.

**Features:**
- Email input with university domain validation (`@rvu.edu.in`)
- Password input (secure text entry)
- Client-side validation: email format, password min 6 chars
- Auto-extracts display name from email via `extractNameFromEmail()` (e.g. `john.doe@rvu.edu.in` → `John Doe`)
- Calls `authStore.login(role, name, email, password)` which hits `POST /api/auth/login`
- Error display for invalid credentials
- **"Forgot password?"** link → navigates to `ForgotPassword` screen
- **"Don't have an account? Register"** link → navigates to `Register` screen

---

### 1.6 ForgotPasswordScreen
**File:** `RVUlibflow/src/screens/auth/ForgotPasswordScreen.tsx`

Simple email input for password reset.

**Features:**
- University email validation (`@rvu.edu.in`)
- Submits to `POST /api/auth/forgot-password`
- Success Snackbar: "If this email is registered, a reset link has been sent."
- Returns generic message to prevent email enumeration

---

## 2. Navigation Structure

### Auth Stack (`AuthStack.tsx`)
```
Onboarding → RoleSelection → AuthOptions → Register
                                        → Login
                                        → ForgotPassword
```

- `initialRouteName` is `Onboarding` if not completed, else `RoleSelection`
- All screens have `headerShown: false`

### Root Navigator (`RootNavigator.tsx`)
```
Splash (1.5s) → if !authenticated → AuthStack
              → if authenticated → StudentTabs | StaffTabs (based on role)
```

---

## 3. State Management (Zustand)

### Auth Store (`authStore.ts`)
**File:** `RVUlibflow/src/store/authStore.ts`

**State:**
| Field | Type | Description |
|-------|------|-------------|
| `isAuthenticated` | boolean | Login status |
| `userName` | string | Extracted display name |
| `userEmail` | string | User's email |
| `selectedRole` | 'student' \| 'staff' \| null | Selected role |
| `token` | string \| null | JWT access token |
| `refreshToken` | string \| null | JWT refresh token |
| `onboardingComplete` | boolean | Onboarding status |

**Actions:**
| Action | Description |
|--------|-------------|
| `initAuth()` | Restores session from AsyncStorage on app launch |
| `completeOnboarding()` | Marks onboarding as seen and persists |
| `setSelectedRole(role)` | Sets user role |
| `register(role, data)` | Calls API registration, on success navigates to Login |
| `login(role, name, email, password)` | Authenticates via API, stores tokens in AsyncStorage |
| `logout()` | Clears all stored tokens and resets state |

**AsyncStorage Keys:**
- `@rvulibflow_session` — session data (JSON)
- `@rvulibflow_onboarded` — onboarding flag
- `@rvulibflow_token` — access token
- `@rvulibflow_refresh_token` — refresh token

---

## 4. Backend API Endpoints

### 4.1 POST /api/auth/register/student
**Controller:** `authController.registerStudent()`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john.doe@rvu.edu.in",
  "password": "SecurePass1",
  "usn": "1RUA24BCA0091",
  "branch": "BCA",
  "semester": 3,
  "section": "A"
}
```

**Validation (express-validator):**
- `name`: required, 2-100 chars
- `email`: required, valid email, must match `/@rvu\.edu\.in$/`
- `password`: min 8 chars, at least one uppercase, one digit
- `usn`: required, must match `/^1RUA\d{2}[A-Za-z]{2,5}\d{3,4}$/`
- `branch`: required non-empty
- `semester`: required, integer 1-8
- `section`: required, 1-5 chars

**Process:**
1. Checks for duplicate email → 409 if exists
2. Checks for duplicate USN → 409 if exists
3. Creates `Student` document (password hashed by pre-save hook, bcrypt 12 rounds)
4. Generates JWT access token (15min) + refresh token (7 days)
5. Stores SHA-256 hashed refresh token in `RefreshToken` collection with TTL
6. Returns `201` with `{ accessToken, refreshToken, user }`

**Response (201):**
```json
{
  "success": true,
  "message": "Registered successfully",
  "data": {
    "accessToken": "<jwt>",
    "refreshToken": "<jwt>",
    "user": {
      "id": "...",
      "name": "John Doe",
      "email": "john.doe@rvu.edu.in",
      "role": "student",
      "usn": "1RUA24BCA0091",
      "branch": "BCA",
      "semester": 3,
      "section": "A",
      "department": "BCA"
    }
  }
}
```

**Error Codes:** 409 (duplicate), 422 (validation), 429 (rate limit)

---

### 4.2 POST /api/auth/login
**Controller:** `authController.login()`

**Request Body:**
```json
{
  "email": "john.doe@rvu.edu.in",
  "password": "SecurePass1"
}
```

**Validation:**
- `email`: required, valid email, must end with `@rvu.edu.in`
- `password`: required non-empty

**Process:**
1. Searches `Student` collection, then `Staff` collection for email via `findUserByEmail()`
2. Checks `isActive` flag → 401 if inactive
3. Verifies password with bcrypt.compare() → 401 if invalid
4. Generates JWT access + refresh tokens
5. Stores hashed refresh token in `RefreshToken` collection
6. Returns `200` with `{ accessToken, refreshToken, user }`

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "<jwt>",
    "refreshToken": "<jwt>",
    "user": {
      "id": "...",
      "name": "John Doe",
      "email": "john.doe@rvu.edu.in",
      "role": "student",
      "usn": "1RUA24BCA0091",
      "branch": "BCA",
      "semester": 3,
      "section": "A",
      "department": "BCA"
    }
  }
}
```

**Error Codes:** 401 (invalid credentials), 422 (validation), 429 (rate limit)

---

### 4.3 POST /api/auth/refresh-token
**Controller:** `authController.refreshToken()`

**Request Body:**
```json
{
  "refreshToken": "<jwt>"
}
```

**Process:**
1. Validates refresh token is provided
2. Hashes token with SHA-256 and checks existence in `RefreshToken` collection
3. Verifies JWT signature with `verifyRefreshToken()`
4. Deletes stored token from DB if JWT verification fails (forces re-login)
5. Issues new access token only (15-min expiry)
6. Returns `200` with new access token

**Response (200):**
```json
{
  "success": true,
  "message": "Access token refreshed",
  "data": { "accessToken": "<new_jwt>" }
}
```

---

### 4.4 POST /api/auth/logout
**Controller:** `authController.logout()`

**Request Body:**
```json
{
  "refreshToken": "<jwt>"
}
```

**Middleware:** `verifyToken` (requires valid access token)

**Process:**
1. Hashes the refresh token with SHA-256
2. Deletes matching record from `RefreshToken` collection
3. Returns `200`

---

### 4.5 POST /api/auth/forgot-password
**Controller:** `authController.forgotPassword()`

**Request Body:**
```json
{
  "email": "john.doe@rvu.edu.in"
}
```

**Process:**
1. Silently looks up user (prevents email enumeration — always returns success)
2. Returns generic message regardless of whether email exists

**Response (200):**
```json
{
  "success": true,
  "message": "If this email is registered, password reset instructions have been sent.",
  "data": {}
}
```

---

### 4.6 POST /api/auth/reset-password
**Controller:** `authController.resetPassword()`

**Request Body:**
```json
{
  "email": "john.doe@rvu.edu.in",
  "newPassword": "NewSecurePass1"
}
```

**Process:**
1. Finds user by email across Student and Staff collections
2. Hashes new password with bcrypt (12 rounds)
3. Updates password on the correct model (Student or Staff)
4. Invalidates ALL existing refresh tokens for that user (`deleteMany`)
5. Returns `200`

---

## 5. API Client (Frontend)

### API Service (`api.ts`)
**File:** `RVUlibflow/src/services/api.ts`

| Function | Method | Endpoint | Description |
|----------|--------|----------|-------------|
| `registerStudent(data)` | POST | `/auth/register/student` | Registers new student |
| `registerStaff(data)` | POST | `/auth/register/staff` | Registers new staff |
| `login(role, email, password)` | POST | `/auth/login` | Authenticates user |
| `refreshToken(token)` | POST | `/auth/refresh-token` | Refreshes access token |

**Generic `request()` function:**
- Prepends `BASE_URL` to all paths
- Adds `Authorization: Bearer <token>` header when token provided
- Throws `"Unauthorized"` on 401 responses
- Parses error messages from response body

---

## 6. Middleware & Security

### 6.1 Hybrid Rate Limiter (`authLimiter`)
- **Window:** 15 minutes
- **Max attempts:** 10 per identifier
- **Key strategy:** Email if provided, else IP address (prevents NAT blocking)
- Applies to: register, login, refresh-token, forgot-password, reset-password

### 6.2 JWT Verification (`verifyToken`)
- Extracts Bearer token from `Authorization` header
- Verifies access token with `ACCESS_TOKEN_SECRET`
- Attaches `req.user = { id, role, email }` to request
- Returns 401 for missing, expired, or invalid tokens

### 6.3 Role Guard (`roleGuard`)
- Factory function `roleGuard(...allowedRoles)`
- Checks `req.user.role` against allowed roles
- Returns 401 (not authenticated) or 403 (wrong role)
- Student routes use `roleGuard('student')`

### 6.4 Validation Middleware (`validate`)
- Collects express-validator errors
- Returns 422 with `{ field, message }` details array
- First error message is also returned as top-level `message`

### 6.5 JWT Token Configuration
| Token | Expiry | Secret Env Var |
|-------|--------|----------------|
| Access Token | 15 minutes | `ACCESS_TOKEN_SECRET` |
| Refresh Token | 7 days | `REFRESH_TOKEN_SECRET` |

### 6.6 Password Security
- **Algorithm:** bcrypt with 12 salt rounds
- **Hashing:** Mongoose pre-save hook and pre-findOneAndUpdate hook
- **Field:** `select: false` on password field (never returned in queries by default)
- **DB Storage:** Refresh tokens stored as SHA-256 hashes (not raw JWTs)

---

## 7. Database Schema — Student

**Collection:** `students`

| Field | Type | Constraints |
|-------|------|-------------|
| `email` | String | Required, unique, lowercase, `match: /@rvu\.edu\.in$/` |
| `password` | String | Required, `select: false`, bcrypt hashed |
| `role` | String | Enum: `['student']`, default: `'student'` |
| `name` | String | Required, trimmed |
| `usn` | String | Required, unique, uppercase, trimmed |
| `branch` | String | Required, trimmed |
| `semester` | Number | Required, min 1, max 8 |
| `section` | String | Required, uppercase, trimmed |
| `department` | String | Optional, auto-derived from branch via pre-save |
| `isActive` | Boolean | Default: `true` |
| `createdAt` | Date | Auto (timestamps) |
| `updatedAt` | Date | Auto (timestamps) |

**Indexes:** Unique indexes on `email` and `usn`.

---

## 8. Token Persistence

**Collection:** `refreshtokens`

| Field | Type | Description |
|-------|------|-------------|
| `token` | String | SHA-256 hash of refresh JWT, unique |
| `userId` | String | Student or Staff `_id` |
| `role` | String | `'student'` or `'staff'` |
| `expiresAt` | Date | 7 days from creation, TTL index auto-deletes |
| `createdAt` | Date | Default: `Date.now` |

**TTL Index:** `{ expiresAt: 1 }` with `expireAfterSeconds: 0` — MongoDB automatically removes expired tokens.

---

## 9. Auth Routes Summary

| Method | Path | Auth Required | Rate Limited | Validators |
|--------|------|---------------|--------------|------------|
| POST | `/api/auth/register/student` | No | Yes | `registerStudentValidators` |
| POST | `/api/auth/register/staff` | No | Yes | `registerStaffValidators` |
| POST | `/api/auth/login` | No | Yes | `loginValidators` |
| POST | `/api/auth/refresh-token` | No | Yes | Inline |
| POST | `/api/auth/logout` | Yes (verifyToken) | No | None |
| POST | `/api/auth/forgot-password` | No | Yes | `forgotPasswordValidators` |
| POST | `/api/auth/reset-password` | No | Yes | `resetPasswordValidators` |

---

## 10. Student Dashboard Features (Post-Login)

After successful login, authenticated students access these features via `StudentTabs`:

### 10.1 GET /api/student/profile
Returns the authenticated student's profile (password excluded).

### 10.2 PATCH /api/student/profile
Updates name, section, and/or semester with validation.

### 10.3 GET /api/student/entry-logs
Paginated entry/exit history with duration calculation (minutes inside library). Supports `page` and `limit` query params.

### 10.4 GET /api/student/borrowed-books
Paginated list of borrowed books with optional `status` filter (`active`, `returned`, `overdue`, `all`). Includes dynamic overdue calculation.

### 10.5 PATCH /api/student/borrowed-books/:id/renew
Extends due date by 7 days. Rejects if book is already returned or overdue.

### 10.6 GET /api/student/fines
Returns all unpaid fines with total amount (INR). Includes dynamic overdue calculation.

### 10.7 GET /api/student/catalogue
Searchable book catalogue with regex search on title, author, and ISBN. Supports `search`, `page`, and `limit` query params. Regex special characters are escaped to prevent ReDoS.

---

## 11. Complete Auth Flow Diagram

```
App Launch
    |
    v
[Splash Screen] (1.5s)
    |
    v
[Onboarding] (first launch only — 3 slides)
    |
    v
[Role Selection] → Student / Staff
    |
    v
[Auth Options] → Login | Create Account
    |                  |
    v                  v
[Login]          [Register]
    |                  |
    v                  v
POST /api/auth    POST /api/auth/register/student
/login            (or /register/staff)
    |                  |
    v                  v
JWT issued        JWT issued → Navigate to Login
    |
    v
Tokens stored in AsyncStorage
    |
    v
[Student Dashboard] or [Staff Dashboard]
```
