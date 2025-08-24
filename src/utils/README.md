# Utils Directory

This directory contains utility functions used throughout the application.

## Display Name Utils (`displayNameUtils.ts`)

A comprehensive utility for creating beautiful display names from various input sources, with robust fallback handling.

### Features

- **Email Parsing**: Extracts and beautifies names from email addresses
- **Multiple Format Support**: Handles camelCase, snake_case, kebab-case, and mixed case
- **Fallback Handling**: Gracefully handles null, undefined, and empty inputs
- **Number Removal**: Intelligently removes leading/trailing numbers from usernames
- **Proper Capitalization**: Ensures consistent title case formatting

### Functions

#### `beautifyDisplayName(input: string | null | undefined): string`

Main function that beautifies any input string, with special handling for email addresses.

```typescript
import { beautifyDisplayName } from './displayNameUtils';

// Email addresses
beautifyDisplayName('john.doe@example.com') // → 'John Doe'
beautifyDisplayName('JANE_SMITH@company.org') // → 'Jane Smith'
beautifyDisplayName('user123@test.co') // → 'User'

// Various name formats
beautifyDisplayName('johnDoe') // → 'John Doe'
beautifyDisplayName('JANE DOE') // → 'Jane Doe'
beautifyDisplayName('john_doe') // → 'John Doe'
beautifyDisplayName('john-doe') // → 'John Doe'

// Edge cases
beautifyDisplayName(null) // → 'Guest User'
beautifyDisplayName('') // → 'Guest User'
beautifyDisplayName('   ') // → 'Guest User'
```

#### `extractNameFromEmail(email: string): string`

Extracts and beautifies the username part from an email address.

```typescript
import { extractNameFromEmail } from './displayNameUtils';

extractNameFromEmail('john.doe@example.com') // → 'John Doe'
extractNameFromEmail('jane_smith@company.org') // → 'Jane Smith'
extractNameFromEmail('user123@test.co') // → 'User'
```

#### `beautifyName(name: string): string`

Beautifies a name string by handling various formats and applying proper capitalization.

```typescript
import { beautifyName } from './displayNameUtils';

beautifyName('johnDoe') // → 'John Doe'
beautifyName('JANE_SMITH') // → 'Jane Smith'
beautifyName('john-doe') // → 'John Doe'
beautifyName('123.john.doe') // → 'John Doe'
```

#### `isValidEmail(email: string): boolean`

Validates if a string is a valid email address.

```typescript
import { isValidEmail } from './displayNameUtils';

isValidEmail('test@example.com') // → true
isValidEmail('invalid-email') // → false
isValidEmail('') // → false
```

#### `getDisplayName(userData: object): string`

Gets the display name from various user data sources with intelligent fallback.

```typescript
import { getDisplayName } from './displayNameUtils';

const userData = {
  displayName: 'John Doe',
  name: 'Jane Smith',
  userName: 'user123',
  email: 'test@example.com',
  userId: 'user456'
};

getDisplayName(userData) // → 'John Doe' (uses first available valid field)
```

### Usage in Components

The display name utility is integrated into the AuthContext and can be used throughout the application:

```typescript
import { useAuth } from '../AuthContext';

const MyComponent = () => {
  const { displayName } = useAuth();
  
  return (
    <div>
      <h1>Welcome, {displayName}!</h1>
    </div>
  );
};
```

### Integration with AuthStore

The AuthStore provides methods to access display names:

```typescript
import { authStore } from '../core/state/stores/AuthStore';

// Get beautified display name
const displayName = authStore.getDisplayName();

// Get fallback display name
const fallbackName = authStore.getFallbackDisplayName();
```

### Examples

| Input | Output | Description |
|-------|--------|-------------|
| `john.doe@example.com` | `John Doe` | Email with dots |
| `JANE_SMITH@company.org` | `Jane Smith` | Email with underscores |
| `user123@test.co` | `User` | Email with numbers |
| `johnDoe` | `John Doe` | CamelCase |
| `JANE DOE` | `Jane Doe` | All caps |
| `john_doe` | `John Doe` | Snake case |
| `john-doe` | `John Doe` | Kebab case |
| `123.john.doe` | `John Doe` | With leading numbers |
| `null` | `Guest User` | Null input |
| `''` | `Guest User` | Empty string |

### Error Handling

All functions include comprehensive error handling:

- **Null/undefined inputs**: Return 'Guest User'
- **Empty strings**: Return 'Guest User'
- **Invalid emails**: Fall back to beautifying the raw string
- **Processing errors**: Log warnings and return 'Guest User'

This ensures the application never crashes due to display name issues and always provides a user-friendly fallback.
