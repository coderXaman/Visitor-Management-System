# 🏭 Tata Steel SEZ (TSSEZ) - Visitor Management System

A modern, responsive, full-stack web application for managing visitor registration, gate clearance, entry/exit logging, and reporting at **Tata Steel Special Economic Zone (TSSEZ)**.

![TSSEZ Visitor Management System](https://img.shields.io/badge/Status-Active-brightgreen) ![Next.js](https://img.shields.io/badge/Next.js-16.2.6-black) ![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow) ![License](https://img.shields.io/badge/License-MIT-blue)

---

## 🌟 Key Features

### 🔐 Multi-Role Authentication
- **Administrator Role**: Full access to register visitors, edit details, view reporting suites, and delete records.
- **Security Officer / Guard Role**: Dedicated access for gate officers to register incoming visitors, view logs, and issue clearance.

### 📊 Real-Time Security Control Dashboard
- **Live Metrics**: Real-time counter widgets tracking Total Visitors, Today's Entries, Currently Inside, and Exited Visitors.
- **Recent Visitor Activity**: Live audit feed displaying recent check-ins with status badges.
- **Quick Operations**: One-click navigation to key security tasks.

### 📝 Visitor Registration & Digital Gate Passes
- **Auto-Generated Visitor IDs**: Sequential, standardized ID assignment (e.g. `TSSEZ-0008`).
- **Comprehensive Entry Form**: Captures Visitor Name, Mobile, Email, Company, Purpose, Host Officer, Department, ID Proof Type & ID Number.
- **Live Timestamps**: Automatically pre-fills current system date (`YYYY-MM-DD`) and check-in time (`HH:MM AM/PM`).
- **Digital Gate Passes**: Generates printable Visitor Gate Passes complete with QR/barcode placeholders, host details, and signature fields.

### 🚪 Entry & Exit Clearance Management
- **Live Tracking**: Live tracking of all active visitors currently inside TSSEZ premises.
- **One-Click Check-Out**: Custom modal confirmation dialogs for recording exit timestamps.

### 📈 System Reporting Suite
- **Dynamic Analytics**: Real-time calculated cards for Today's Entries, Monthly Entries, Active Visitors Inside, and Exited Count.
- **Search & Filters**: Query the database by Visitor Name, Mobile Number, Visitor ID, or Date.
- **Print & Export Suite**: Built-in `@media print` support to print formatted security reports.

---

## 🛠️ Technical Stack

- **Framework**: [Next.js](https://nextjs.org/) (React 19)
- **Frontend Architecture**: HTML5, CSS3 (Vanilla Design System with Custom Variables), JavaScript (ES6 Modules & LocalStorage Persistence)
- **Backend / API Options**: Next.js API Routes / PHP Backend Scripts (`public/php/`)
- **Styling**: Modern CSS Grid/Flexbox, Glassmorphism, Google Fonts (`Poppins` & `Inter`), Font Awesome 6.4.0
- **Database Support**: Client-side LocalStorage cache & MySQL (`visitor_management.sql`)

---

## 🚀 Quick Start Guide

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- `npm` or `pnpm`

### Installation & Setup

1. **Clone the Repository**
   ```bash
   git clone https://github.com/coderXaman/Visitor-Management-System.git
   cd Visitor-Management-System
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Run Development Server**
   ```bash
   npm run dev
   ```

4. **Access the Portal**
   Open your browser and navigate to:
   ```text
   http://localhost:3000/
   ```

---

## 🔒 Default Logins

| Role | Username | Permissions |
| :--- | :--- | :--- |
| **Administrator** | `admin` | Full Access (Create, Read, Update, Delete, Reports) |
| **Security Guard** | `guard1` | Gate Clearance (Register & View Only) |

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more details.

---

&copy; 2026 **Tata Steel Special Economic Zone (TSSEZ)**. All Rights Reserved.
