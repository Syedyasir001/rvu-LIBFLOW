const validators = require('../../src/utils/validators');

describe('Validators', () => {
  describe('registerStudentValidators', () => {
    it('should export registerStudentValidators', () => {
      expect(Array.isArray(validators.registerStudentValidators)).toBe(true);
    });

    it('should have required fields', () => {
      expect(validators.registerStudentValidators.length).toBeGreaterThan(0);
    });
  });

  describe('registerStaffValidators', () => {
    it('should export registerStaffValidators', () => {
      expect(Array.isArray(validators.registerStaffValidators)).toBe(true);
    });
  });

  describe('loginValidators', () => {
    it('should export loginValidators', () => {
      expect(Array.isArray(validators.loginValidators)).toBe(true);
    });
  });
});