# SmartFace - Smart Attendance Management System Using Face Recognition

An automated, AI-powered smart attendance management system built with **Node.js, Express.js, MongoDB, React, Tailwind CSS, Vite, and `@vladmandic/face-api`**.

---

## 🌟 Key Features

### 1. 🛡️ Institutional Admin Portal
- **Student Roster Management**: Add, update, and manage student profiles across departments, semesters, and sections.
- **Faculty Directory**: Manage teaching staff and assign subject curriculums and class sections.
- **Curriculum & Academic Structure**: Manage Departments, Course Subjects, and Class Cohorts.
- **Biometric Face Enrollment**: Real-time webcam face capture using 68-point landmark meshes to extract and store 128-dimensional biometric embeddings.
- **Campus-Wide Reporting**: Multi-criteria filter engine (Date Range, Department, Semester, Status) with one-click **CSV Report Export**.

### 2. 👨‍🏫 Faculty Portal
- **Assigned Timetable Overview**: View assigned classes, cohorts, and subjects.
- **Session Setup**: Select class cohort and subject to launch attendance.
- **Live Facial Recognition Scanner**:
  - Continuous webcam AI detection (400ms interval).
  - Real-time Euclidean distance descriptor comparison.
  - **Instant Duplicate Prevention**: Local memory set prevents repeated API submissions for already marked students.
  - Dynamic verification alert banner with timestamp and confidence score.
  - Live auto-syncing attendance feed.
  - Manual fallback override selector.
- **Session History & Analytics**: Audit logs with exportable CSV rosters.

### 3. 🎓 Student Portal
- **Personalized Attendance Analytics**:
  - Attendance rate KPI cards with institutional **75% minimum threshold benchmark**.
  - Recharts Subject-wise Bar Chart comparison.
  - Class Presence vs Absence Pie Chart.
  - **Low Attendance Warning Alerts** for courses falling at or below 75%.
- **Safe Margin Calculator**: Forecasts how many classes can be safely skipped or how many consecutive classes must be attended to regain exam eligibility.
- **Academic Profile & Biometric Status**: Academic credentials and privacy-preserved face enrollment status.

---

## 🛠️ Technology Stack

### Frontend
- **Framework**: React 18 with Vite
- **Styling**: Tailwind CSS & PostCSS
- **Icons**: Lucide React
- **Data Visualization**: Recharts
- **Face AI & Recognition**: `@vladmandic/face-api`
- **Webcam Capture**: `react-webcam`
- **Routing**: React Router DOM (v6) with Protected Role Guards
- **HTTP Client**: Axios with JWT Bearer Interceptors

### Backend
- **Runtime**: Node.js & Express.js
- **Database**: MongoDB & Mongoose
- **Security**: JWT (JSON Web Tokens), bcryptjs, Helmet, CORS, Express Rate Limit
- **Validation**: express-validator

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Node.js (v18.0.0 or higher)
- MongoDB Database (Local instance or MongoDB Atlas Cluster)

### 2. Backend Setup
```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Configure environment variables
# Copy .env.example to .env and configure your variables
cp .env.example .env

# Start backend development server
npm run dev
```
Backend will be live at `http://localhost:5000`.

### 3. Frontend Setup
```bash
# Navigate to client directory
cd client

# Install dependencies
npm install

# Start frontend development server
npm run dev
```
Frontend will be live at `http://localhost:5173`.

---

## 🔐 Sample Demo Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@example.com` | `Admin@123` |
| **Faculty** | `faculty@example.com` | `Password@123` |
| **Student** | `student@example.com` | `Password@123` |

*(Quick-fill buttons are available on the login page to easily pre-fill credentials for testing).*

---

## 🔒 Biometric Security & Privacy

Raw photographs are processed purely client-side in the browser. Only mathematically irreversible 128-dimensional floating point feature vectors are stored in the database.
