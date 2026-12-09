# Event Management & Registration Platform

A full-stack event management platform that allows organizations to create and manage events, build public event landing pages without writing code, collect free registrations, and manage participants through a centralized dashboard.

## 🚀 Features

### 1. Organization Management
- Organization sign-up with logo upload.
- Secure login and logout using JWT authentication.
- Organization-specific dashboard.
- Server-side data isolation between organizations.

### 2. Dashboard
- Overview of total events and registrations.
- Active and past events.
- Upcoming events.
- Recent participant registrations.
- Quick access to event creation.

### 3. Event Management
- Step-by-step event creation (3 steps).
- Event banner and logo uploads.
- Publish, unpublish, cancel, and edit events.
- Registration opening and closing controls.
- Public event URLs with readable slugs.

### 4. Landing Page Builder
Create customized event landing pages without writing code.

- One ready-to-use landing page template.
- Custom heading and tagline.
- Banner image upload.
- Customizable colors and fonts.
- Seven configurable sections:
  - About
  - Schedule
  - Speakers
  - Sponsors
  - Venue
  - FAQs
  - Contact
- Add, remove, and reorder sections.
- Preview before publishing.

### 5. Registration Form Builder
- Nine supported field types.
- Custom field options.
- Required and optional fields.
- Ready-made fields (college, branch, year, company, etc.).
- Client-side and server-side validation.

### 6. Ticket & Registration Management
- Create multiple ticket categories.
- Set quantities for each category.
- Configure event registration limits.
- Set registration start and end dates.
- Display remaining seats on public event pages.
- Automatically close registrations when the event is full or the registration period ends.

### 7. Public Event Pages
- Shareable event URLs (e.g. `/event/techfest-2027`).
- Public event landing pages.
- Free participant registration.
- Unique registration IDs (`REG-XXXXXXXX`).
- Registration confirmation page.
- Confirmation emails.

### 8. Participant Management
- View all registered participants.
- Search by name, email, or phone.
- Filter by ticket category and date range.
- View individual registration details.
- Export participant data as CSV.
- Cancel and manage events.

### 9. Automated Testing
- Backend: 57 automated tests.
- Frontend: 23 automated tests.
- Jest, Supertest, and React Testing Library.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React 19 | Frontend UI |
| Parcel | Frontend bundler |
| Tailwind CSS v4 | Styling |
| Redux Toolkit | Authentication and state management |
| React Router | Client-side routing |
| Node.js | Backend runtime |
| Express.js | REST API |
| SQLite | Relational database |
| Sequelize | ORM |
| bcrypt | Password hashing |
| JWT | Authentication |
| Nodemailer | Email notifications |
| Multer | Image uploads |
| Jest | Automated testing |
| Supertest | API testing |
| React Testing Library | Frontend testing |

### Why SQLite?

SQLite keeps local development simple because it does not require a separate database server. Sequelize manages the relational data and makes migration to PostgreSQL easier.

---

## 📁 Project Structure

```text
event-management-platform/
│
├── backend/
│   ├── src/
│   │   ├── models/          # Database models and relationships
│   │   ├── controllers/     # Request handling and business logic
│   │   ├── routes/          # API routes
│   │   ├── middleware/      # Authentication, authorization, uploads
│   │   └── utils/            # Validators, email, CSV, and helpers
│   │
│   ├── uploads/              # Uploaded images
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/      # Pages and reusable UI components
│   │   │   ├── __tests__/   # Component tests
│   │   │   └── ...
│   │   └── utils/           # API, Redux, hooks, validation, formatters
│   │
│   └── package.json
│
└── README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites

- Node.js 20 or newer
- npm

### 1. Clone the Repository

```bash
git clone <repository-url>
cd event-management-platform
```

### 2. Backend Setup

```bash
cd backend

# Create environment configuration
cp .env.example .env

# Install dependencies
npm install

# Seed demo data (optional)
npm run seed

# Start development server
npm run dev
```

The backend API will run at:

`http://localhost:5000`

**Environment Configuration**

Update the `.env` file with your configuration:

```env
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:1234
```

Configure SMTP credentials if you want to send actual emails. Without SMTP configuration, email content is printed in the backend terminal.

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

The frontend will run at:

`http://localhost:1234`

**API Configuration**

The frontend connects to the backend using `API_URL` in:

`frontend/src/utils/constants.js`

### 4. Run Tests

Run the following commands from their respective directories.

**Backend:**

```bash
cd backend
npm test
```

**Frontend:**

```bash
cd frontend
npm test
```

---

## 🔑 Demo Credentials

After running `npm run seed`, use the following credentials:

| Role | Email | Password |
|---|---|---|
| Organization | `demo@techclub.com` | `Demo@1234` |

**Sample Public Event:**

`http://localhost:1234/event/techfest-2027`

*Note: The admin panel is not implemented, so there is no admin account.*

---

## 🗄️ Database Schema

The application uses SQLite with Sequelize ORM.

### Entity Relationships

```mermaid
erDiagram
    Organization ||--o{ Event : creates
    Event ||--o{ TicketCategory : has
    Event ||--o{ FormField : asks
    Event ||--o{ Registration : receives
    TicketCategory ||--o{ Registration : chosen_in

    Organization {
        int id PK
        string name
        string email UK
        string phone
        string passwordHash
        string logoUrl
        text description
    }

    Event {
        int id PK
        int organizationId FK
        string name
        string slug UK
        string category
        date date
        string startTime
        string endTime
        string mode
        string venue
        string status
        bool registrationsClosed
        int maxRegistrations
        date registrationStart
        date registrationEnd
        json landingPage
    }

    TicketCategory {
        int id PK
        int eventId FK
        string name
        int quantity
    }

    FormField {
        int id PK
        int eventId FK
        string label
        string type
        bool required
        json options
        int position
        string systemKey
    }

    Registration {
        int id PK
        int eventId FK
        int ticketCategoryId FK
        string registrationCode UK
        string fullName
        string email
        string phone
        json answers
    }
```

### Database Design Decisions

**Landing Page Storage**

The landing page configuration is stored as a single JSON column in the `Event` table.

It contains:
- Heading and tagline.
- Colors and font settings.
- Ordered landing page sections.

The entire configuration is loaded and saved together. Section order is maintained through the array position.

**Registration Answers**

Registration answers are stored as JSON:

```json
[
  {
    "label": "College Name",
    "value": "ABC College"
  }
]
```

Both the field label and its value are stored. This ensures that previous registrations remain readable even if the organizer modifies the registration form later.

Additionally, `fullName`, `email`, and `phone` are stored in separate columns for easier searching, filtering, duplicate checking, and email notifications.

---

## 🔐 Security

Security is enforced on both the frontend and backend, with the backend being the source of truth.

- **Password Security:** Passwords are hashed using bcrypt. Password hashes are never exposed to the frontend.
- **JWT Authentication:** Authentication tokens expire after seven days.
- **Organization Isolation:** Every protected event route uses `loadOwnEvent` middleware to verify event ownership.
- **Access Control:** Organizations cannot access another organization's events or registrations. Unauthorized event access returns `404`.
- **Input Validation:** All user input is validated on the server. Client-side validation provides additional feedback.
- **Secure Uploads:** Only JPG, PNG, WEBP, and GIF images are allowed. SVG uploads are blocked, filenames are randomized, and file size is limited to 2 MB.
- **Landing Page Sanitization:** Only supported section types, valid hexadecimal colors, and safe links are accepted.
- **CSV Protection:** Spreadsheet formula injection is prevented during CSV export.
- **Security Headers:** Helmet is used to configure HTTP security headers.
- **CORS Protection:** Requests are restricted to the configured `CLIENT_URL`.
- **Rate Limiting:** Login, registration, and public registration endpoints are rate-limited.
- **Environment Variables:** Sensitive configuration is stored in `.env`, which is excluded from Git.

---

## 🔌 API Overview

### Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create organization account |
| POST | `/api/auth/login` | Public | Organization login |
| GET | `/api/auth/me` | Organization | Get authenticated user |

### Dashboard

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/dashboard` | Organization | Get dashboard data |

### Event Management

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/events` | Organization | List own events |
| POST | `/api/events` | Organization | Create event |
| GET | `/api/events/:id` | Owner | Get event details |
| PUT | `/api/events/:id` | Owner | Update event |
| DELETE | `/api/events/:id` | Owner | Delete event |
| PATCH | `/api/events/:id/status` | Owner | Update event status |

### Event Builders

| Method | Endpoint | Access | Description |
|---|---|---|---|
| PUT | `/api/events/:id/landing-page` | Owner | Update landing page |
| PUT | `/api/events/:id/form-fields` | Owner | Update registration form |
| PUT | `/api/events/:id/tickets` | Owner | Manage ticket categories |

### Participants & Statistics

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/events/:id/preview` | Owner | Preview event |
| GET | `/api/events/:id/stats` | Owner | Get event statistics |
| GET | `/api/events/:id/registrations` | Owner | List registrations |
| GET | `/api/events/:id/registrations/export` | Owner | Export registrations as CSV |

### Uploads

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/uploads` | Organization | Upload image |

### Public Event APIs

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/public/events/:slug` | Public | Get published event |
| POST | `/api/public/events/:slug/register` | Public | Register for event |
| GET | `/api/public/registrations/:code` | Public | Get registration confirmation |

**Supported Event Status Actions:**

- `publish`
- `unpublish`
- `cancel`
- `close-registrations`
- `open-registrations`

---

## 📌 Business Rules & Assumptions

1. Every registration requires a Full Name and Email address.
2. Full Name and Email cannot be removed from the registration form.
3. Phone number is optional and can be removed.
4. Only one registration per email address is allowed for each event.
5. New events cannot be created with a date in the past. Existing events can be edited later.
6. Registration dates use whole days based on the server's local time. The end date is inclusive.
7. An active event is published and has not yet passed.
8. Past events also include cancelled events, which display a Cancelled badge.
9. The event registration limit applies across all ticket categories combined.
10. Individual ticket categories cannot exceed the overall event registration limit.
11. Event slugs are generated from the event name during creation and remain unchanged.
12. Ticket categories with existing registrations cannot be deleted.
13. Ticket quantities cannot be reduced below the number of participants already registered.

---

## ⚠️ Current Limitations

The following features are not included in the current version:

- Admin panel.
- QR-code ticket downloads.
- Drag-and-drop landing page builder.
- Multiple landing page templates.
- Registrations-over-time analytics chart.
- File-upload fields in registration forms.
- Multiple event images and promotional videos.
- Custom field validation rules (minimum/maximum values).
- Forgot password functionality.

### Known Technical Limitations

- Participant lists are not paginated. Performance may decrease with thousands of registrations.
- JWT tokens are stored in `localStorage`. HttpOnly cookies would provide better protection against token theft through XSS.
- Uploaded images remain in `backend/uploads` even after their associated event or image is deleted.
- SQLite is suitable for a single-server deployment. PostgreSQL is recommended for higher concurrency.
- Cancelled and unpublished events appear as not found on their public pages.

---

## 🧪 Testing

Automated tests are included for both frontend and backend functionality.

| Area | Testing Tool | Tests |
|---|---|---:|
| Backend | Jest + Supertest | 57 |
| Frontend | Jest + React Testing Library | 23 |
| **Total** | | **80** |

Tests cover core functionality, API behavior, validation, access control, and UI components.

---

## 🔮 Future Improvements

Potential improvements for future versions include:

- Admin dashboard and platform-wide management.
- QR-code-based ticket generation and verification.
- Drag-and-drop page building.
- Additional landing page templates.
- Advanced registration analytics.
- Pagination and performance optimization.
- Secure HttpOnly cookie-based authentication.
- Cloud-based image storage.
- PostgreSQL support for production deployments.
- Forgot password and account recovery.

---

## 📄 License

This project is currently available for personal and educational use. Add an appropriate license before distributing or publishing it as an open-source project.