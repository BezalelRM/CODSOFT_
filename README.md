# 🚀 Job Board Portal

A full-stack job board application built with React, Node.js, Express, and MongoDB.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, React Toastify |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens) |
| File Upload | Multer |
| Email | Nodemailer |
| Styling | Pure CSS (no framework, fully responsive) |

## Project Structure

```
job-board/
├── backend/
│   ├── controllers/       # Route controllers
│   │   ├── authController.js
│   │   ├── jobController.js
│   │   ├── applicationController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── auth.js        # JWT middleware
│   │   └── upload.js      # Multer config
│   ├── models/
│   │   ├── User.js
│   │   ├── Job.js
│   │   └── Application.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── jobs.js
│   │   ├── applications.js
│   │   └── users.js
│   ├── utils/
│   │   ├── sendEmail.js
│   │   └── generateToken.js
│   ├── uploads/           # Resume uploads (auto-created)
│   ├── .env
│   └── server.js
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── common/    # JobCard, Button, PrivateRoute
    │   │   └── layout/    # Navbar, Footer
    │   ├── context/
    │   │   └── AuthContext.js
    │   ├── pages/
    │   │   ├── HomePage.js
    │   │   ├── JobsPage.js
    │   │   ├── JobDetailPage.js
    │   │   ├── auth/      # Login, Register
    │   │   ├── employer/  # Dashboard, PostJob, EditJob, Applicants
    │   │   └── candidate/ # Dashboard, Profile
    │   └── utils/
    │       └── api.js     # Axios instance
    └── public/
```

## Setup Instructions

### Prerequisites
- Node.js >= 16
- MongoDB running locally or MongoDB Atlas connection string

### 1. Clone & Setup

```bash
git clone <repo-url>
cd job-board
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Edit `.env` with your configuration:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/jobboard
JWT_SECRET=your_super_secret_key
JWT_EXPIRE=7d

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password   # Use Gmail App Password

CLIENT_URL=http://localhost:3000
```

Start the backend:
```bash
npm run dev   # development (nodemon)
npm start     # production
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm start
```

The app will open at **http://localhost:3000**

## Features

### For Candidates
- Register / Login
- Browse and search jobs (by title, location, filters)
- View full job details
- Apply with resume upload + cover letter
- Track application status on dashboard
- Update profile and upload resume

### For Employers
- Register / Login with company info
- Post new jobs (full details, salary, skills)
- Edit and delete job listings
- Activate / deactivate listings
- View all applicants per job
- Update application status (pending → reviewed → shortlisted → rejected → hired)
- Applicants are notified by email on status change

### Email Notifications
- Welcome email on registration
- Confirmation email to candidate after applying
- Notification email to employer on new application
- Status update email to candidate when employer updates status

## API Endpoints

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |

### Jobs
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/jobs` | List jobs (with filters) |
| GET | `/api/jobs/featured` | Featured jobs |
| GET | `/api/jobs/:id` | Job details |
| POST | `/api/jobs` | Create job (employer) |
| PUT | `/api/jobs/:id` | Update job (employer) |
| DELETE | `/api/jobs/:id` | Delete job (employer) |
| GET | `/api/jobs/employer/myjobs` | My jobs (employer) |

### Applications
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/applications/:jobId` | Apply for job (candidate) |
| GET | `/api/applications/my` | My applications (candidate) |
| GET | `/api/applications/job/:jobId` | Job applicants (employer) |
| PUT | `/api/applications/:id/status` | Update status (employer) |

### Users
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/users/profile` | Get profile |
| PUT | `/api/users/profile` | Update profile + resume |
| PUT | `/api/users/change-password` | Change password |

## License
MIT
