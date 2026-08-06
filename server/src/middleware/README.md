# Role-Based Access Control (RBAC) Security Implementation

This document outlines the comprehensive role-based security system implemented across the server-side API routes.

## Overview

The security system implements multiple layers of protection:

1. **Authentication** - Verifies user identity via JWT tokens
2. **Role-Based Authorization** - Controls access based on user roles
3. **Company Isolation** - Ensures users can only access their company's data

## User Roles

```typescript
enum UserRole {
  super_admin = "super_admin", // Full system access
  admin = "admin", // Administrative access
  editor = "editor", // Content editing access
  user = "user", // Basic user access
  company_admin = "company_admin", // Company management access
}
```

## Middleware Components

### 1. Authentication Middleware (`authMiddleware.ts`)

- `authenticateToken`: Validates JWT tokens from headers or cookies
- Attaches authenticated user to `req.user`

### 2. Role-Based Authorization Middleware (`roleAuthMiddleware.ts`)

#### Core Functions:

- `hasAdminRights(user)`: Checks for super_admin or admin roles
- `hasCompanyAdminRights(user)`: Checks for company_admin or higher
- `canManageCompanyBilling(user)`: Checks billing management permissions

#### Middleware Factories:

- `requireRole(...roles)`: Requires specific role(s)
- `requirePermission(permissionFn)`: Custom permission checks
- `requireSameCompany`: Ensures company data isolation

#### Pre-built Middleware:

- `requireCompanyAdmin`: Company admin or higher required
- `requireBillingAccess`: Billing management permissions required
- `requireSuperAdmin`: Super admin only
- `requireAdmin`: Admin or super admin required

## Route Protection Implementation

### Payment Routes (`paymentsRoutes.ts`)

```typescript
// Public routes
GET / payments / config;
GET / payments / prices;
POST / payments / webhook;

// Protected routes (Company Admin only)
POST / payments / checkout - session[auth + billing];
GET / payments / checkout - session[auth + billing];
GET / payments / subscription[auth + billing];
POST / payments / cancel - subscription[auth + billing];
```

### Company Routes (`companiesRoutes.ts`)

```typescript
// Public routes
GET /companies/slug/:slug

// Authenticated routes
POST /companies/create             [auth]
GET /companies/:companyId          [auth + same-company]
PUT /companies/:companyId          [auth + same-company]

// Company Admin routes
...
```

### Job Routes (`jobsRoutes.ts`)

```typescript
// Public routes
GET /jobs                          [public]
GET /jobs/company/:slug            [public]
POST /jobs/:jobId/apply            [public]
GET /jobs/company/:companyId       [auth + same-company]

// Protected routes
POST /jobs/create                  [auth + same-company]
PUT /jobs/:jobId                   [auth + same-company]
GET /jobs/:jobId/applications      [auth + same-company]
DELETE /jobs/:jobId                [auth + same-company]

// Company Admin routes
...
```

### Interview Routes (`interviewRoutes.ts`)

```typescript
// Public routes (for candidates)
POST /interviews/start
PUT /interviews/:id
GET /interviews/:id
GET /interviews[auth]

// Protected routes
GET /interviews/company/:companyId [auth + same-company]
GET /interviews/evaluation/:id     [auth]

// Company-specific routes
...
```

### Candidate Routes (`candidatesRoutes.ts`)

```typescript
// All routes require authentication and company access
GET /candidates/company/:companyId [auth + same-company]
GET /candidates/:candidateId       [auth + same-company]
POST /candidates                   [auth + same-company]
PUT /candidates/:candidateId       [auth + same-company]
DELETE /candidates/:candidateId    [auth + same-company]

```

## Security Principles

### 1. Defense in Depth

- Multiple layers: Authentication → Authorization → Data Isolation
- Client-side protection backed by server-side enforcement
- Role checks at both route and controller levels

### 2. Principle of Least Privilege

- Users only get minimum necessary permissions
- Company admins can't access other companies' data
- Super admins have system-wide access

### 3. Company Data Isolation

- `requireSameCompany` middleware prevents cross-company access
- Super admins can override for system administration
- Company ID validation on all company-scoped resources

## Usage Examples

### Protecting a New Route

```typescript
// Basic authentication
router.get("/protected-route", authenticateToken, controller.method);

// Role-based protection
router.post("/admin-only", authenticateToken, requireAdmin, controller.method);

// Company admin with company isolation
router.put(
  "/company-resource/:companyId",
  authenticateToken,
  requireSameCompany,
  requireCompanyAdmin,
  controller.method
);

// Custom permission check
router.get(
  "/custom-access",
  authenticateToken,
  requirePermission((user) => user.isPaidUser),
  controller.method
);
```

### Error Responses

```typescript
// 401 Unauthorized - No valid token
{ message: "❌ Unauthorized: User not found" }

// 403 Forbidden - Insufficient permissions
{
  message: "❌ Forbidden: Insufficient permissions",
  requiredRoles: ["company_admin"],
  userRole: "user"
}

// 403 Forbidden - Wrong company
{
  message: "❌ Forbidden: You can only access resources from your own company",
  userCompanyId: "company1",
  requestedCompanyId: "company2"
}
```

## Testing Role-Based Access

### Test Cases to Implement:

1. **Authentication Tests**

   - Valid token access
   - Invalid token rejection
   - Missing token rejection

2. **Role-Based Tests**

   - Company admin accessing billing routes
   - Regular user blocked from admin routes
   - Super admin accessing any company's data

3. **Company Isolation Tests**
   - User accessing own company data (allowed)
   - User accessing other company data (blocked)
   - Super admin accessing any company (allowed)

## Security Considerations

### 1. Token Security

- JWT tokens stored in HTTP-only cookies
- Short expiration times with refresh mechanisms
- Secure transmission over HTTPS

### 2. Role Assignment

- Only first user of company gets company_admin role
- Role changes require super admin privileges
- Audit trail for role modifications

### 3. Data Validation

- Company ID validation in all requests
- User role verification on every protected route
- Input sanitization and validation

## Future Enhancements

1. **Granular Permissions**: Move from roles to permission-based system
2. **Audit Logging**: Track all access attempts and role changes
3. **Rate Limiting**: Role-based rate limits for different user types
4. **Session Management**: Enhanced session control and revocation
5. **Multi-Factor Authentication**: Additional security layer for admin roles

This security implementation ensures that:

- ✅ Only company admins can access billing features
- ✅ Users can only see their own company's data
- ✅ Public job listings remain accessible
- ✅ Administrative functions are properly protected
- ✅ System maintains data isolation between companies
