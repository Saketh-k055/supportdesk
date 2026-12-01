# SupportDesk — Support Ticket Management System

SupportDesk is a full-stack support ticket management application built using Next.js, TypeScript, PostgreSQL, Prisma ORM, and Neon.

The application allows users to create and track support tickets, while administrators can manage users, assign tickets, monitor ticket progress, and manage support categories.

## Features

### Authentication

- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- HTTP-only session cookies.
- Logout functionality.
- Account activation and deactivation.

### Role-Based Access Control (RBAC)

Two roles are supported:

**ADMIN**

- View all support tickets.
- Manage users.
- Activate and deactivate user accounts.
- Manage ticket categories.
- Assign tickets to administrators.
- Update ticket statuses.
- View dashboard analytics.

**USER**

- Create support tickets.
- View their own tickets.
- Edit their own open tickets.
- Cancel eligible tickets.
- Add comments to tickets.
- Manage personal profile and password.

Public registration does not allow users to select the ADMIN role.

### Ticket Management

- Create tickets.
- View ticket details.
- Edit open tickets.
- Assign and unassign administrators.
- Set ticket priorities.
- Update ticket statuses.
- Cancel tickets without permanently deleting records.
- Search, filter, sort, and paginate tickets.
- Maintain ticket activity history.

### Ticket Status Lifecycle

- OPEN
- IN_PROGRESS
- RESOLVED
- CANCELLED

### Category Management

- Create categories.
- Update categories.
- Activate and deactivate categories.
- Use active categories while creating tickets.

### Comments

- Add comments to tickets.
- Display comment authors and timestamps.
- Prevent comments on resolved and cancelled tickets.

### Notifications

- Ticket assignment notifications.
- Ticket status-change notifications.
- New comment notifications.
- Unread notification count.
- Mark individual notifications as read.
- Mark all notifications as read.
- Notification history with filters and pagination.
- Automatic notification refresh.

### Dashboard and Analytics

- Total ticket statistics.
- Open, in-progress, resolved, and cancelled ticket counts.
- Ticket priority breakdown.
- Resolution rate.
- Average resolution time.
- Monthly ticket trends.
- Recent tickets.
- Role-based dashboard data.

### Profile Management

- View profile information.
- Update name and email.
- Change password.
- View account role and status.

## Technology Stack

| Technology         | Purpose                          |
| ------------------ | -------------------------------- |
| Next.js App Router | Full-stack application framework |
| React              | User interface                   |
| TypeScript         | Type safety                      |
| Tailwind CSS       | Styling                          |
| Lucide React       | Icons                            |
| Recharts           | Dashboard charts                 |
| Node.js            | Server-side runtime              |
| PostgreSQL         | Relational database              |
| Neon               | Hosted PostgreSQL                |
| Prisma ORM         | Database access and migrations   |
| bcryptjs           | Password hashing                 |
| jose               | JWT authentication               |
| Zod                | Request validation               |

## Project Structure

```text
supportdesk/
│
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   ├── admin/
│   │   │   ├── tickets/
│   │   │   ├── categories/
│   │   │   ├── notifications/
│   │   │   ├── dashboard/
│   │   │   └── profile/
│   │   │
│   │   ├── (protected)/
│   │   │   ├── dashboard/
│   │   │   ├── tickets/
│   │   │   ├── profile/
│   │   │   ├── notifications/
│   │   │   └── admin/
│   │   │
│   │   ├── login/
│   │   └── register/
│   │
│   ├── components/
│   │   ├── dashboard-shell.tsx
│   │   ├── ticket-list.tsx
│   │   ├── ticket-details.tsx
│   │   ├── notification-bell.tsx
│   │   └── page-placeholder.tsx
│   │
│   ├── generated/
│   │   └── prisma/
│   │
│   ├── lib/
│   │   ├── auth.ts
│   │   ├── authorization.ts
│   │   ├── session.ts
│   │   └── prisma.ts
│   │
│   └── validations/
│       ├── auth.ts
│       ├── ticket.ts
│       ├── category.ts
│       ├── admin-user.ts
│       └── profile.ts
│
├── prisma7.config.ts
├── package.json
├── package-lock.json
├── tsconfig.json
├── next.config.ts
└── README.md
```

_Note: This is a high-level structure. Your actual folders may contain additional route files and components._

## Application Routes

| Route               | Description             |
| ------------------- | ----------------------- |
| `/login`            | User login              |
| `/register`         | User registration       |
| `/dashboard`        | Dashboard and analytics |
| `/tickets`          | Ticket listing          |
| `/tickets/create`   | Create support ticket   |
| `/tickets/[id]`     | Ticket details          |
| `/profile`          | Profile management      |
| `/notifications`    | Notification history    |
| `/admin/users`      | Admin user management   |
| `/admin/tickets`    | Admin ticket management |
| `/admin/categories` | Category management     |

## API Endpoints

### Authentication

| Method | Endpoint             | Description      |
| ------ | -------------------- | ---------------- |
| POST   | `/api/auth/register` | Register a user  |
| POST   | `/api/auth/login`    | Login            |
| GET    | `/api/auth/me`       | Get current user |
| POST   | `/api/auth/logout`   | Logout           |

### Tickets

| Method | Endpoint                     | Description          |
| ------ | ---------------------------- | -------------------- |
| GET    | `/api/tickets`               | List tickets         |
| POST   | `/api/tickets`               | Create ticket        |
| GET    | `/api/tickets/[id]`          | Get ticket details   |
| PUT    | `/api/tickets/[id]`          | Edit ticket          |
| PATCH  | `/api/tickets/[id]`          | Update ticket status |
| DELETE | `/api/tickets/[id]`          | Cancel ticket        |
| POST   | `/api/tickets/[id]/comments` | Add comment          |

### Categories

| Method | Endpoint                     | Description           |
| ------ | ---------------------------- | --------------------- |
| GET    | `/api/categories`            | Get active categories |
| GET    | `/api/admin/categories`      | List categories       |
| POST   | `/api/admin/categories`      | Create category       |
| PATCH  | `/api/admin/categories/[id]` | Update category       |

### Admin

| Method | Endpoint                         | Description               |
| ------ | -------------------------------- | ------------------------- |
| GET    | `/api/admin/users`               | List users                |
| PATCH  | `/api/admin/users/[id]`          | Update account status     |
| PATCH  | `/api/admin/tickets/[id]/assign` | Assign or unassign ticket |

### Notifications

| Method | Endpoint                      | Description               |
| ------ | ----------------------------- | ------------------------- |
| GET    | `/api/notifications`          | Fetch notifications       |
| PATCH  | `/api/notifications/[id]`     | Mark notification as read |
| PATCH  | `/api/notifications/read-all` | Mark all as read          |

### Dashboard and Profile

| Method | Endpoint                | Description               |
| ------ | ----------------------- | ------------------------- |
| GET    | `/api/dashboard/stats`  | Fetch dashboard analytics |
| GET    | `/api/profile`          | Fetch profile             |
| PATCH  | `/api/profile`          | Update profile            |
| PATCH  | `/api/profile/password` | Change password           |

## Prerequisites

Install the following before running the project:

- Node.js (LTS version recommended)
- npm
- PostgreSQL/Neon account
- Git

## Installation

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd supportdesk
```

Replace the repository URL with your actual GitHub repository URL.

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root.

Use `.env.example` as the template.

Configure
