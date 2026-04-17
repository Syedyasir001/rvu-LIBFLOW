# Findings & Decisions

## Requirements
- Fix all ESLint errors in React Native app (5 issues)
- Fix backend ESLint configuration (needs flat config for ESLint v9)
- Fix all TypeScript errors (11 type errors)
- Ensure both `npm run lint` and `npx tsc --noEmit` pass

## Research Findings

### ESLint v9 Migration (Backend)
- ESLint 9+ requires flat config file named `eslint.config.js`
- Legacy `.eslintrc.*` files are no longer supported
- Backend package has ESLint 8.19.0 but likely needs updating or proper config

### React Native Style Issues
- `backdropFilterBlur` is NOT a valid React Native style property
- This property exists in CSS (Web) but requires `react-native-blur` library in RN
- Solution: Remove `backdropFilterBlur` from StyleSheet definitions

### SearchBar Variant Issue
- `react-native-paper` SearchBar uses `view` or `bar` variants, NOT `outlined`
- Need to change `'outlined'` to valid variant or remove the prop

### ViewShot Ref Issue
- `react-native-view-shot` ViewShot component has incompatible ref type with View
- Solution: Cast ref type or use `as any` temporarily

## Technical Decisions

| Decision | Rationale |
|----------|-----------|
| Remove `backdropFilterBlur` | Not a standard RN property, not worth adding dependency |
| Use flat ESLint config | ESLint v9 requirement, modern standard |
| Type cast for ViewShot ref | Quick fix, proper typing requires library update |

## Issues Encountered
| Issue | Resolution |
|-------|------------|
| `backdropFilterBlur` type error | Remove property from all StyleSheet definitions |
| SearchBar 'outlined' invalid | Change to valid variant or remove prop |
| ViewShot ref type mismatch | Use `as unknown as Ref<View>` casting |
| Backend ESLint no config | Create eslint.config.js flat config |

## Resources
- ESLint flat config migration: https://eslint.org/docs/latest/use/configure/migration-guide
- React Native StyleSheet: https://reactnative.dev/docs/stylesheet
- react-native-paper SearchBar: https://reactnativepaper.com/docs/components/Searchbar

## Visual/Browser Findings
- (No visual findings in this session)
