# Task Plan: Fix All Errors and Improvements in RVUlibflow Project

## Goal
Fix all ESLint errors, TypeScript errors, and backend ESLint configuration issues in the RVUlibflow project (React Native app + Express backend).

## Current Phase
Phase 1: Discovery & Requirements Analysis

## Phases

### Phase 1: Requirements & Discovery
- [x] Run ESLint on React Native project
- [x] Run ESLint on backend project
- [x] Run TypeScript compiler check
- [x] Document all findings in findings.md
- [ ] **Status:** in_progress

### Phase 2: Fix Backend ESLint Configuration
- [ ] Create eslint.config.js for backend (migrate from implicit ESLint v8 to v9+)
- [ ] Run ESLint and verify no backend errors
- [ ] **Status:** pending

### Phase 3: Fix React Native ESLint Errors
- [ ] Remove unused import `appColors` in App.tsx
- [ ] Remove unused import `View` in AnimatedCard.tsx
- [ ] Remove unused import `View` in CustomButton.tsx
- [ ] Remove unused variable `radius` in LoginScreen.tsx
- [ ] **Status:** pending

### Phase 4: Fix TypeScript Errors
- [ ] Fix `backdropFilterBlur` type errors (not a valid RN style property)
- [ ] Fix SearchBar variant type error in BookCatalogueScreen.tsx
- [ ] Fix ViewShot ref type mismatch in StudentQRScreen.tsx
- [ ] **Status:** pending

### Phase 5: Verification
- [ ] Run `npm run lint` successfully
- [ ] Run `npx tsc --noEmit` successfully
- [ ] Verify backend ESLint passes
- [ ] **Status:** pending

## Key Questions
1. What is the correct replacement for `backdropFilterBlur` in React Native? (Answer: Remove it - not supported, or use react-native-blur)
2. Should we use ESLint v9 flat config or legacy config for backend?

## Decisions Made
| Decision | Rationale |
|----------|-----------|
| Use flat config for ESLint v9 | Modern ESLint standard, required for ESLint 9.x |

## Errors Encountered
| Error | Attempt | Resolution |
|-------|---------|------------|
| `backdropFilterBlur` not in ViewStyle | 1 | Remove property or use react-native-blur library |
| ESLint config not found for backend | 1 | Create eslint.config.js flat config |
| ViewShot ref type mismatch | 1 | Use proper ref typing with `any` or ViewShot ref type |

## Issues Found

### ESLint Errors (Frontend - 4 errors, 1 warning)
1. `App.tsx:7` - 'appColors' defined but never used
2. `AnimatedCard.tsx:2` - 'View' defined but never used
3. `CustomButton.tsx:3` - 'View' defined but never used
4. `CustomButton.tsx:39` - Inline style warning
5. `LoginScreen.tsx:10` - 'radius' defined but never used

### Backend ESLint
1. ESLint v9 requires flat config (eslint.config.js) - no config found

### TypeScript Errors (11 errors)
1. `backdropFilterBlur` property doesn't exist in React Native style types (multiple files)
2. `BookCatalogueScreen.tsx:41` - SearchBar variant 'outlined' invalid
3. `StudentQRScreen.tsx:47` - ViewShot ref type mismatch

## Notes
- Update phase status as you progress: pending → in_progress → complete
- Re-read this plan before major decisions (attention manipulation)
- Log ALL errors - they help avoid repetition
