# Authentication & Authorization System

This application now includes a complete authentication and role-based authorization system powered by InstantDB.

## Features

### 🔐 Authentication
- **Magic Link Authentication**: Users sign in using email magic codes (no passwords required)
- **Automatic User Profile Creation**: New users automatically get profiles created on first sign-in
- **Persistent Sessions**: User sessions persist across browser refreshes
- **Secure Sign-out**: Clean session termination

### 👥 Role-Based Access Control
- **Two User Roles**:
  - **Admin**: Full access to all features including project creation and user management
  - **Translator**: Can view and edit translations but cannot create projects or manage users

### 🛡️ Authorization System
- **Protected Routes**: Authentication required for all features
- **Role Guards**: Components protected by role-based access controls
- **Permission Checks**: Database-level permissions enforce access rules

## User Roles & Permissions

### Admin Role
- ✅ Create new translation projects
- ✅ Delete projects
- ✅ Edit project details
- ✅ Manage user roles
- ✅ View user list
- ✅ Edit translations
- ✅ Export projects

### Translator Role
- ❌ Create new projects (Admin only)
- ❌ Delete projects (Admin only)
- ❌ Manage users (Admin only)
- ✅ View projects
- ✅ Edit translations
- ✅ Export projects

## How to Use

### First-Time Setup
1. Start the application
2. You'll see the login screen
3. Enter your email address
4. Check your email for the magic code
5. Enter the code to sign in
6. **New users are automatically assigned the "Translator" role**

### Promoting Users to Admin
1. The first user will need to be manually promoted to admin in the InstantDB dashboard, OR
2. An existing admin can promote users through the User Management interface

### Managing Users (Admin Only)
1. Sign in as an admin
2. Scroll down to the "User Management" section
3. View all registered users
4. Change user roles using the dropdown menu

## Technical Implementation

### Database Schema
```typescript
users: {
  email: string;
  name?: string;
  role: 'admin' | 'translator';
  createdAt: Date;
  updatedAt: Date;
}

projects: {
  // ... existing fields
  creator: User; // Link to the user who created the project
}
```

### Component Structure
```
app/
├── contexts/
│   └── AuthContext.tsx          # Authentication state management
├── components/
│   ├── Auth/
│   │   ├── LoginForm.tsx        # Magic code login interface
│   │   ├── UserMenu.tsx         # User avatar and logout menu
│   │   ├── UserSetup.tsx        # Automatic user profile creation
│   │   └── RoleGuard.tsx        # Role-based component protection
│   └── Admin/
│       └── UserManagement.tsx   # Admin interface for managing users
```

### Permission Rules (InstantDB)
```javascript
// Projects
projects: {
  view: "auth.email != null",
  create: "auth.role == 'admin'",
  delete: "auth.role == 'admin'",
  update: "data.creator.id == auth.id || auth.role == 'admin'"
}

// Users
users: {
  view: "auth.email != null",
  create: "auth.email != null",
  delete: "auth.role == 'admin'",
  update: "data.id == auth.id || auth.role == 'admin'"
}

// Strings & Localizations
// Allow translators to edit content but only admins to create/delete projects
```

## Security Features

1. **Database-Level Security**: All permissions enforced at the database level
2. **Component-Level Guards**: UI components protected by role checks
3. **Automatic User Creation**: New users get minimal permissions by default
4. **Session Management**: Secure authentication state management
5. **Type Safety**: TypeScript interfaces for all auth-related data

## Development Notes

- The authentication system is fully integrated with the existing InstantDB setup
- User profiles are automatically created on first sign-in with the "translator" role
- Project creators are automatically linked to projects they create
- The UI gracefully handles loading states and authentication flows
- All authentication components are reusable and can be extended

## Troubleshooting

### Common Issues
1. **Users can't sign in**: Check InstantDB app configuration and magic code settings
2. **Role changes not taking effect**: Refresh the page after role changes
3. **New users can't be promoted**: Ensure you're signed in as an admin

### Debug Information
- Check browser console for authentication errors
- Verify InstantDB app ID in `lib/instant.ts`
- Ensure InstantDB app has magic code authentication enabled
