# CommuniMart API Specification

Comprehensive documentation for all REST API endpoints powering CommuniMart.

## Base URL

```
http://localhost:5000/api
```

## 1. Authentication (`/api/auth`)

| Method | Endpoint                    | Description                                       | Access  |
| ------ | --------------------------- | ------------------------------------------------- | ------- |
| POST   | `/api/auth/resident-login`  | Resident email + password login                   | Public  |
| POST   | `/api/auth/admin-login`     | Committee admin login                             | Public  |
| POST   | `/api/auth/register`        | Register new flat resident                        | Public  |
| POST   | `/api/auth/refresh`         | Rotate the HttpOnly refresh-token cookie          | Public  |
| POST   | `/api/auth/password/forgot` | Request password recovery instructions            | Public  |
| POST   | `/api/auth/password/reset`  | Set a new password with a reset token             | Public  |
| GET    | `/api/auth/me`              | Get authenticated user profile                    | Private |
| PUT    | `/api/auth/profile`         | Update validated profile fields                   | Private |
| POST   | `/api/auth/logout`          | Revoke existing JWT sessions and clear the cookie | Private |

Password recovery requires SMTP configuration. Reset links expire after one hour;
access tokens last 15 minutes and refresh sessions rotate for up to 30 days.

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
| GET    | `/api/products/cart`                    | List persistent cart listings      | Authenticated Resident |
| POST   | `/api/products/cart/:id`                | Add an available listing to cart   | Verified Resident      |
| DELETE | `/api/products/cart/:id`                | Remove a listing from cart         | Authenticated Resident |
| GET    | `/api/products/recently-viewed`         | List recently viewed listings      | Authenticated Resident |
| POST   | `/api/products/:id/viewed`              | Record a listing view              | Authenticated Resident |
| POST   | `/api/products/images`                  | Upload and compress listing images | Verified Resident      |
| POST   | `/api/products`                         | Create new product listing         | Resident               |
| PUT    | `/api/products/:id`                     | Update product details             | Owner/Admin            |
| DELETE | `/api/products/:id`                     | Remove listing                     | Owner/Admin            |
| PATCH  | `/api/products/:id/toggle-availability` | Toggle listing active status       | Owner                  |

Product listing supports `search`, `category`, `listingMode`, `block`, `condition`,
`minPrice`, `maxPrice`, `sortBy`, `limit`, and `cursor`. The response includes a
`nextCursor` for loading subsequent pages. Deleted listings are soft-deleted, and the
seller role, views, and owner identifiers cannot be set by listing update payloads.
Image uploads accept up to 10 JPEG, PNG, WebP, or AVIF files, each up to 5 MB.
Images are validated by content, resized to fit 1600 × 1600, converted to WebP,
and limited to 2 MB after conversion. Configure `UPLOAD_DIR` to use persistent
storage in production.

## 3. Categories (`/api/categories`)

| Method | Endpoint                    | Description                          | Access |
| ------ | --------------------------- | ------------------------------------ | ------ |
| GET    | `/api/categories`           | List active listing categories       | Public |
| GET    | `/api/categories/admin/all` | List active and inactive categories  | Admin  |
| POST   | `/api/categories`           | Create a category                    | Admin  |
| PATCH  | `/api/categories/:id`       | Rename, reorder, or deactivate state | Admin  |
| DELETE | `/api/categories/:id`       | Deactivate a category                | Admin  |

## 4. Offers (`/api/offers`)

| Method | Endpoint                  | Description                          | Access            |
| ------ | ------------------------- | ------------------------------------ | ----------------- |
| GET    | `/api/offers`             | List offers involving the user       | Private           |
| POST   | `/api/offers`             | Make an offer on a sell/rent item    | Verified Resident |
| PATCH  | `/api/offers/:id/respond` | Counter, accept, reject, or withdraw | Participant       |

Offers expire after seven days and are limited to ten negotiation turns.
An accepted amount is used when the buyer creates the corresponding order.

## 5. Notifications (`/api/notifications`)

| Method | Endpoint                      | Description                         | Access  |
| ------ | ----------------------------- | ----------------------------------- | ------- |
| GET    | `/api/notifications`          | List notifications and unread count | Private |
| PATCH  | `/api/notifications/:id/read` | Mark a notification as read         | Private |
| PATCH  | `/api/notifications/read-all` | Mark all notifications as read      | Private |

## 6. Chat and blocking (`/api/chat`)

| Method | Endpoint                   | Description                    | Access  |
| ------ | -------------------------- | ------------------------------ | ------- |
| GET    | `/api/chat/blocks`         | List residents blocked by user | Private |
| POST   | `/api/chat/blocks/:userId` | Block a resident               | Private |
| DELETE | `/api/chat/blocks/:userId` | Unblock a resident             | Private |

Blocked conversations cannot send or retrieve messages. Socket.IO connections
require a valid access token and derive sender identity from that authenticated
session.

## 7. Orders & Logistics (`/api/orders`)

| Method | Endpoint                 | Description                          | Access       |
| ------ | ------------------------ | ------------------------------------ | ------------ |
| GET    | `/api/orders`            | List user buyer/seller orders        | Private      |
| POST   | `/api/orders`            | Create order handover request        | Resident     |
| PATCH  | `/api/orders/:id/status` | Advance order status                 | Participant  |
| GET    | `/api/orders/my-orders`  | List the authenticated user's orders | Private      |
| PATCH  | `/api/orders/:id/pay`    | Confirm payment                      | Seller/Admin |

`/health` and `/api/health` return the API health status.

## 8. Community Notices (`/api/notices`)

| Method | Endpoint       | Description                            | Access   |
| ------ | -------------- | -------------------------------------- | -------- |
| GET    | `/api/notices` | List active society notice board posts | Public   |
| POST   | `/api/notices` | Post new flash sale or request         | Resident |

## 9. Cart & Checkout (`/api/cart`)

| Method | Endpoint               | Description                                 | Access  |
| ------ | ---------------------- | ------------------------------------------- | ------- |
| GET    | `/api/cart`            | Fetch persistent cart & recalculated totals | Private |
| POST   | `/api/cart`            | Add product to community cart               | Private |
| PATCH  | `/api/cart/:productId` | Update quantity with stock validation       | Private |
| DELETE | `/api/cart/:productId` | Remove product from cart                    | Private |

## 10. Group Buys & Reviews (`/api/groupbuys`, `/api/reviews`)

| Method | Endpoint                  | Description                                 | Access   |
| ------ | ------------------------- | ------------------------------------------- | -------- |
| GET    | `/api/groupbuys`          | List active apartment-wide group-buy pools  | Public   |
| POST   | `/api/groupbuys`          | Create bulk discount campaign               | Seller   |
| POST   | `/api/groupbuys/:id/join` | Join pool and unlock tier pricing           | Resident |
| POST   | `/api/reviews`            | Submit verified-buyer product/seller review | Resident |

## 11. Delivery Slots, Quick Inquiries & Payment Webhooks

| Method | Endpoint                     | Description                                  | Access   |
| ------ | ---------------------------- | -------------------------------------------- | -------- |
| GET    | `/api/orders/delivery-slots` | List Morning/Evening community delivery runs | Public   |
| POST   | `/api/inquiries`             | Send buyer-to-seller quick inquiry           | Resident |
| POST   | `/api/payments/webhook`      | Verify Razorpay/Stripe payment webhook       | Webhook  |
