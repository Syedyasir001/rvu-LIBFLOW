# RVUlib Project Issues Report

**Generated:** April 15, 2026  
**Total Issues Found:** 23

---

## Critical (1)

| # | Issue | File | Line(s) |
|---|-------|------|---------|
| 1 | **Hardcoded secrets** - MongoDB URI, Twilio SID, JWT secrets exposed in `.env` file | `backend/.env` | - |

**Recommendation:** Remove `.env` from version control, add to `.gitignore`, use `.env.example` only.

---

## High (5)

| # | Issue | File | Line(s) |
|---|-------|------|---------|
| 2 | **Duplicate unreachable code** - Second `if (!entryLog)` check never reached after first return | `src/controllers/entryController.js` | 139-145 |
| 3 | **Unused variable** - `startOfDay` defined but never used in `recordExit` | `src/controllers/entryController.js` | 127-128 |
| 4 | **Missing rate limit** - `/refresh-token` endpoint not protected by `authLimiter` | `src/routes/auth.js` | 86 |
| 5 | **Version mismatch** - dotenv versions differ between root (`^17.4.0`) and backend (`^16.3.1`) package.json | `package.json`, `backend/package.json` | 18, 24 |
| 6 | **Doc mismatch** - Student CRUD endpoints documented but don't exist in routes | `PROJECT_OVERVIEW.md` | 202-212 |

---

## Medium (6)

| # | Issue | File | Line(s) |
|---|-------|------|---------|
| 7 | **Unused variable** - `startOfDay` in `getStudents` function never used | `src/controllers/staffController.js` | 149-150 |
| 8 | **Duplicate pattern** - `startOfDay` calculation duplicated in multiple controller functions | `src/controllers/entryController.js` | 54-55, 127-128 |
| 9 | **Incomplete test coverage** - No tests for success flows, OTP verification, token refresh, logout | `__tests__/` | - |
| 10 | **Missing ObjectId validation** - Invalid `bookId` causes unhandled CastError | `src/controllers/bookController.js` | 127-131 |
| 11 | **Twilio undefined credentials** - Client initialized with undefined, will crash at runtime if OTP used | `src/config/twilio.js` | 15-38 |
| 12 | **Missing env vars in .env.example** - `CORS_ORIGINS`, `RATE_LIMIT_MAX` not documented | `.env.example` | - |

---

## Low (6)

| # | Issue | File | Line(s) |
|---|-------|------|---------|
| 13 | **Race condition** - Capacity check before entry creation has timing gap allowing overflow | `src/controllers/entryController.js` | 70-79 |
| 14 | **Magic numbers** - Hardcoded values like `15m`, `7d`, `12`, `60000` scattered throughout | Multiple files | - |
| 15 | **Outdated docs** - "Current Issues" section shows items already implemented | `PROJECT_OVERVIEW.md` | 269-282 |
| 16 | **Inconsistent comments** - Mixed `//` and `/* */` styles in codebase | `src/config/cronJobs.js` | 11-14 |
| 17 | **Incomplete Swagger docs** - Entry logs, staff operations, fine management lack API docs | `src/swagger.js` | - |
| 18 | **Missing CSP headers** - Helmet used but Content Security Policy not configured | `src/app.js` | - |

---

## Minor (5)

| # | Issue | File | Line(s) |
|---|-------|------|---------|
| 19 | **Missing JSDoc** - Many controller functions lack parameter/return documentation | `src/controllers/` | - |
| 20 | **No connection options** - MongoDB missing `serverSelectionTimeoutMS`, `socketTimeoutMS`, `maxPoolSize` | `src/config/db.js` | 22-24 |
| 21 | **Large dev dependency** - mongodb-memory-server downloads ~300MB binaries | `backend/package.json` | - |
| 22 | **Test secret fallback** - Hardcoded `'test_secret'` in tests could risk production if misconfigured | `__tests__/unit/authMiddleware.test.js` | 4 |
| 23 | **ESLint ignores** - Test directory not explicitly configured in ignores | `eslint.config.js` | 4 |

---

## Summary

| Severity | Count |
|----------|-------|
| Critical | 1 |
| High | 5 |
| Medium | 6 |
| Low | 6 |
| Minor | 5 |
| **Total** | **23** |

---

## Recommended Actions

### Immediate
1. Remove `.env` from version control, add to `.gitignore`

### High Priority
2. Fix duplicate unreachable code in `entryController.js`
3. Add rate limiting to `/refresh-token` endpoint
4. Update documentation to match actual implementation
5. Unify dotenv version across packages

### Medium Priority
6. Add comprehensive test coverage for success flows
7. Add MongoDB ObjectId validation in book controller
8. Fix Twilio client initialization with proper guard
9. Document missing environment variables in `.env.example`

### Low Priority
10. Extract duplicate `startOfDay` calculation into utility function
11. Add capacity check race condition protection (atomic operations)
12. Extract magic numbers into named constants
13. Update outdated documentation sections
14. Add Swagger documentation for undocumented endpoints

### Minor
15. Add JSDoc comments to controller functions
16. Configure MongoDB connection options
17. Configure mongodb-memory-server lazy loading
18. Replace test secret fallback with explicit configuration
