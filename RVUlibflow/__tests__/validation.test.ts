import { isValidUniversityEmail, extractNameFromEmail } from '../src/utils/validation';

describe('Validation Utils', () => {
  describe('isValidUniversityEmail', () => {
    it('should accept valid rvu.edu.in email', () => {
      expect(isValidUniversityEmail('user@rvu.edu.in', 'rvu.edu.in')).toBe(true);
    });

    it('should accept uppercase email', () => {
      expect(isValidUniversityEmail('USER@RVU.EDU.IN', 'rvu.edu.in')).toBe(true);
    });

    it('should reject gmail email', () => {
      expect(isValidUniversityEmail('user@gmail.com', 'rvu.edu.in')).toBe(false);
    });

    it('should reject invalid email format', () => {
      expect(isValidUniversityEmail('invalid-email', 'rvu.edu.in')).toBe(false);
    });

    it('should reject empty email', () => {
      expect(isValidUniversityEmail('', 'rvu.edu.in')).toBe(false);
    });
  });

  describe('extractNameFromEmail', () => {
    it('should extract name from email', () => {
      expect(extractNameFromEmail('john.doe@rvu.edu.in')).toBe('John Doe');
    });

    it('should handle underscores', () => {
      expect(extractNameFromEmail('john_doe@rvu.edu.in')).toBe('John Doe');
    });

    it('should handle dashes', () => {
      expect(extractNameFromEmail('john-doe@rvu.edu.in')).toBe('John Doe');
    });

    it('should handle multiple separators', () => {
      expect(extractNameFromEmail('john._.doe@rvu.edu.in')).toBe('John Doe');
    });
  });
});