# RVUlibflow - Full Stack Project Overview

## Overview

**RVUlibflow** is a full-stack university library management system built for RV University. It includes a React Native mobile app for students and staff, plus an Express.js backend API.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Mobile App                              │
│                    (React Native 0.84)                       │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │ Auth Screens │  │Student Tabs │  │    Staff Tabs       │  │
│  │ (Login/OTP)  │  │ (Dashboard) │  │ (Dashboard/QR/Scan) │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
│        │                │                     │                │
│  ┌─────┴────────────────┴─────────────────────┴──────────┐ │
│  │                    Services Layer                       │ │
│  │   (api.ts, libraryService.ts, studentService.ts)         │ │
│  └───────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼ HTTP/JSON
┌─────────────────────────────────────────────────────────────┐
│                  Backend API (Express.js)                 │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────────┐  │
│  │ /api/auth    │ │ /api/books   │ │ /api/student     │  │
│  │ (JWT+OTP)    │ │ (issuance)   │ │ (CRUD)           │  │
│  └──────────────┘ └──────────────┘ └──────────────────┘  │
│  ┌──────────────┐ ┌──────────────┐                      │
│  │ /api/staff   │ │ /api/entry    │                      │
│  │ (CRUD)       │ │ (logs)        │                      │
│  └──────────────┘ └──────────────┘                      │
│        │                │                                   │
│        ▼                ▼                                   │
│  ┌─────────────────────────────────────────────┐          │
│  │              MongoDB Database                │          │
│  │  (Student, Staff, Book, BorrowRecord, etc.) │          │
│  └─────────────────────────────────────────────┘          │
└───────────���─────────────────────────────────────────────────┘
```

## Tech Stack

### Mobile App (React Native)
| Layer | Technology |
|-------|------------|
| Framework | React Native 0.84 |
| Navigation | React Navigation 7 (native-stack + bottom-tabs) |
| UI Library | React Native Paper (Material Design) |
| State Management | Zustand |
| Async Storage | AsyncStorage |
| QR Code | expo-camera, qrcode |
| Icons | react-native-vector-icons |

### Backend API
| Layer | Technology |
|-------|------------|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB (Mongoose ODM) |
| Auth | JWT + Twilio OTP |
| Security | Helmet, CORS |

## Project Structure

```
rvulib/
├── PROJECT_OVERVIEW.md
├── backend/                          # Express.js API Server
│   ├── src/
│   │   ├── config/                  # DB, Twilio, Cron
│   │   ├── controllers/            # Route handlers
│   │   ├── middleware/            # Auth, validation
│   │   ├── models/               # Mongoose schemas
│   │   ├── routes/               # API endpoints
│   │   ├── services/             # Business logic
│   │   ├── utils/               # JWT, validators
│   │   ├── app.js
│   │   └── server.js
│   ├── package.json
│   └── .env
│
├── RVUlibflow/                     # React Native Mobile App
│   ├── App.tsx                    # Root component
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   │   ├── AppSplash.tsx
│   │   │   ├── AppHeader.tsx
│   │   │   ├── AppCard.tsx
│   │   │   ├── AnimatedCard.tsx
│   │   │   ├── CustomButton.tsx
│   │   │   ├── InputField.tsx
│   │   │   ├── ScreenContainer.tsx
│   │   │   ├── ErrorBanner.tsx
│   │   │   └── ListItem.tsx
│   │   ├── screens/             # Screen components
│   │   │   ├── auth/           # Auth screens
│   │   │   │   ├── OnboardingScreen.tsx
│   │   │   │   ├── RoleSelectionScreen.tsx
│   │   │   │   ├── LoginScreen.tsx
│   │   │   │   └── ForgotPasswordScreen.tsx
│   │   │   ├── student/         # Student screens
│   │   │   │   ├── StudentDashboardScreen.tsx
│   │   │   │   ├── BookCatalogueScreen.tsx
│   │   │   │   ├── BorrowedBooksScreen.tsx
│   │   │   │   ├── StudentProfileScreen.tsx
│   │   │   │   ├── EntryExitLogsScreen.tsx
│   │   │   │   └── StudentQRScreen.tsx
│   │   │   └── staff/          # Staff screens
│   │   │       ├── StaffDashboardScreen.tsx
│   │   │       ├── BookManagementScreen.tsx
│   │   │       ├── StudentLookupScreen.tsx
│   │   │       ├── QRScannerScreen.tsx
│   │   │       ├── EntryManagementScreen.tsx
│   │   │       └── OverdueReportScreen.tsx
│   │   ├── navigation/         # Navigation config
│   │   │   ├── RootNavigator.tsx
│   │   │   ├── AuthStack.tsx
│   │   │   ├── StudentTabs.tsx
│   │   │   └── StaffTabs.tsx
│   │   ├── services/           # API services
│   │   │   ├── api.ts
│   │   │   ├── libraryService.ts
│   │   │   └── studentService.ts
│   │   ├── store/             # Zustand stores
│   │   │   ├── authStore.ts
│   │   │   └── libraryStore.ts
│   │   ├── theme/            # Theming
│   │   │   ├── colors.ts
│   │   │   └── index.ts
│   ��   ├── types/            # TypeScript types
│   │   │   ├── models.ts
│   │   │   └── navigation.ts
│   │   ├── constants/        # Constants
│   │   │   ├── theme.ts
│   │   │   ├── auth.ts
│   │   │   └── storage.ts
│   │   └── utils/            # Utilities
│   │       ├── validation.ts
│   │       ├── dateTime.ts
│   │       └── security.ts
│   ├── android/                # Android build files
│   ├── package.json
│   └── README.md
```

## App Screens

### Auth Flow
1. **OnboardingScreen** - Welcome/intro
2. **RoleSelectionScreen** - Choose student/staff
3. **LoginScreen** - Email/password login
4. **ForgotPasswordScreen** - Password reset

### Student Screens (Tab Navigation)
1. **StudentDashboardScreen** - Overview, borrowed books count
2. **BookCatalogueScreen** - Browse available books
3. **BorrowedBooksScreen** - My borrowed books
4. **EntryExitLogsScreen** - Entry/history logs
5. **StudentQRScreen** - QR code for entry
6. **StudentProfileScreen** - Profile settings

### Staff Screens (Tab Navigation)
1. **StaffDashboardScreen** - Overview, daily stats
2. **BookManagementScreen** - Add/manage books
3. **StudentLookupScreen** - Search students
4. **QRScannerScreen** - Scan QR codes
5. **EntryManagementScreen** - Manage entry logs
6. **OverdueReportScreen** - Overdue books list

## Backend API Endpoints

### Authentication (`/api/auth`)
| Method | Endpoint | Description |
|--------|---------|------------|
| POST | `/register/student` | Register student |
| POST | `/register/staff` | Register staff |
| POST | `/verify-phone` | Verify phone OTP |
| POST | `/resend-otp` | Resend OTP |
| POST | `/login` | Login (sends OTP) |
| POST | `/login/verify-otp` | Verify login OTP |
| POST | `/refresh-token` | Refresh access token |
| POST | `/logout` | Logout |
| POST | `/forgot-password` | Request password reset |
| POST | `/reset-password` | Reset password |

### Books (`/api/books`)
| Method | Endpoint | Description |
|--------|---------|------------|
| GET | `/` | List borrow records |
| POST | `/issue` | Issue book to student |
| PATCH | `/:id/return` | Return book |
| GET | `/overdue` | List overdue books |
| PATCH | `/:id/fine/pay` | Mark fine as paid |

### Students (`/api/student`)
| Method | Endpoint | Description |
|--------|---------|------------|
| GET | `/profile` | Get own profile |
| PATCH | `/profile` | Update own profile |
| GET | `/entry-logs` | Get own entry logs |
| GET | `/borrowed-books` | Get borrowed books |
| PATCH | `/borrowed-books/:id/renew` | Renew borrowed book |
| GET | `/fines` | Get outstanding fines |
| GET | `/catalogue` | Browse book catalogue |

### Staff (`/api/staff`)
| Method | Endpoint | Description |
|--------|---------|------------|
| GET | `/profile` | Get own profile |
| PATCH | `/profile` | Update own profile |
| GET | `/dashboard` | Get dashboard stats |
| GET | `/students` | List/search students |
| GET | `/students/:id` | Get student details |

### Entry Logs (`/api/entry`)
| Method | Endpoint | Description |
|--------|---------|------------|
| POST | `/record-entry` | Record student entry |
| POST | `/record-exit` | Record student exit |
| POST | `/scan-usn` | Scan USN for auto entry/exit |
| GET | `/logs` | Get entry logs |
| GET | `/inside` | Get students currently inside |
| GET | `/student/:usn` | Get student entry status |

## Data Models

### Mobile (TypeScript)
```typescript
type EntryLog = { id, studentId, studentName, date, entryTime, exitTime? }
type BorrowRecord = { id, studentId, studentName, title, author?, isbn?, borrowDate, dueDate, returnedDate?, status, fine? }
type StudentProfile = { id, name, department, year, contactNumber? }
type BookItem = { id, title, author, isbn, totalCopies, availableCopies }
```

### Backend (Mongoose)
- **Student** - name, email, password, phone, usn, branch, semester, section, department, isPhoneVerified, isActive
- **Staff** - name, email, password, phone, staffId, department, designation, role, isPhoneVerified, isActive
- **Book** - title, author, isbn, totalCopies, availableCopies, shelfLocation, category
- **BorrowRecord** - studentId, book, issuedBy, borrowDate, dueDate, returnedDate, status, fineAmount, finePaid
- **EntryLog** - studentId/staffId, entryType, timestamp
- **RefreshToken** - token, userId, role, expiresAt
- **OTP** - phone, code, purpose, expiresAt

## Security Features

- JWT-based authentication
- Refresh token rotation
- OTP 2FA via Twilio
- Role-based access control
- Rate limiting (configured)
- Helmet HTTP headers
- CORS configuration

## Environment Variables

### Backend (.env)
```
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

### Mobile (api.ts)
```typescript
const BASE_URL = 'http://localhost:3000/api';
```

## Known Limitations

| Priority | Area | Limitation |
|----------|------|------------|
| Low | Monitoring | Add error tracking (Sentry) |
| Low | Mobile | Mobile app testing coverage could be expanded |
| Low | CI/CD | GitHub Actions workflow could be enhanced |

## Getting Started

### Backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

### Mobile App
```bash
cd RVUlibflow
npm install
npm run android   # or npm run ios
```

## First Admin Account

Create manually via MongoDB shell (see `backend/server.js` lines 8-31).

## Version Info

- Mobile: React Native 0.84
- Backend: Node.js + Express 4.18
- Database: MongoDB (Mongoose 8.0)