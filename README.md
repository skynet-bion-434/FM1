# FindMe - Campus Navigation System

A web application that helps students navigate campus, find study spaces, and connect with friends.

## Features

- **Campus Navigation**: Browse available study spaces and rooms
- **Friend Tracking**: See where your friends are studying
- **Photo Sharing**: Share photos of study spots
- **Real-time Updates**: Live occupancy tracking
- **User Profiles**: Manage your account and preferences
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **PWA Support**: Install as app on mobile devices

## Project Structure

```
findme-website/
├── frontend/
│   ├── css/               # Stylesheets for all pages
│   ├── js/                # JavaScript functionality
│   ├── assets/            # Images, icons, and uploads
│   └── *.html             # All HTML pages
├── backend/
│   ├── api/               # API endpoints
│   ├── includes/          # Shared PHP files
│   ├── uploads/           # Server-side file storage
│   └── process/           # Form processing scripts
├── admin/                 # Admin panel files
└── database/              # Database schema and migrations
```

## Setup Instructions

### 1. File Placement
1. Place all files in your web server directory (e.g., `htdocs`, `www`, or `/var/www/html`)
2. Ensure the folder structure matches exactly as shown above
3. Set proper file permissions: `chmod 755` for folders, `chmod 644` for files

### 2. Web Server Configuration
- **Apache**: Enable mod_rewrite for clean URLs
- **Nginx**: Configure proper rewrite rules
- **PHP**: Ensure PHP 7.4+ is installed with MySQL support

### 3. Database Setup
1. Create a MySQL database named `findme_db`
2. Import the SQL schema from `/database/findme.sql`
3. Update database credentials in `/backend/includes/config.php`

### 4. Configuration
1. Update base URLs in `/backend/includes/config.php`
2. Configure file upload settings in `/backend/includes/config.php`
3. Set up email settings for notifications

## Default Login Accounts

- **Student Account**: student@university.edu / 123456
- **Faculty Account**: professor@university.edu / 123456
- **Admin Account**: admin@university.edu / admin123

## Technologies Used

- **Frontend**: HTML5, CSS3, JavaScript, Font Awesome Icons
- **Backend**: PHP 7.4+, MySQL 5.7+
- **Security**: Prepared statements, password hashing, XSS protection
- **Additional**: PWA capabilities, responsive design

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/backend/api/auth.php` | POST | User authentication |
| `/backend/api/friends.php` | GET/POST | Friend management |
| `/backend/api/locations.php` | GET | Location data |
| `/backend/api/memories.php` | GET/POST | Photo management |
| `/backend/api/profile.php` | GET/PUT | User profiles |
| `/backend/api/search.php` | GET | Search functionality |

## Browser Support

- ✅ Chrome 70+ (recommended)
- ✅ Firefox 65+
- ✅ Safari 12+
- ✅ Edge 79+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## Development Notes

### Session Management
- Frontend uses localStorage for session data
- Backend uses PHP sessions with secure cookies
- Automatic logout after 60 minutes of inactivity

### File Uploads
- Maximum file size: 5MB for images
- Allowed types: JPG, PNG, GIF
- Uploads are stored in `/backend/uploads/`
- Images are resized to optimize loading

### Security Features
- Password hashing with bcrypt
- SQL injection prevention with prepared statements
- XSS protection with output encoding
- CSRF protection for form submissions
- File upload validation

### Performance Optimizations
- Client-side caching for static assets
- Database query optimization
- Image compression for faster loading
- Lazy loading for images and content

## Troubleshooting

### Common Issues
1. **Page not found errors**: Check if mod_rewrite is enabled
2. **Database connection errors**: Verify database credentials
3. **File upload errors**: Check file permissions on uploads directory
4. **Session errors**: Ensure cookies are enabled

### Debug Mode
To enable debug mode, edit `/backend/includes/config.php`:
```php
define('DEBUG_MODE', true);
```

This will display detailed error messages for development.

## Deployment Checklist

- [ ] Database imported and configured
- [ ] File permissions set correctly
- [ ] Config files updated with production values
- [ ] SSL certificate installed
- [ ] Backup system configured
- [ ] Error logging enabled
- [ ] Debug mode disabled in production

## License

This project is developed for educational purposes. Please ensure proper licensing for production use.

## Support

For technical support or questions:
1. Check the troubleshooting section above
2. Verify all installation steps were followed
3. Ensure your server meets the minimum requirements
4. Consult the documentation in each directory

---

**Version**: 1.0.0  
**Last Updated**: September 2025  
**Developed By**: Antik M & Aqib A 
**Contact**: findme.support@gmail.com