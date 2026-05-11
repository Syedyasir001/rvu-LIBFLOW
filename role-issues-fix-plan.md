# Detailed Implementation Plan: Fix All Role Issues

This document provides a step-by-step guide to fix all identified issues with the student and staff roles.

---

## Overview

| Total Issues | 8 |
|--------------|---|
| Student Role | 5 |
| Staff Role | 3 |

---

## Phase 1: High Priority Fixes

### Issue #3: Inline require in refreshToken function
**File:** `backend/src/controllers/authController.js`
**Priority:** HIGH
**Complexity:** LOW

**Current Code (lines 259-264):**
```js
async function refreshToken(req, res, next) {
  try {
    // ... token validation code ...

    // ❌ PROBLEM: Inline require on every request
    const { generateTokens: genTokens } = require('../utils/jwt');
    const { accessToken } = genTokens({
      id:    decoded.id,
      role:  decoded.role,
      email: decoded.email,
    });
```

**Step 1:** Remove the inline require (lines 259-264)
```js
// DELETE these lines (259-264):
// const { generateTokens: genTokens } = require('../utils/jwt');
// const { accessToken } = genTokens({
```

**Step 2:** Use existing top-level import (line 6 already has it)
```js
// The existing import on line 6:
// const { generateTokens, verifyRefreshToken } = require('../utils/jwt');

// Change line 260-264 from:
const { generateTokens: genTokens } = require('../utils/jwt');
const { accessToken } = genTokens({...});

// To:
const { accessToken } = generateTokens({
  id:    decoded.id,
  role:  decoded.role,
  email: decoded.email,
});
```

**Verification:** Run tests to ensure token refresh still works
```bash
npm test -- --testPathPattern=authController
```

---

### Issue #7 & #8: Staff Profile Update (Validation + Controller)
**Files:** `backend/src/routes/staff.js`, `backend/src/controllers/staffController.js`
**Priority:** HIGH
**Complexity:** MEDIUM

#### Part A: Update Route Validation

**Current Code (staff.js:17-24):**
```js
router.patch(
  '/profile',
  [
    body('name').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters'),
    // ❌ MISSING: department and designation validation
  ],
  validate,
  ctrl.updateProfile
);
```

**Step 1:** Add department and designation validation
```js
router.patch(
  '/profile',
  [
    body('name').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters'),
    body('department').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Department must be 2–100 characters'),
    body('designation').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Designation must be 2–100 characters'),
  ],
  validate,
  ctrl.updateProfile
);
```

#### Part B: Update Controller Logic

**Current Code (staffController.js:31-56):**
```js
async function updateProfile(req, res, next) {
  try {
    const { name } = req.body;  // ❌ Only extracts name
    const staff = await Staff.findById(req.user.id);
    if (!staff) {
      return res.status(404).json({ success: false, error: 'Not found', message: 'Staff not found' });
    }

    const updateFields = {};
    if (name) updateFields.name = name;
    // ❌ MISSING: department and designation handling

    const updated = await Staff.findByIdAndUpdate(
      req.user.id,
      { $set: updateFields },
      { new: true, runValidators: true }
    ).select('-password');

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}
```

**Step 2:** Update controller to accept department and designation
```js
async function updateProfile(req, res, next) {
  try {
    // ✅ Extract all fields
    const { name, department, designation } = req.body;
    const staff = await Staff.findById(req.user.id);
    if (!staff) {
      return res.status(404).json({ success: false, error: 'Not found', message: 'Staff not found' });
    }

    const updateFields = {};
    if (name) updateFields.name = name;
    // ✅ Add department and designation
    if (department) updateFields.department = department;
    if (designation) updateFields.designation = designation;

    const updated = await Staff.findByIdAndUpdate(
      req.user.id,
      { $set: updateFields },
      { new: true, runValidators: true }
    ).select('-password');

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}
```

**Verification:** Test PATCH /api/staff/profile with department and designation
```bash
curl -X PATCH http://localhost:3000/api/staff/profile \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"department": "Library", "designation": "Senior Librarian"}'
```

---

## Phase 2: Medium Priority Fixes

### Issue #4: Missing branch validation in Student profile update
**File:** `backend/src/routes/student.js`
**Priority:** MEDIUM
**Complexity:** LOW

**Current Code (student.js:22-31):**
```js
router.patch(
  '/profile',
  [
    body('name').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters'),
    body('section').optional().trim().isLength({ min: 1, max: 5 }).withMessage('Section must be 1–5 characters'),
    body('semester').optional().isInt({ min: 1, max: 8 }).withMessage('Semester must be 1–8'),
    // ❌ MISSING: branch validation
  ],
  validate,
  ctrl.updateProfile
);
```

**Fix:** Add branch validation
```js
router.patch(
  '/profile',
  [
    body('name').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters'),
    body('branch').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Branch must be 2–100 characters'),
    body('section').optional().trim().isLength({ min: 1, max: 5 }).withMessage('Section must be 1–5 characters'),
    body('semester').optional().isInt({ min: 1, max: 8 }).withMessage('Semester must be 1–8'),
  ],
  validate,
  ctrl.updateProfile
);
```

---

### Issue #2: Remove unused getStudentsStub
**File:** `backend/src/routes/student.js`
**Priority:** MEDIUM
**Complexity:** LOW

**Current Code (student.js:13-16):**
```js
// GET /api/student/students (stub for frontend)
router.get('/students', ctrl.getStudentsStub || ((req, res) => {
  return res.status(200).json({ success: true, message: 'Students list', data: { students: [] } });
}));
```

**Fix:** Remove the entire route if not needed
```js
// DELETE lines 13-16
```

**Alternative:** If the endpoint is needed, implement properly:
```js
// Check if ctrl.getStudents exists
router.get('/students', ctrl.getStudents);
```

---

## Phase 3: Low Priority / Security Fixes

### Issue #5: Add immutable to Student role
**File:** `backend/src/models/Student.js`
**Priority:** LOW
**Complexity:** LOW

**Current Code (Student.js:22-26):**
```js
role: {
  type: String,
  enum: ['student'],
  default: 'student',
  // ❌ MISSING: immutable flag
},
```

**Fix:** Add immutable property
```js
role: {
  type: String,
  enum: ['student'],
  default: 'student',
  immutable: true,  // Prevents role changes after creation
},
```

---

### Issue #6: Add immutable to Staff role
**File:** `backend/src/models/Staff.js`
**Priority:** LOW
**Complexity:** LOW

**Current Code (Staff.js:22-26):**
```js
role: {
  type: String,
  enum: ['staff'],
  default: 'staff',
  // ❌ MISSING: immutable flag
},
```

**Fix:** Add immutable property
```js
role: {
  type: String,
  enum: ['staff'],
  default: 'staff',
  immutable: true,  // Prevents role changes after creation
},
```

---

### Issue #1: Document pre-save hook (Optional)
**File:** `backend/src/models/Student.js`
**Priority:** LOW
**Complexity:** NONE (Documentation only)

**Current Code (Student.js:69-74):**
```js
studentSchema.pre('save', function (next) {
  if (!this.department && this.branch) {
    this.department = this.branch;
  }
  next();
});
```

**Fix:** Add JSDoc comment
```js
/**
 * Derive department from branch if not explicitly provided.
 * This ensures backward compatibility while allowing explicit department override.
 */
studentSchema.pre('save', function (next) {
  if (!this.department && this.branch) {
    this.department = this.branch;
  }
  next();
});
```

---

## Summary Table

| # | Issue | File | Lines | Fix | Effort |
|---|-------|------|-------|-----|--------|
| 3 | Inline require | authController.js | 259-264 | Remove & use top-level import | 10 min |
| 7 | Staff profile validation | staff.js | 17-24 | Add department/designation validation | 10 min |
| 8 | Staff profile controller | staffController.js | 33-40 | Accept department/designation | 15 min |
| 4 | Student branch validation | student.js | 22-31 | Add branch validation | 5 min |
| 2 | Unused stub | student.js | 13-16 | Remove dead code | 2 min |
| 5 | Student role immutable | Student.js | 22-26 | Add immutable: true | 2 min |
| 6 | Staff role immutable | Staff.js | 22-26 | Add immutable: true | 2 min |
| 1 | Document pre-save | Student.js | 69-74 | Add JSDoc comment | 5 min |

---

## Testing Checklist

After implementing all fixes, verify:

- [ ] Token refresh works (Issue #3)
- [ ] Staff can update department via API (Issue #7, #8)
- [ ] Staff can update designation via API (Issue #7, #8)
- [ ] Student can update branch via API (Issue #4)
- [ ] Dead code removed from routes (Issue #2)
- [ ] Student role cannot be modified after creation (Issue #5)
- [ ] Staff role cannot be modified after creation (Issue #6)
- [ ] All existing tests pass

---

## Rollback Plan

If issues arise after deployment:

1. **Issue #3 (inline require):** Restore the inline require - performance impact is minimal
2. Issues #5, #6 (immutable): Remove `immutable: true` from schema - requires database migration if roles were modified
3. Issues #7, #8 (staff profile): Revert route validation and controller changes - staff will only be able to update name