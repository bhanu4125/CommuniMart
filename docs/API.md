# CommuniMart API Specification

Comprehensive documentation for all REST API endpoints powering CommuniMart.

## Base URL

```
http://localhost:5000/api
```

## 1. Authentication (`/api/auth`)

| Method | Endpoint                   | Description                                       | Access  |
| ------ | -------------------------- | ------------------------------------------------- | ------- |
| POST   | `/api/auth/resident-login` | Resident email + password login                   | Public  |
| POST   | `/api/auth/admin-login`    | Committee admin login                             | Public  |
| POST   | `/api/auth/register`       | Register new flat resident                        | Public  |
| GET    | `/api/auth/me`             | Get authenticated user profile                    | Private |
| PUT    | `/api/auth/profile`        | Update validated profile fields                   | Private |
| POST   | `/api/auth/logout`         | Revoke existing JWT sessions and clear the cookie | Private |

Registration never accepts a caller-selected role. Accounts are pending neighborhood
verification unless a code configured through `SOCIETY_VERIFICATION_CODES` is supplied.
Passwords must be at least 12 characters and include an uppercase letter, lowercase
letter, and number.
Demo login endpoints require `DEMO_AUTH_ENABLED=true`.

## 2. Products & Listings (`/api/products`)

| Method | Endpoint                                | Description                        | Access                 |
| ------ | --------------------------------------- | ---------------------------------- | ---------------------- |
| GET    | `/api/products`                         | Search & filter community listings | Public                 |
| GET    | `/api/products/:id`                     | Get product detail                 | Public                 |
| GET    | `/api/products/wishlist`                | Get saved listings                 | Authenticated Resident |
| PATCH  | `/api/products/:id/wishlist`            | Toggle saved listing               | Verified Resident      |
| POST   | `/api/products`                         | Create new product listing         | Resident               |
| PUT    | `/api/products/:id`                     | Update product details             | Owner/Admin            |
| DELETE | `/api/products/:id`                     | Remove listing                     | Owner/Admin            |
| PATCH  | `/api/products/:id/toggle-availability` | Toggle listing active status       | Owner                  |

Product listing supports `search`, `category`, `listingMode`, `block`, `condition`,
`minPrice`, `maxPrice`, `sortBy`, `limit`, and `cursor`. The response includes a
`nextCursor` for loading subsequent pages. Deleted listings are soft-deleted, and the
seller role, views, and owner identifiers cannot be set by listing update payloads.

## 3. Orders & Logistics (`/api/orders`)

| Method | Endpoint                 | Description                          | Access       |
| ------ | ------------------------ | ------------------------------------ | ------------ |
| GET    | `/api/orders`            | List user buyer/seller orders        | Private      |
| POST   | `/api/orders`            | Create order handover request        | Resident     |
| PATCH  | `/api/orders/:id/status` | Advance order status                 | Participant  |
| GET    | `/api/orders/my-orders`  | List the authenticated user's orders | Private      |
| PATCH  | `/api/orders/:id/pay`    | Confirm payment                      | Seller/Admin |

`/health` and `/api/health` return the API health status.

## 4. Community Notices (`/api/notices`)

| Method | Endpoint       | Description                            | Access   |
| ------ | -------------- | -------------------------------------- | -------- |
| GET    | `/api/notices` | List active society notice board posts | Public   |
| POST   | `/api/notices` | Post new flash sale or request         | Resident |
