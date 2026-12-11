# Event Management & Registration Platform

A full-stack event management platform that enables organizations to create and manage events, build professional public landing pages without writing code, collect free registrations through customizable forms, and manage participants through a centralized dashboard.

The platform also includes a dedicated admin panel for managing organizations and monitoring events across the platform.

## 🚀 Key Features

### 1. Organization Management
- Organization registration with logo upload.
- Secure login and logout using JWT authentication.
- Organization-specific dashboard.
- Server-side data isolation between organizations.
- Account activation and deactivation managed by the platform administrator.

### 2. Dashboard
- Overview of total events and registrations.
- Active and past events.
- Upcoming events.
- Recent participant registrations.
- Quick access to event creation.
- Event statistics and registration insights.

### 3. Event Management
- Step-by-step event creation (3 steps).
- Event banner and logo uploads.
- Multiple event images with gallery support.
- Promotional video integration (YouTube and Vimeo).
- Publish, unpublish, cancel, and edit events.
- Registration opening and closing controls.
- Public event URLs with readable slugs.

### 4. Landing Page Builder

Build professional event landing pages without writing code.

**Three ready-to-use templates:**
- Classic
- Modern
- Minimal

**Customization options:**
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
- Additional Gallery and Promotional Video sections.
- Add, remove, and reorder sections using drag-and-drop.
- Up/down buttons as an alternative for reordering.
- Live preview before publishing.

**Public landing page experience:**
- Sticky navigation menu.
- Hero section with countdown timer.
- Event key facts.
- Timeline-based schedule.
- Speaker cards.
- FAQ accordion.
- Google Maps location link.
- Responsive design for mobile, tablet, and desktop.

### 5. Registration Form Builder
- 10 supported field types:
  - Short text
  - Long text
  - Email
  - Phone
  - Number
  - Dropdown
  - Radio
  - Checkbox
  - Date
  - File upload
- Custom field options.
- Required and optional fields.
- Ready-made fields (college, branch, year, company, etc.).
- Drag-and-drop field ordering.
- Custom validation rules:
  - Minimum and maximum text length.
  - Minimum and maximum number range.
- Client-side and server-side validation.

### 6. Ticket & Capacity Management
- Create multiple ticket categories.
- Configure quantities for individual categories.
- Set overall event registration limits.
- Configure registration start and end dates.
- Display remaining seats on public event pages.
- Automatically stop registrations when capacity is reached or the registration period ends.

### 7. Public Event Pages & Publishing
- Shareable event URLs (e.g. `/event/techfest-2027`).
- Public event landing pages.
- Publish and unpublish events.
- Open and close registrations.
- Free participant registration.
- Registration availability and remaining seat information.

### 8. Participant Registration & Tickets
- Unique registration IDs (`REG-XXXXXXXX`).
- Save custom registration form answers.
- Registration confirmation page.
- Automated confirmation emails.
- QR-code ticket displayed on the confirmation page.
- Downloadable PDF ticket containing the QR code.

### 9. Participant Management
- View all registered participants.
- View individual registration details.
- Search by name, email, or phone.
- Filter by ticket category and date range.
- View statistics for individual ticket categories.
- Registrations-over-time analytics chart.
- Export participant data as CSV.
- Edit event details, landing pages, and ticket categories.
- Cancel and delete events.

### 10. Admin Panel

A separate administration area with independent authentication.

**Admin dashboard:**
- Platform-wide statistics.
- Total organizations.
- Total events.
- Platform activity overview.

**Organization management:**
- View all registered organizations.
- Activate or deactivate organizations.
- Prevent deactivated organizations from accessing the platform.

**Event moderation:**
- View all events across organizations.
- Take down reported or inappropriate events.
- Provide a reason for taking down an event.
- Restore previously taken-down events.

### 11. User Experience
- Responsive interface.
- Loading states.
- Empty states.
- Clear error messages.
- Client-side and server-side validation.
- Dedicated organization and administrator login pages.

### 12. Automated Testing
- Backend: 81 automated tests.
- Frontend: 45 automated tests.
- Jest, Supertest, and React Testing Library.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React 19 | Frontend UI |
| Parcel | Frontend bundler |
| Tailwind CSS v4 | Styling |
| Redux Toolkit | State management and authentication |
| React Router | Client-side routing |
| Node.js | Backend runtime |
| Express.js | REST API |
| SQLite | Relational database |
| Sequelize | ORM |
| bcrypt | Password hashing |
| JWT | Authentication |
| Nodemailer | Email notifications |
| Multer | File uploads |
| qrcode | QR-code generation |
| PDFKit | PDF ticket generation |
| Jest | Automated testing |
| Supertest | Backend API testing |
| React Testing Library | Frontend component testing |

### Why SQLite?

SQLite keeps local development simple because it does not require a separate database server.

Sequelize manages the relational data and makes migration to PostgreSQL easier by changing the database configuration in `src/db.js`.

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
│   ├── uploads/              # Uploaded images and participant files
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

- Node.js 20 or newer.
- npm.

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

# Seed database with demo data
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

### 5. Updating an Existing Installation

If you are updating an older copy of the project:

```bash
cd backend
npm run seed
```

Restart the backend afterward.

On startup, the server automatically adds newly required database columns while preserving existing data.

---

## 🔑 Demo Credentials

After running `npm run seed`, use the following credentials:

| Role | Login Page | Email | Password |
|---|---|---|---|
| Organization | `/login` | `demo@techclub.com` | `Demo@1234` |
| Platform Admin | `/admin/login` | `admin@eventplatform.com` | `Admin@1234` |

**Sample Public Event:**

`http://localhost:1234/event/techfest-2027`

*Note: Demo accounts are created automatically by the seed script.*

---

## 🗄️ Database Schema

The application uses SQLite with Sequelize ORM.

### Entity Relationships

```mermaid
erDiagram
    Admin {
        int id PK
        string name
        string email UK
        string passwordHash
    }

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
        bool isActive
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
        string videoUrl
        json images
        string status
        bool takenDown
        string takedownReason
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
        json validation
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
- Template selection.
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

**Event Images**

Event images are stored in the event's `images` JSON field, while uploaded files are stored locally in the backend uploads directory.

**Form Validation**

Custom validation rules are stored in the `validation` JSON field of each form field.

---

## 🔐 Security

Security is enforced on both the frontend and backend, with the backend being the source of truth.

- **Password Security:** Passwords are hashed using bcrypt. Password hashes are never exposed to the frontend.
- **JWT Authentication:** Tokens expire after seven days.
- **Separate Authentication:** Admin and organization logins are independent. Tokens contain role information, preventing organization tokens from accessing admin routes and vice versa.
- **Organization Isolation:** Every protected event route uses `loadOwnEvent` middleware to verify event ownership.
- **Access Control:** Organizations cannot access another organization's events or registrations. Unauthorized event access returns `404`.
- **Admin Authorization:** Admin routes require a valid administrator token.
- **Input Validation:** All user input is validated on the server. Client-side validation provides additional feedback.
- **Secure Uploads:** Image uploads accept JPG, PNG, WEBP, and GIF formats. SVG uploads are blocked. Filenames are randomized, and the file size is limited to 2 MB.
- **Participant File Uploads:** Registration file fields accept images and PDFs up to 2 MB. Uploaded files receive random filenames, and submitted answers are accepted only when they reference files inside the uploads directory.
- **Landing Page Sanitization:** Only supported section types, valid hexadecimal colors, and safe links are accepted.
- **CSV Protection:** Spreadsheet formula injection is prevented during CSV export.
- **Security Headers:** Helmet is used to configure HTTP security headers.
- **CORS Protection:** Requests are restricted to the configured `CLIENT_URL`.
- **Rate Limiting:** Login, sign-up, and public registration endpoints are rate-limited.
- **Environment Variables:** Sensitive configuration is stored in `.env`, which is excluded from Git. An `.env.example` file is provided.

---

## 🔌 API Overview

### Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register organization |
| POST | `/api/auth/login` | Public | Organization login |
| GET | `/api/auth/me` | Organization | Get authenticated organization |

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
| POST | `/api/uploads` | Organization | Upload images |

### Admin APIs

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/admin/login` | Public | Admin login |
| GET | `/api/admin/overview` | Admin | Platform statistics |
| GET | `/api/admin/organizations` | Admin | List organizations |
| PATCH | `/api/admin/organizations/:id/status` | Admin | Activate/deactivate organization |
| GET | `/api/admin/events` | Admin | List all events |
| PATCH | `/api/admin/events/:id/takedown` | Admin | Take down or restore event |

### Public Event APIs

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/public/events/:slug` | Public | Get published event |
| POST | `/api/public/events/:slug/register` | Public | Register for event |
| GET | `/api/public/registrations/:code` | Public | Get registration confirmation |
| GET | `/api/public/registrations/:code/ticket` | Public | Download PDF ticket |
| POST | `/api/public/uploads` | Public | Upload registration files |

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
14. QR codes contain the registration ID. At the event entrance, organizers can search for this ID in the Participants tab.
15. Deactivated organizations cannot log in, existing sessions stop working, and their public event pages are hidden. Reactivating an organization restores access.
16. Taken-down events are hidden from the public and cannot be published again until an administrator restores them. The organizer can see the takedown reason.
17. Gallery and Promotional Video sections display the images and video link saved in the event Details tab.
18. Participant file uploads are limited to images and PDFs up to 2 MB.

---

## 🧪 Testing

Automated tests are included for both frontend and backend functionality.

| Area | Testing Tool | Tests |
|---|---|---:|
| Backend | Jest + Supertest | 81 |
| Frontend | Jest + React Testing Library | 45 |
| **Total** | | **126** |

Tests cover core functionality, API behavior, validation, access control, and UI components.

---

## ⚠️ Known Issues & Limitations

- Participant lists are not paginated. Performance may decrease with thousands of registrations.
- JWT tokens are stored in `localStorage`. HttpOnly cookies would provide better protection against token theft through XSS.
- Uploaded files remain in `backend/uploads` even after their associated event or image is deleted. Participant files uploaded but never submitted also remain.
- SQLite is suitable for a single-server deployment. PostgreSQL is recommended for higher concurrency.
- Cancelled and unpublished events appear as not found on their public pages.
- Forgot password and account recovery are not implemented.
- Confirmation emails are plain text and contain the registration ID.
- QR tickets are available on the confirmation page and as downloadable PDFs. PDF tickets are not attached to confirmation emails.
- The admin account is created through `npm run seed`. There is currently no interface for creating additional administrators.

---

## 🔮 Future Improvements

Potential improvements for future versions include:

- Pagination and performance optimization for large registration lists.
- Secure HttpOnly cookie-based authentication.
- Cloud-based image and document storage.
- PostgreSQL support for production deployments.
- Forgot password and account recovery.
- Additional administrator management functionality.
- QR-code scanning and automated ticket verification at event entrances.
- Email attachments for downloadable PDF tickets.
- Advanced event analytics and reporting.

---

## 📄 License

Add an appropriate license before distributing or publishing this project as an open-source repository.