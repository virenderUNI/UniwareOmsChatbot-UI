import { beautifyDisplayName, extractNameFromEmail, beautifyName, isValidEmail, getDisplayName } from './displayNameUtils';

// Test cases for the display name utilities
describe('Display Name Utils', () => {
  describe('beautifyDisplayName', () => {
    it('should handle null and undefined inputs', () => {
      expect(beautifyDisplayName(null)).toBe('Guest User');
      expect(beautifyDisplayName(undefined)).toBe('Guest User');
    });

    it('should handle empty strings', () => {
      expect(beautifyDisplayName('')).toBe('Guest User');
      expect(beautifyDisplayName('   ')).toBe('Guest User');
    });

    it('should extract and beautify names from email addresses', () => {
      expect(beautifyDisplayName('john.doe@example.com')).toBe('John Doe');
      expect(beautifyDisplayName('jane_smith@company.org')).toBe('Jane Smith');
      expect(beautifyDisplayName('user123@test.co')).toBe('User');
    });

    it('should beautify regular names', () => {
      expect(beautifyDisplayName('john')).toBe('John');
      expect(beautifyDisplayName('JANE DOE')).toBe('Jane Doe');
      expect(beautifyDisplayName('johnDoe')).toBe('John Doe');
    });
  });

  describe('extractNameFromEmail', () => {
    it('should extract username from email', () => {
      expect(extractNameFromEmail('john.doe@example.com')).toBe('John Doe');
      expect(extractNameFromEmail('jane_smith@company.org')).toBe('Jane Smith');
      expect(extractNameFromEmail('user123@test.co')).toBe('User');
    });

    it('should handle edge cases', () => {
      expect(extractNameFromEmail('@example.com')).toBe('Guest User');
      expect(extractNameFromEmail('user@')).toBe('User');
    });
  });

  describe('beautifyName', () => {
    it('should handle various name formats', () => {
      // Camel case
      expect(beautifyName('johnDoe')).toBe('John Doe');
      expect(beautifyName('JaneSmith')).toBe('Jane Smith');
      
      // Snake case
      expect(beautifyName('john_doe')).toBe('John Doe');
      expect(beautifyName('jane_smith')).toBe('Jane Smith');
      
      // Kebab case
      expect(beautifyName('john-doe')).toBe('John Doe');
      expect(beautifyName('jane-smith')).toBe('Jane Smith');
      
      // All caps
      expect(beautifyName('JOHN DOE')).toBe('John Doe');
      expect(beautifyName('JANE SMITH')).toBe('Jane Smith');
      
      // Mixed case
      expect(beautifyName('John Doe')).toBe('John Doe');
      expect(beautifyName('jane smith')).toBe('Jane Smith');
    });

    it('should handle special characters and numbers', () => {
      expect(beautifyName('123.john.doe')).toBe('John Doe');
      expect(beautifyName('john.doe.123')).toBe('John Doe');
      expect(beautifyName('user123')).toBe('User');
      expect(beautifyName('123user')).toBe('User');
    });

    it('should handle single characters', () => {
      expect(beautifyName('j')).toBe('J');
      expect(beautifyName('J')).toBe('J');
    });
  });

  describe('isValidEmail', () => {
    it('should validate correct email addresses', () => {
      expect(isValidEmail('test@example.com')).toBe(true);
      expect(isValidEmail('user.name@domain.co.uk')).toBe(true);
      expect(isValidEmail('user+tag@example.org')).toBe(true);
    });

    it('should reject invalid email addresses', () => {
      expect(isValidEmail('invalid-email')).toBe(false);
      expect(isValidEmail('@example.com')).toBe(false);
      expect(isValidEmail('user@')).toBe(false);
      expect(isValidEmail('')).toBe(false);
      expect(isValidEmail(null as any)).toBe(false);
      expect(isValidEmail(undefined as any)).toBe(false);
    });
  });

  describe('getDisplayName', () => {
    it('should return the first available valid display name', () => {
      const userData = {
        displayName: 'John Doe',
        name: 'Jane Smith',
        userName: 'user123',
        email: 'test@example.com',
        userId: 'user456'
      };
      expect(getDisplayName(userData)).toBe('John Doe');
    });

    it('should fall back to subsequent fields', () => {
      const userData = {
        displayName: null,
        name: 'Jane Smith',
        userName: 'user123',
        email: 'test@example.com',
        userId: 'user456'
      };
      expect(getDisplayName(userData)).toBe('Jane Smith');
    });

    it('should return Guest User when no valid data is available', () => {
      const userData = {
        displayName: null,
        name: null,
        userName: null,
        email: null,
        userId: null
      };
      expect(getDisplayName(userData)).toBe('Guest User');
    });
  });
});

// Example usage and expected outputs
console.log('Display Name Examples:');
console.log('john.doe@example.com ->', beautifyDisplayName('john.doe@example.com'));
console.log('JANE_SMITH@company.org ->', beautifyDisplayName('JANE_SMITH@company.org'));
console.log('user123@test.co ->', beautifyDisplayName('user123@test.co'));
console.log('johnDoe ->', beautifyDisplayName('johnDoe'));
console.log('JANE DOE ->', beautifyDisplayName('JANE DOE'));
console.log('john_doe ->', beautifyDisplayName('john_doe'));
console.log('john-doe ->', beautifyDisplayName('john-doe'));
console.log('null ->', beautifyDisplayName(null));
console.log('empty string ->', beautifyDisplayName(''));
