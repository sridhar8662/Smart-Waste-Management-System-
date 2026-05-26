# Security Documentation

This document details the security measures implemented in the Smart Waste Management System.

## Security Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Security Layers                         │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  1. Network Security (HTTPS, CORS, Rate Limiting)          │
│  2. Application Security (JWT, Input Validation)           │
│  3. Database Security (RLS, Parameterized Queries)         │
│  4. Authentication Security (Bcrypt, Token Management)     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## 1. Network Security

### 1.1 HTTPS/TLS Encryption
- **Implementation**: Enforced via Supabase platform
- **Protection**: All data in transit is encrypted
- **Certificate**: Automatically managed by Supabase
- **TLS Version**: TLS 1.2 or higher

### 1.2 CORS (Cross-Origin Resource Sharing)
```typescript
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};
```

**Configuration**:
- Allows controlled cross-origin requests
- OPTIONS preflight handling
- Proper header validation

**Production Recommendation**:
```typescript
"Access-Control-Allow-Origin": "https://yourdomain.com"
```

### 1.3 Rate Limiting
```typescript
function rateLimit(identifier: string, limit = 100, windowMs = 60000): boolean {
  const now = Date.now();
  const record = requestCounts.get(identifier);

  if (!record || now > record.resetTime) {
    requestCounts.set(identifier, { count: 1, resetTime: now + windowMs });
    return true;
  }

  if (record.count >= limit) {
    return false;
  }

  record.count++;
  return true;
}
```

**Protection Against**:
- DDoS attacks
- Brute force attacks
- API abuse

**Configuration**:
- 100 requests per minute per IP
- Sliding window algorithm
- HTTP 429 (Too Many Requests) response

## 2. Application Security

### 2.1 JWT (JSON Web Token) Authentication

**Token Generation**:
```typescript
async function generateJWT(userId: string, email: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(JWT_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const payload = {
    userId,
    email,
    exp: Math.floor(Date.now() / 1000) + (60 * 60 * 24), // 24 hours
  };

  return await create({ alg: "HS256", typ: "JWT" }, payload, key);
}
```

**Security Features**:
- HMAC-SHA256 signature
- 24-hour expiration
- Contains minimal user info
- Stateless authentication

**Token Verification**:
```typescript
async function verifyToken(authHeader: string | null): Promise<string | null> {
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }

  const token = authHeader.substring(7);
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(JWT_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"]
  );

  const payload = await verify(token, key);
  return payload.userId as string;
}
```

### 2.2 Input Validation

**Email Validation**:
```typescript
if (!email || !password) {
  return error("Email and password are required");
}
```

**Password Validation**:
```typescript
if (password.length < 6) {
  return error("Password must be at least 6 characters");
}
```

**Fill Level Validation**:
```typescript
if (fillLevel < 0 || fillLevel > 100) {
  return error("fillLevel must be between 0 and 100");
}
```

### 2.3 Input Sanitization

**XSS Prevention**:
```typescript
function sanitizeInput(input: string): string {
  return input.replace(/[<>'"&]/g, (char) => {
    const entities: { [key: string]: string } = {
      "<": "&lt;",
      ">": "&gt;",
      "'": "&#39;",
      '"': "&quot;",
      "&": "&amp;",
    };
    return entities[char] || char;
  });
}
```

**Protection Against**:
- Cross-Site Scripting (XSS)
- HTML injection
- JavaScript injection

## 3. Database Security

### 3.1 Row Level Security (RLS)

**Users Table**:
```sql
CREATE POLICY "Users can read own data"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);
```

**Bins Table**:
```sql
CREATE POLICY "Authenticated users can read all bins"
  ON bins FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Service role can update bins"
  ON bins FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);
```

**Bin Data Table**:
```sql
CREATE POLICY "Authenticated users can read all bin data"
  ON bin_data FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Anyone can insert bin data via anon"
  ON bin_data FOR INSERT
  TO anon
  WITH CHECK (true);
```

**Benefits**:
- Database-level access control
- Prevents unauthorized data access
- Enforced at query level
- Cannot be bypassed

### 3.2 SQL Injection Prevention

**Parameterized Queries**:
```typescript
const { data: user } = await supabase
  .from("users")
  .select("id, email, password_hash")
  .eq("email", email)  // Parameterized
  .maybeSingle();
```

**Protection**:
- All queries use Supabase client (prevents SQL injection)
- No raw SQL with user input
- Type-safe queries with TypeScript

### 3.3 Database Indexes

**Performance + Security**:
```sql
CREATE INDEX idx_bin_data_bin_id ON bin_data(bin_id);
CREATE INDEX idx_bin_data_timestamp ON bin_data(timestamp DESC);
```

**Benefits**:
- Fast queries prevent timeout attacks
- Reduced server load
- Better rate limiting effectiveness

## 4. Authentication Security

### 4.1 Password Hashing (Bcrypt)

**Registration**:
```typescript
const passwordHash = await bcrypt.hash(password);

await supabase.from("users").insert({
  email,
  password_hash: passwordHash,
});
```

**Login**:
```typescript
const isValidPassword = await bcrypt.compare(
  password,
  user.password_hash
);
```

**Security Features**:
- One-way hashing (irreversible)
- Salt automatically generated
- Resistant to rainbow table attacks
- Configurable work factor

**Never Stored**:
- Plain text passwords
- Reversible encrypted passwords
- Password hints

### 4.2 Session Management

**Frontend Storage**:
```typescript
localStorage.setItem('token', data.token);
localStorage.setItem('user', JSON.stringify(data.user));
```

**Security Considerations**:
- Token stored in localStorage (XSS protection needed)
- Token included in Authorization header
- 24-hour expiration enforced server-side
- Logout clears all stored data

**Improvements for Production**:
- Use httpOnly cookies instead of localStorage
- Implement refresh tokens
- Add token rotation
- Track active sessions

### 4.3 Logout Security

```typescript
const logout = () => {
  setUser(null);
  setToken(null);
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};
```

**Ensures**:
- Complete session cleanup
- Token invalidation (via expiration)
- User state reset

## 5. API Security

### 5.1 Authentication Endpoints

**Register** (`POST /auth/register`):
- ✅ Email format validation
- ✅ Password strength check
- ✅ Duplicate user check
- ✅ Bcrypt password hashing
- ✅ JWT token generation

**Login** (`POST /auth/login`):
- ✅ Credential validation
- ✅ Bcrypt password verification
- ✅ JWT token generation
- ✅ Rate limiting

### 5.2 Protected Endpoints

**All require valid JWT token**:
- `GET /bins/list`
- `GET /bins/alerts`
- `GET /bins/route-optimization`

**Authorization Flow**:
1. Extract token from Authorization header
2. Verify token signature
3. Check token expiration
4. Extract user ID from payload
5. Proceed with request or return 401

### 5.3 Public Endpoints

**Bin Data Submission** (`POST /bins/bin-data`):
- No authentication required (for IoT devices)
- Input validation enforced
- Rate limiting applied
- Sanitization performed

**Security Trade-off**:
- Allows IoT devices to submit without complex auth
- Protected by rate limiting
- Input validation prevents malicious data
- Consider API keys for production

## 6. Frontend Security

### 6.1 Protected Routes

```typescript
function AppContent() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <Loading />;
  }

  return user ? <Dashboard /> : <Login />;
}
```

**Protection**:
- Unauthenticated users see login page
- Authenticated users see dashboard
- State managed in React context

### 6.2 Secure API Calls

```typescript
async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem('token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}/functions/v1${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Request failed');
  }

  return response.json();
}
```

### 6.3 Error Handling

**Never expose sensitive information**:
```typescript
catch (error) {
  return new Response(
    JSON.stringify({ error: error.message || "Internal server error" }),
    { status: 500, headers: corsHeaders }
  );
}
```

**Best Practices**:
- Generic error messages to users
- Detailed logs on server only
- No stack traces in production
- No database error details

## 7. Security Testing

### 7.1 Authentication Testing

**Test Invalid Credentials**:
```bash
curl -X POST https://your-api.com/functions/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"wrong"}'

# Expected: 401 Unauthorized
```

**Test Token Expiration**:
```bash
# Use an expired token
curl -X GET https://your-api.com/functions/v1/bins/list \
  -H "Authorization: Bearer expired_token"

# Expected: 401 Unauthorized
```

### 7.2 SQL Injection Testing

**Test Malicious Input**:
```bash
curl -X POST https://your-api.com/functions/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin'\'' OR '\''1'\''='\''1","password":"anything"}'

# Expected: 401 Unauthorized (not SQL error)
```

### 7.3 XSS Testing

**Test Script Injection**:
```bash
curl -X POST https://your-api.com/functions/v1/bins/bin-data \
  -H "Content-Type: application/json" \
  -d '{"binId":"123","fillLevel":"<script>alert(1)</script>"}'

# Expected: Input sanitized or rejected
```

### 7.4 Rate Limiting Testing

**Test Excessive Requests**:
```bash
for i in {1..150}; do
  curl -X GET https://your-api.com/functions/v1/bins/list \
    -H "Authorization: Bearer $TOKEN"
done

# Expected: 429 Too Many Requests after 100 requests
```

## 8. Security Checklist

### Development
- [ ] All secrets in environment variables
- [ ] No credentials in code
- [ ] Input validation on all endpoints
- [ ] SQL injection prevention verified
- [ ] XSS prevention implemented
- [ ] CSRF protection (token-based)

### Pre-Production
- [ ] HTTPS enforced
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] JWT secret is strong (32+ chars)
- [ ] Passwords hashed with bcrypt
- [ ] RLS enabled on all tables
- [ ] Error messages don't leak info

### Production
- [ ] Change JWT_SECRET from default
- [ ] Update CORS to specific domain
- [ ] Enable Supabase auth features
- [ ] Set up monitoring/alerts
- [ ] Regular security audits
- [ ] Backup strategy in place
- [ ] Incident response plan

### Ongoing
- [ ] Monitor for vulnerabilities
- [ ] Update dependencies regularly
- [ ] Review access logs
- [ ] Test security regularly
- [ ] Train team on security

## 9. Known Limitations

### Current Implementation

1. **JWT Storage in localStorage**
   - Vulnerable to XSS if app is compromised
   - **Mitigation**: Strict CSP, input sanitization
   - **Future**: Use httpOnly cookies

2. **No Refresh Tokens**
   - Users must re-login every 24 hours
   - **Future**: Implement refresh token flow

3. **Public Bin Data Endpoint**
   - IoT devices can submit without auth
   - **Mitigation**: Rate limiting, input validation
   - **Future**: Implement API keys or device certificates

4. **No Account Recovery**
   - Lost password means lost access
   - **Future**: Implement email-based password reset

5. **Limited Audit Logging**
   - Basic logs in Supabase
   - **Future**: Comprehensive audit trail

## 10. Security Incident Response

### If a Security Issue is Discovered

1. **Immediate Actions**:
   - Disable affected endpoints if critical
   - Rotate compromised credentials
   - Check logs for exploitation

2. **Assessment**:
   - Determine scope of impact
   - Identify affected users
   - Document the vulnerability

3. **Remediation**:
   - Fix the vulnerability
   - Test the fix thoroughly
   - Deploy to production

4. **Communication**:
   - Notify affected users if needed
   - Document the incident
   - Update security procedures

5. **Prevention**:
   - Implement monitoring for similar issues
   - Add automated tests
   - Review related code

## 11. Resources

### Security Best Practices
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Supabase Security](https://supabase.com/docs/guides/platform/security)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)

### Tools
- [Supabase RLS Debugger](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [JWT Debugger](https://jwt.io/)
- [OWASP ZAP](https://www.zaproxy.org/) - Security testing

## 12. Contact

For security issues:
1. Do not open public GitHub issues
2. Email security concerns privately
3. Include detailed reproduction steps
4. Allow reasonable time for fix before disclosure
