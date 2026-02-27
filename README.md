# Jaipur National University College Website

A static website for Jaipur National University that provides an online study portal with AI-powered assistance, material uploads, and user management.

## Features

- **User Registration & Login**: Register for a free 7-day trial with 10,000 AI bot points
- **Role-based Access**: Admin, Faculty, and Student dashboards
- **AI Bot**: Premium feature with simulated AI responses (200 points per query)
- **Material Management**: Faculty can upload study materials (files or YouTube links)
- **Offline Support**: Service worker for offline functionality
- **Responsive Design**: Works on desktop and mobile devices

## Setup Instructions

### Option 1: Run Locally (Recommended)

1. **Download the Files**:
   - Download all the HTML, CSS, JS files and folders
   - Or clone this repository

2. **Open in Browser**:
   - Open `index.html` in your web browser
   - The website will work completely offline once loaded

3. **First Time Setup**:
   - Click "Register/Login" on the homepage
   - Click "Register" to create a new account
   - Fill in your details and select your role/stream
   - You'll receive a username and password for login

### Option 2: Host on Web Server

1. **Upload Files**:
   - Upload all files to your web server
   - Ensure the server supports static file serving

2. **Access the Site**:
   - Navigate to your domain/index.html
   - The site will be accessible online

## User Roles

### Admin
- Manage faculty members
- Add/edit subjects for each stream
- Access admin dashboard

### Faculty
- Upload study materials (PDFs, documents, YouTube links)
- Access faculty dashboard

### Student
- View study materials uploaded by faculty
- Access AI bot (requires premium subscription)
- Access course-specific pages

## AI Bot Usage

- **Free Trial**: 7 days with 10,000 bot points
- **Premium**: ₹500/month for unlimited access
- **Points System**: 200 points per AI query
- **Simulated Responses**: Provides educational AI-like responses

## Browser Compatibility

- Chrome 70+
- Firefox 65+
- Safari 12+
- Edge 79+

## Offline Functionality

The website includes a service worker that caches essential files for offline use. Once loaded, the site works without an internet connection.

## File Structure

```
/
├── index.html          # Homepage
├── dgs.html           # Login/Register page
├── dashboard.html     # User dashboard
├── ai-bot.html        # AI Bot interface
├── bca-general.html   # BCA General course page
├── bca-ai-ml.html     # BCA AI/ML course page
├── bca-cyber-security.html  # BCA Cyber Security course page
├── style.css          # Main stylesheet
├── script.js          # General scripts
├── ai-bot.js          # AI Bot functionality
├── service-worker.js  # Offline support
└── uploads/           # Directory for uploaded files (if used)
```

## Data Storage

All data is stored locally in the browser using localStorage:
- User accounts
- Study materials
- Premium subscriptions
- Subject lists

**Note**: Data persists only in the browser. Clearing browser data will reset everything.

## Development

This is a static website with no backend dependencies. All functionality is implemented using:
- HTML5
- CSS3
- JavaScript (ES6+)
- localStorage API
- Service Workers

## License

This project is for educational purposes.

## Support

For issues or questions, please check the browser console for error messages or contact the developer.
