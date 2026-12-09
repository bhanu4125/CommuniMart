# Security Policy for CommuniMart

CommuniMart is designed for gated communities where physical and digital privacy are paramount.

## 1. Unit & Flat Door Privacy

- Residents have the option to mask their exact door number publicly.
- Door numbers are only revealed after an order is formally confirmed between neighbors.

## 2. Authentication & Credential Storage

- Passwords are hashed with bcrypt.
- JWTs are issued in HttpOnly cookies and are also returned to the frontend, which stores
  its bearer token in local storage. Treat local storage tokens as sensitive credentials.
- `JWT_SECRET` is required at startup and must contain at least 32 characters. Rotate it
  using a secret manager; do not commit real values.
- Registration never permits self-assigned roles. Society code-less registrations remain
  pending verification. Account suspension invalidates existing sessions.
- Demo authentication must remain disabled in production.
- Sensitive payment identifiers (UPI VPAs) are stored securely.

## 3. Reporting a Vulnerability

If you discover a security issue or vulnerability within CommuniMart, please contact the Committee Administration at:
`security@communimart.local`
