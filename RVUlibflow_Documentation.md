# RVUlibflow - Technical Documentation

## Table of Contents
1. [Project Overview](#1-project-overview)
2. [Architecture](#2-architecture)
3. [Features & Functionalities](#3-features--functionalities)
4. [File Structure](#4-file-structure)
5. [Backend API Endpoints](#5-backend-api-endpoints)
6. [Data Models](#6-data-models)
7. [Technology Stack](#7-technology-stack)
8. [Environment Variables](#8-environment-variables)

---

## 1. Project Overview

**RVUlibflow** is a full-stack university library management system built for RV University. It includes:
- A React Native mobile app for students and library staff
- An Express.js backend API with MongoDB database
- OTP-based two-factor authentication via Twilio
- QR code-based entry/exit tracking system
- Book borrowing and fine management system

---

## 2. Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Mobile App (React Native)              │
│                    ┌─────────────────────────────────┐      │
│                    │         UI Layer                │      │
│                    │   (Screens, Components, Theme)   │      │
│                    └─────────────────────────────────┘      │
│                    ┌─────────────────────────────────┐      │
│                    │       Navigation Layer           │      │
│                    │  (RootNavigator, Stacks, Tabs)  │      │
│                    └─────────────────────────────────┘      │
│                    ┌─────────────────────────────────┐      │
│                    │       Services Layer            │      │
│                    │ (api.ts, libraryService.ts)     │      │
│                    └─────────────────────────────────┘      │
│                    ┌─────────────────────────────────┐      │
│                    │       State Management          │      │
│                    │         (Zustand Stores)        │      │
│                    └─────────────────────────────────┘      │
└─────────────────────────────────────────────────────────────┘
                              │ HTTP/JSON
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   Backend API (Express.js)                  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │ /api/auth   │  │ /api/books  │  │ /api/student        │ │
│  │ (JWT+OTP)   │  │ (issuance)  │  │ (CRUD)              │ │
│  └─────────────┘  └─────────────┘  └─────────────────────┘ │
│  ┌─────────────┐  ┌─────────────┐                           │
│  │ /api/staff  │  │ /api/entry  │                           │
│  │ (CRUD)      │  │ (logs)       │                           │
│  └─────────────┘  └─────────────┘                           │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    MongoDB Database                          │
│  (Students, Staff, Books, BorrowRecords, EntryLogs)         │
└─────────────────────────────────────────────────────────────┘
```

---

## 3. Features & Functionalities

### 3.1 Authentication & Security

| Feature | Description |
|---------|-------------|
| **User Registration** | Students and staff can register with email, phone, and credentials |
| **OTP Verification** | Phone number verification via Twilio OTP |
| **Login** | Email/password authentication with OTP 2FA |
| **Password Reset** | Forgot password flow with OTP verification |
| **Token Refresh** | JWT access token refresh with 7-day refresh tokens |
| **Role-Based Access** | Separate routes for students and staff |

### 3.2 Student Features

| Feature | Description |
|---------|-------------|
| **Dashboard** | Overview with borrowed books count and recent activity |
| **Book Catalogue** | Browse available books with search functionality |
| **Borrowed Books** | View current and past borrowed books |
| **Book Renewal** | Renew active (non-overdue) book borrows by 7 days |
| **Entry/Exit Logs** | View personal library entry history with duration |
| **Fines Management** | View outstanding fines in INR |
| **QR Code** | Personal QR code for library entry scanning |
| **Profile Management** | Update name, phone, section, semester |

### 3.3 Staff Features

| Feature | Description |
|---------|-------------|
| **Dashboard** | Daily statistics (students today, currently inside, overdue count) |
| **Book Management** | Issue and return books, manage inventory |
| **Student Lookup** | Search and view student details and history |
| **QR Scanner** | Scan student QR codes for entry/exit recording |
| **Entry Management** | Manual entry/exit recording |
| **Overdue Reports** | View all overdue books with student info |
| **Fine Collection** | Mark fines as paid |
| **Profile Management** | Update name and phone |

### 3.4 Library Management

| Feature | Description |
|---------|-------------|
| **Book Inventory** | Track total and available copies |
| **Borrow Records** | Full history of book issuance and returns |
| **Fine Calculation** | Automatic fine calculation at ₹5/day overdue |
| **Capacity Management** | Maximum library capacity enforcement |
| **Entry Tracking** | Time-stamped entry/exit logs with duration |

---

## 4. File Structure

```
rvulib/
│
├── PROJECT_OVERVIEW.md                    # Project overview document
├── README.md                              # Project readme
├── package.json                           # Root package.json
├── package-lock.json                      # Dependency lock file
│
├── backend/                              # Express.js Backend API
│   ├── server.js                         # Application entry point
│   ├── package.json                       # Backend dependencies
│   ├── package-lock.json                 # Backend lock file
│   ├── .env                              # Environment variables (secrets)
│   ├── .env.example                      # Environment template
│   ├── eslint.config.js                  # ESLint configuration
│   ├── jest.config.js                    # Jest test configuration
│   ├── jest.setup.js                     # Jest setup file
│   │
│   ├── __tests__/                        # Backend tests
│   │   └── unit/
│   │       ├── authMiddleware.test.js    # Auth middleware tests
│   │       ├── authController.test.js   # Auth controller tests
│   │       └── validators.test.js        # Validation tests
│   │
│   └── src/
│       ├── app.js                        # Express app configuration
│       ├── server.js                     # Server startup (duplicate entry)
│       │
│       ├── config/                       # Configuration files
│       │   ├── db.js                     # MongoDB connection
│       │   └── twilio.js                 # Twilio OTP service
│       │
│       ├── controllers/                  # Route handlers
│       │   ├── authController.js         # Authentication logic
│       │   ├── bookController.js        # Book management logic
│       │   ├── studentController.js      # Student-specific operations
│       │   ├── staffController.js       # Staff-specific operations
│       │   └── entryController.js       # Entry/exit logging logic
│       │
│       ├── middleware/                    # Express middleware
│       │   ├── auth.js                   # JWT verification
│       │   ├── roleGuard.js             # Role-based access control
│       │   └── validate.js               # Request validation
│       │
│       ├── models/                       # Mongoose schemas
│       │   ├── Book.js                  # Book schema
│       │   ├── BorrowRecord.js          # Borrow record schema
│       │   ├── EntryLog.js              # Entry log schema
│       │   ├── OTP.js                   # OTP schema
│       │   ├── RefreshToken.js          # Refresh token schema
│       │   ├── Staff.js                 # Staff schema
│       │   └── Student.js               # Student schema
│       │
│       ├── routes/                       # API route definitions
│       │   ├── auth.js                  # /api/auth routes
│       │   ├── books.js                 # /api/books routes
│       │   ├── entry.js                 # /api/entry routes
│       │   ├── staff.js                 # /api/staff routes
│       │   └── student.js               # /api/student routes
│       │
│       ├── services/                    # Business logic services
│       │   └── fineService.js          # Fine calculation service
│       │
│       ├── swagger.js                   # Swagger API documentation
│       │
│       └── utils/                       # Utility functions
│           ├── jwt.js                   # JWT token generation/verification
│           └── validators.js            # Input validation schemas
│
├── RVUlibflow/                          # React Native Mobile App
│   ├── App.tsx                          # Root React component
│   ├── index.js                        # App entry point
│   ├── package.json                    # Mobile dependencies
│   ├── tsconfig.json                   # TypeScript configuration
│   ├── babel.config.js                 # Babel configuration
│   ├── app.json                        # Expo/React Native config
│   ├── README.md                       # Mobile app readme
│   │
│   ├── eslint_output.txt               # ESLint output file
│   ├── temp.txt                        # Temporary file
│   ├── update_screen.py                # Python update script
│   │
│   ├── Gemfile                         # Ruby dependencies (iOS)
│   │
│   ├── __tests__/                     # Mobile tests
│   │   ├── App.test.tsx               # App component tests
│   │   ├── authStore.test.ts          # Auth store tests
│   │   └── validation.test.ts         # Validation tests
│   │
│   ├── android/                        # Android native files
│   │   ├── build.gradle               # Android build config
│   │   ├── settings.gradle            # Android settings
│   │   ├── gradle.properties          # Gradle properties
│   │   ├── gradlew                     # Gradle wrapper script
│   │   ├── gradlew.bat                # Gradle wrapper batch
│   │   └── gradle/
│   │       └── wrapper/
│   │           ├── gradle-wrapper.properties
│   │           ├── gradle-wrapper.jar
│   │           └── gradle-wrapper
│   │
│   └── src/                           # Source code
│       │
│       ├── components/                # Reusable UI components
│       │   ├── AnimatedCard.tsx       # Animated card component
│       │   ├── AppCard.tsx           # Application card component
│       │   ├── AppHeader.tsx         # Header component
│       │   ├── AppSplash.tsx         # Splash screen component
│       │   ├── CustomButton.tsx       # Custom button component
│       │   ├── ErrorBanner.tsx       # Error message banner
│       │   ├── InputField.tsx         # Input field component
│       │   ├── ListItem.tsx          # List item component
│       │   └── ScreenContainer.tsx   # Screen wrapper container
│       │
│       ├── screens/                   # Screen components
│       │   ├── auth/                 # Authentication screens
│       │   │   ├── ForgotPasswordScreen.tsx
│       │   │   ├── LoginScreen.tsx
│       │   │   ├── OnboardingScreen.tsx
│       │   │   └── RoleSelectionScreen.tsx
│       │   │
│       │   ├── staff/                # Staff screens
│       │   │   ├── BookManagementScreen.tsx
│       │   │   ├── EntryManagementScreen.tsx
│       │   │   ├── OverdueReportScreen.tsx
│       │   │   ├── QRScannerScreen.tsx
│       │   │   ├── StaffDashboardScreen.tsx
│       │   │   └── StudentLookupScreen.tsx
│       │   │
│       │   └── student/              # Student screens
│       │       ├── BookCatalogueScreen.tsx
│       │       ├── BorrowedBooksScreen.tsx
│       │       ├── EntryExitLogsScreen.tsx
│       │       ├── StudentDashboardScreen.tsx
│       │       ├── StudentProfileScreen.tsx
│       │       └── StudentQRScreen.tsx
│       │
│       ├── navigation/                # Navigation configuration
│       │   ├── AuthStack.tsx          # Authentication stack
│       │   ├── RootNavigator.tsx     # Root navigation
│       │   ├── StaffTabs.tsx         # Staff bottom tab navigation
│       │   └── StudentTabs.tsx        # Student bottom tab navigation
│       │
│       ├── services/                  # API services
│       │   ├── api.ts                # API request wrapper
│       │   ├── libraryService.ts     # Library operations service
│       │   ├── mockData.ts           # Mock data for testing
│       │   └── studentService.ts     # Student operations service
│       │
│       ├── store/                     # State management (Zustand)
│       │   ├── authStore.ts          # Authentication state
│       │   └── libraryStore.ts       # Library state
│       │
│       ├── theme/                     # Theming
│       │   ├── colors.ts             # Color palette
│       │   └── index.ts              # Theme configuration
│       │
│       ├── types/                     # TypeScript types
│       │   ├── models.ts             # Data model types
│       │   └── navigation.ts         # Navigation types
│       │
│       ├── constants/                # Application constants
│       │   ├── auth.ts               # Auth constants
│       │   ├── storage.ts            # Storage keys
│       │   └── theme.ts              # Theme constants
│       │
│       └── utils/                    # Utility functions
│           ├── dateTime.ts           # Date/time utilities
│           ├── security.ts           # Security utilities
│           └── validation.ts          # Validation utilities
│
├── .github/                           # GitHub configuration
│   └── workflows/
│       └── ci.yml                    # GitHub Actions CI workflow
│
├── .vscode/                          # VS Code configuration
│   └── settings.json                 # Workspace settings
│
├── .agent/                           # Agent configuration (internal)
│
├── findings.md                       # Project findings
├── logcat.txt                        # Log file
├── logcat_new.txt                    # New log file
└── progress.md                        # Project progress tracking
```

---

## 5. Backend API Endpoints

### 5.1 Authentication (`/api/auth`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/register/student` | Register new student | No |
| POST | `/register/staff` | Register new staff | No |
| POST | `/verify-phone` | Verify phone OTP | No |
| POST | `/resend-otp` | Resend OTP | No |
| POST | `/login` | Login (sends OTP) | No |
| POST | `/login/verify-otp` | Verify login OTP | No |
| POST | `/refresh-token` | Refresh access token | No |
| POST | `/logout` | Logout user | Yes |
| POST | `/forgot-password` | Request password reset | No |
| POST | `/reset-password` | Reset password | No |

### 5.2 Books (`/api/books`) - Staff Only

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | List borrow records with pagination |
| POST | `/issue` | Issue book to student |
| POST | `/:id/return` | Return book |
| GET | `/overdue` | List overdue books |
| PATCH | `/:id/fine/pay` | Mark fine as paid |

### 5.3 Students (`/api/student`) - Student Only

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/profile` | Get own profile |
| PATCH | `/profile` | Update own profile |
| GET | `/entry-logs` | Get own entry logs |
| GET | `/borrowed-books` | Get own borrowed books |
| PATCH | `/borrowed-books/:id/renew` | Renew a book |
| GET | `/fines` | Get outstanding fines |
| GET | `/catalogue` | Browse book catalogue |

### 5.4 Staff (`/api/staff`) - Staff Only

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/profile` | Get own profile |
| PATCH | `/profile` | Update own profile |
| GET | `/dashboard` | Get dashboard statistics |
| GET | `/students` | List all students |
| GET | `/students/:id` | Get student details |

### 5.5 Entry Logs (`/api/entry`) - Staff Only

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/record-entry` | Record student entry |
| POST | `/record-exit` | Record student exit |
| GET | `/logs` | Get entry logs |
| GET | `/inside` | Get currently inside students |

---

## 6. Data Models

### 6.1 Backend (Mongoose)

#### Student
```javascript
{
  email: String (unique, @rvu.edu.in),
  password: String (hashed),
  phone: String (unique, E.164 format),
  isPhoneVerified: Boolean,
  role: 'student',
  name: String,
  usn: String (unique, uppercase),
  branch: String,
  semester: Number (1-8),
  section: String,
  department: String,
  isActive: Boolean,
  timestamps: true
}
```

#### Staff
```javascript
{
  email: String (unique, @rvu.edu.in),
  password: String (hashed),
  phone: String (unique, E.164 format),
  isPhoneVerified: Boolean,
  role: 'staff',
  name: String,
  staffId: String (unique, RVU-XXX-000),
  department: String,
  designation: String,
  isActive: Boolean,
  timestamps: true
}
```

#### Book
```javascript
{
  title: String,
  author: String,
  isbn: String (unique),
  totalCopies: Number,
  availableCopies: Number,
  timestamps: true
}
```

#### BorrowRecord
```javascript
{
  studentId: ObjectId (ref: Student),
  book: ObjectId (ref: Book),
  issuedBy: ObjectId (ref: Staff),
  borrowDate: Date,
  dueDate: Date,
  returnedDate: Date,
  status: 'active' | 'returned' | 'overdue',
  fineAmount: Number,
  finePaid: Boolean,
  timestamps: true
}
```

#### EntryLog
```javascript
{
  studentId: ObjectId (ref: Student),
  entryTime: Date,
  exitTime: Date,
  recordedBy: ObjectId (ref: Staff),
  timestamps: true
}
```

#### RefreshToken
```javascript
{
  token: String (hashed),
  userId: String,
  role: String,
  expiresAt: Date
}
```

### 6.2 Mobile (TypeScript)

#### EntryLog
```typescript
interface EntryLog {
  id: string;
  studentId: string;
  studentName: string;
  date: string;
  entryTime: string;
  exitTime?: string;
}
```

#### BorrowRecord
```typescript
interface BorrowRecord {
  id: string;
  studentId: string;
  studentName: string;
  title: string;
  author?: string;
  isbn?: string;
  borrowDate: string;
  dueDate: string;
  returnedDate?: string;
  status: 'active' | 'returned' | 'overdue';
  fine?: number;
}
```

#### StudentProfile
```typescript
interface StudentProfile {
  id: string;
  name: string;
  department: string;
  year: string;
  contactNumber?: string;
}
```

#### BookItem
```typescript
interface BookItem {
  id: string;
  title: string;
  author: string;
  isbn: string;
  totalCopies: number;
  availableCopies: number;
}
```

---

## 7. Technology Stack

### 7.1 Mobile App

| Layer | Technology | Version |
|-------|------------|---------|
| Framework | React Native | 0.84.1 |
| Language | TypeScript | 5.8.3 |
| Navigation | React Navigation | 7.x |
| UI Library | React Native Paper | 5.15.0 |
| State Management | Zustand | 5.0.12 |
| Async Storage | AsyncStorage | 1.24.0 |
| QR Code | expo-camera, qrcode | 55.x, 1.5.x |
| Icons | lucide-react-native | 1.7.0 |
| Animations | react-native-reanimated | 4.3.0 |

### 7.2 Backend API

| Layer | Technology | Version |
|-------|------------|---------|
| Runtime | Node.js | 22.x |
| Framework | Express.js | 4.18.2 |
| Database | MongoDB | - |
| ODM | Mongoose | 8.0.0 |
| Authentication | JWT | 9.0.2 |
| OTP | Twilio | 4.20.0 |
| Security | Helmet, CORS | 7.1.0, 2.8.5 |
| Validation | express-validator | 7.0.1 |
| Password Hashing | bcrypt | 5.1.1 |
| Rate Limiting | express-rate-limit | 7.1.5 |

---

## 8. Environment Variables

### 8.1 Backend (.env)

```env
PORT=3000
MONGODB_URI=<mongodb_connection_string>
ACCESS_TOKEN_SECRET=<jwt_access_secret>
REFRESH_TOKEN_SECRET=<jwt_refresh_secret>
TWILIO_ACCOUNT_SID=<twilio_sid>
TWILIO_AUTH_TOKEN=<twilio_token>
TWILIO_VERIFY_SID=<verify_service_sid>
MAX_LIBRARY_CAPACITY=100
FINE_PER_DAY=5
```

### 8.2 Mobile App

```typescript
// src/services/api.ts
const BASE_URL = 'http://localhost:3000/api';
```

---

## 9. Getting Started

### 9.1 Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your values
npm run dev
```

### 9.2 Mobile App Setup

```bash
cd RVUlibflow
npm install
npm run android   # or npm run ios
```

### 9.3 First Admin/Staff Account

Create manually via MongoDB shell:
```javascript
const bcrypt = require('bcrypt');
const hash = await bcrypt.hash('YourSecurePassword123!', 12);

db.staffs.insertOne({
  name: "Head Librarian",
  email: "librarian@rvu.edu.in",
  password: hash,
  phone: "+919876543210",
  isPhoneVerified: true,
  role: "staff",
  staffId: "RVU-LIB-001",
  department: "Library",
  designation: "Librarian",
  isActive: true
});
```

---

## 10. Security Features

- **JWT Authentication**: Access tokens for API authorization
- **Refresh Token Rotation**: 7-day refresh tokens stored in DB
- **OTP 2FA**: Twilio-based phone verification
- **Password Hashing**: bcrypt with 12 salt rounds
- **Rate Limiting**: 10 requests per 15 minutes on auth endpoints
- **Input Validation**: express-validator on all inputs
- **Role-Based Access Control**: Middleware guards for routes
- **Helmet Headers**: HTTP security headers
- **CORS Configuration**: Cross-origin request control
- **Phone Number Enumeration Prevention**: Silent handling in forgot password

---

*Document generated from RVUlibflow codebase*
