# Visitor Management System - TSSEZ

A modern, responsive, full-stack web application for managing visitor registration, entry, exit, and reporting at Tata Steel Special Economic Zone (TSSEZ).

## Features

✅ **Secure Authentication**
- Two-user roles: Administrator and Security Guard
- Secure session management
- Login/Logout functionality

✅ **Dashboard**
- Real-time statistics (Total Visitors, Today's Visitors, Inside Now, Exited Today)
- Recent visitor activity feed
- Quick navigation cards
- Professional industrial design

✅ **Visitor Registration**
- Auto-generated Visitor IDs
- Comprehensive registration form with validation
- Collect visitor details: Name, Mobile, Email, Company, Purpose, Department, ID Proof
- Check-in time recording

✅ **Visitor Management**
- Searchable visitor database
- Filter by name, mobile, visitor ID, and date
- Edit visitor information
- Delete visitor records
- View detailed visitor history

✅ **Entry/Exit Management**
- Record check-in times
- Record check-out times
- View visitors currently inside
- Update visitor status (Inside/Exited)
- Quick check-in interface

✅ **Reports Module**
- Daily visitor reports
- Monthly visitor reports
- Custom date range reports
- Export-friendly table format
- Print functionality

## Technical Stack

- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **Backend:** PHP
- **Database:** MySQL
- **Server:** XAMPP (Local Development)
- **UI Framework:** Custom CSS with Tailwind-like utility classes
- **Icons:** Font Awesome 6.4.0
- **Font:** Poppins (Google Fonts)

## Installation & Setup

### Prerequisites
- XAMPP (or any PHP server)
- MySQL
- Modern web browser

### Step 1: Set Up Database

1. Open MySQL Command Line or phpMyAdmin
2. Execute the SQL file from `database/visitor_management.sql`

```sql
mysql -u root -p < database/visitor_management.sql
```

Or copy-paste the contents into phpMyAdmin.

### Step 2: Configure Database Connection

Edit `php/db.php` and update your database credentials:

```php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', 'your_password');
define('DB_NAME', 'visitor_management');
```

### Step 3: Place Files on Server

1. Copy the entire `public/` folder to your XAMPP htdocs directory:
   ```
   C:\xampp\htdocs\visitor-management\
   ```

2. Start Apache and MySQL from XAMPP Control Panel

### Step 4: Access the Application

Open your browser and navigate to:
```
http://localhost/visitor-management/
```

## Login Credentials

### Demo Accounts

**Administrator:**
- Username: `admin`
- Password: `admin123`

**Security Guard:**
- Username: `guard1`
- Password: `guard123`

## Project Structure

```
visitor-management/
│
├── index.html                    # Login page
├── dashboard.html                # Main dashboard
├── register-visitor.html          # Visitor registration form
├── visitor-list.html              # View all visitors
├── entry-exit.html                # Check-in/Check-out management
├── reports.html                   # Visitor reports
│
├── css/
│   ├── style.css                 # Main styles & components
│   └── dashboard.css             # Dashboard layout styles
│
├── js/
│   ├── login.js                  # Login form handler
│   ├── dashboard.js              # Dashboard functionality
│   └── visitor.js                # Visitor operations (CRUD)
│
├── php/
│   ├── db.php                    # Database connection
│   ├── login.php                 # User authentication
│   ├── check_session.php         # Session verification
│   ├── logout.php                # Logout handler
│   ├── register.php              # Visitor registration
│   ├── fetch.php                 # Fetch visitor data
│   ├── search.php                # Search visitors
│   ├── update.php                # Update visitor info
│   ├── delete.php                # Delete visitor record
│   ├── checkin.php               # Check-in handler
│   ├── checkout.php              # Check-out handler
│   ├── get_dashboard_stats.php   # Dashboard statistics
│   └── generate_report.php       # Report generation
│
├── database/
│   └── visitor_management.sql    # Database schema & demo data
│
└── README.md                      # This file
```

## Key Features Explained

### 1. Dashboard
Displays real-time statistics and recent visitor activities. Security guards and administrators can see at a glance:
- Total number of visitors
- Today's visitors count
- Visitors currently inside the facility
- Visitors who have exited today

### 2. Visitor Registration
Comprehensive form to register new visitors with the following information:
- Visitor Name
- Mobile Number (10-digit validation)
- Email Address (format validation)
- Company Name
- Purpose of Visit
- Person to Meet
- Department
- Visit Date
- Check-In Time
- ID Proof Type (Passport, Aadhar, PAN, License, Voter ID, Employee ID)
- ID Proof Number
- Additional Notes

### 3. Visitor Management
- **Search:** Find visitors by name, mobile number, visitor ID, or email
- **Filter:** View visitors by specific dates
- **Edit:** Modify visitor information anytime
- **Delete:** Remove visitor records (with confirmation)

### 4. Entry/Exit Management
- **Quick Check-In:** Rapidly record visitor check-ins
- **View Inside Visitors:** See all visitors currently in the facility
- **Check-Out:** Record visitor exit times
- **Duration Tracking:** Automatic calculation of visitor duration inside

### 5. Reports
Generate comprehensive reports for:
- **Daily Reports:** All visitors for a specific date
- **Monthly Reports:** Visitors within a month
- **Custom Range:** Visitors within a date range
- **Print Functionality:** Print-friendly report format

## Database Schema

### Admin Table
- `id` - Primary Key
- `name` - Admin name
- `username` - Unique username for login
- `password` - Hashed password
- `role` - Administrator or Security Guard
- `email` - Email address
- `phone` - Phone number
- `created_at` - Creation timestamp
- `active` - Active status

### Visitor Table
- `id` - Primary Key
- `visitor_id` - Unique auto-generated visitor ID
- `visitor_name` - Visitor's full name
- `mobile` - Mobile number
- `email` - Email address
- `company` - Company/Organization name
- `purpose` - Purpose of visit
- `person_to_meet` - Name of person to meet
- `department` - Department to visit
- `visit_date` - Date of visit
- `check_in` - Check-in timestamp
- `check_out` - Check-out timestamp
- `id_type` - Type of ID proof
- `id_number` - ID proof number
- `status` - Inside or Exited
- `notes` - Additional notes

## API Endpoints

### Authentication
- `POST /php/login.php` - User login
- `GET /php/check_session.php` - Verify session
- `GET /php/logout.php` - Logout user

### Visitor Operations
- `POST /php/register.php` - Register new visitor
- `GET /php/fetch.php` - Fetch all visitors or by date
- `GET /php/search.php` - Search visitors
- `POST /php/update.php` - Update visitor information
- `POST /php/delete.php` - Delete visitor record

### Entry/Exit
- `POST /php/checkin.php` - Record check-in
- `POST /php/checkout.php` - Record check-out

### Reports & Statistics
- `GET /php/get_dashboard_stats.php` - Get dashboard statistics
- `GET /php/generate_report.php` - Generate visitor report

## Security Features

✅ **Password Security**
- Passwords are validated during login
- Session management to prevent unauthorized access
- Logout functionality to clear sessions

✅ **Data Validation**
- Server-side validation for all inputs
- Email format validation
- Mobile number validation (10 digits)
- SQL injection prevention using prepared statements

✅ **Access Control**
- Session verification before accessing protected pages
- Two-level role-based access (Admin, Security Guard)

## Browser Compatibility

- Chrome (Latest)
- Firefox (Latest)
- Safari (Latest)
- Edge (Latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Responsive Design

The application is fully responsive and works seamlessly on:
- Desktop computers (1920px and above)
- Tablets (768px to 1024px)
- Mobile phones (320px to 767px)

## Color Theme (Tata-Inspired)

- **Primary Blue:** #003d7a
- **Light Blue:** #1e5a96
- **Accent Blue:** #2e7cb8
- **White:** #ffffff
- **Light Gray:** #f5f7fa
- **Dark Gray:** #333333

## Performance Optimizations

- Minified CSS and JavaScript
- Font Awesome CDN for icons
- Google Fonts CDN for typography
- Database indexing for faster queries
- Responsive images and lazy loading

## Troubleshooting

### Database Connection Error
- Verify MySQL service is running
- Check database credentials in `php/db.php`
- Ensure database `visitor_management` exists

### Login Issues
- Clear browser cache and cookies
- Verify session handling in php.ini
- Check if sessions folder has write permissions

### Page Not Loading
- Verify file paths in relative URLs
- Check browser console for JavaScript errors
- Ensure PHP is properly configured on your server

## Future Enhancements

- 📱 Mobile app version
- 📧 Email notifications
- 🔔 SMS alerts for visitors
- 📊 Advanced analytics dashboard
- 🎫 QR code generation for visitors
- 👥 Multi-facility support
- 🌐 Multi-language support
- 📲 Facial recognition integration

## Support & Contact

For issues or improvements, please contact:
- **Email:** support@tssez.com
- **Department:** IT & Security

## License

This project is proprietary to Tata Steel Special Economic Zone (TSSEZ).

## Version

Current Version: 1.0.0
Last Updated: January 2024

---

**Built with ❤️ for TSSEZ Security**
