# PBN Notifications - Backend Setup Guide

Complete BuddyPress integration for email notifications using your own email system.

## What's Included

✅ **BuddyPress REST API Integration**
- Nonce-based authentication (WordPress security)
- User preference endpoints
- Notification endpoints

✅ **Email System**
- Uses `info@prestigebusinessnetwork.com`
- WordPress native `wp_mail()` function
- Compatible with all email providers

✅ **SMS Support (Optional)**
- Twilio integration for SMS
- Only sends to users who opted in
- Configurable

✅ **User Preferences**
- Notification opt-in/opt-out
- Category-based preferences
- Frequency settings

## Installation

### Option 1: As a Plugin (Recommended)

1. Create directory:
```
wp-content/plugins/pbn-notifications/
```

2. Create plugin file:
```
wp-content/plugins/pbn-notifications/pbn-notifications.php
```

3. Copy content from `pbn-notifications-backend.php` into that file

4. Add plugin header:
```php
<?php
/**
 * Plugin Name: PBN Notifications
 * Description: Email and SMS notifications for PBN members
 * Version: 1.0
 * Author: Prestige Business Network
 * License: GPL v2 or later
 */

// Plugin code here...
```

5. Activate in WordPress Admin → Plugins

### Option 2: In Theme functions.php

1. Copy content from `pbn-notifications-backend.php` 
2. Paste into `wp-content/themes/your-theme/functions.php`

## Configuration

### Set Your Email Address

Add to `wp-config.php`:
```php
// Email configuration
define('PBN_EMAIL_FROM', 'info@prestigebusinessnetwork.com');
define('PBN_EMAIL_FROM_NAME', 'Prestige Business Network');
```

Or modify in the PHP file directly:
```php
define('PBN_EMAIL_FROM', 'info@prestigebusinessnetwork.com');
define('PBN_EMAIL_FROM_NAME', 'Prestige Business Network');
```

### Configure Email Service (Optional)

Your server will use WordPress's native email system which uses:
- **Default:** Your server's sendmail/postfix
- **Better:** Configure SMTP plugin like WP Mail SMTP
- **Best:** Use AWS SES, SendGrid, Mailgun, or similar

**Recommended: Install WP Mail SMTP**

1. Go to Plugins → Add New
2. Search "WP Mail SMTP"
3. Install and activate
4. Go to Settings → Email
5. Configure with your email provider

### Configure SMS (Optional - Only if you want SMS)

Add to `wp-config.php`:
```php
// Twilio SMS Configuration
define('PBN_TWILIO_SID', 'your_twilio_account_sid');
define('PBN_TWILIO_TOKEN', 'your_twilio_auth_token');
define('PBN_TWILIO_NUMBER', '+1234567890'); // Your Twilio phone number
```

Get Twilio credentials at: https://www.twilio.com/console

If not configured, SMS will be silently skipped.

## BuddyPress REST API Endpoints

### 1. Get User Notification Preferences
```
GET /wp-json/buddypress/v1/users/{user_id}/notification-preferences
```

**Headers:**
```
X-WP-Nonce: {nonce_value}
```

**Response:**
```json
{
  "email": true,
  "sms": true,
  "emailFrequency": "immediate",
  "smsFrequency": "important",
  "categories": {
    "welcome": true,
    "newMembers": true,
    "posts": true,
    "connections": true,
    "messages": true,
    "profile": true,
    "promotions": true,
    "digest": true
  }
}
```

### 2. Update User Notification Preferences
```
PUT /wp-json/buddypress/v1/users/{user_id}/notification-preferences
```

**Headers:**
```
X-WP-Nonce: {nonce_value}
Content-Type: application/json
```

**Body:**
```json
{
  "email": true,
  "sms": false,
  "emailFrequency": "daily",
  "categories": {
    "welcome": true,
    "posts": true,
    "messages": true,
    "digest": false
  }
}
```

### 3. Send Email Notification
```
POST /wp-json/buddypress/v1/notifications/email
```

**Headers:**
```
X-WP-Nonce: {nonce_value}
Content-Type: application/json
```

**Body:**
```json
{
  "userId": 123,
  "type": "welcomeEmail",
  "template": "welcome-email",
  "subject": "Welcome to Prestige Business Network",
  "to": "user@example.com",
  "data": {
    "name": "John Doe"
  }
}
```

### 4. Send SMS Notification
```
POST /wp-json/buddypress/v1/notifications/sms
```

**Headers:**
```
X-WP-Nonce: {nonce_value}
Content-Type: application/json
```

**Body:**
```json
{
  "userId": 123,
  "type": "newMessageSMS",
  "phone": "+1234567890",
  "message": "You have a new message from Jane Smith"
}
```

## Frontend Integration

The frontend `push-notifications.js` will automatically use these endpoints.

### Update Frontend Configuration

In `push-notifications.js`, ensure your API base is set:

```javascript
const config = {
  siteUrl: 'https://prestigebusinessnetwork.com',
  appName: 'Prestige Business Network',
  ...
};
```

The module will use:
```
{siteUrl}/wp-json/buddypress/v1/notifications/email
{siteUrl}/wp-json/buddypress/v1/notifications/sms
{siteUrl}/wp-json/buddypress/v1/users/{userId}/notification-preferences
```

## Database Tables

The plugin creates one table:

### `wp_pbn_notifications`

Logs all sent notifications:

```sql
CREATE TABLE wp_pbn_notifications (
  id mediumint(9) PRIMARY KEY AUTO_INCREMENT,
  user_id bigint(20) NOT NULL,
  type varchar(20) NOT NULL,
  notification_type varchar(50) NOT NULL,
  recipient varchar(255) NOT NULL,
  sent_at datetime,
  KEY user_id (user_id),
  KEY sent_at (sent_at)
);
```

**Columns:**
- `id` - Notification log ID
- `user_id` - WordPress user ID
- `type` - 'email' or 'sms'
- `notification_type` - Type of notification (welcomeEmail, newPost, etc)
- `recipient` - Email or phone number
- `sent_at` - Timestamp when sent

### Query Examples

```sql
-- Get all emails sent to a user
SELECT * FROM wp_pbn_notifications 
WHERE user_id = 123 AND type = 'email'
ORDER BY sent_at DESC;

-- Count notifications sent this week
SELECT COUNT(*) FROM wp_pbn_notifications
WHERE sent_at >= DATE_SUB(NOW(), INTERVAL 7 DAY);

-- Get failed notifications (check logs)
SELECT * FROM wp_pbn_notifications
WHERE type = 'email' AND sent_at IS NULL;
```

## Email Templates

Emails are generated dynamically with default HTML templates. To customize:

### Option 1: Use Default Templates

Default templates are included in the PHP code:
- `welcome-email`
- `new-member-email`
- `new-post-email`
- `new-message-email`
- `weekly-digest-email`

### Option 2: Create Custom Templates

Create directory in your theme:
```
wp-content/themes/your-theme/pbn-email-templates/
```

Create template file:
```
wp-content/themes/your-theme/pbn-email-templates/welcome-email.php
```

Template example:
```php
<?php
// Variables available: $name, $email, etc (passed as $data)
?>
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; }
    .container { max-width: 600px; margin: 0 auto; }
    .header { background-color: #4a8fd4; color: white; padding: 20px; }
    .content { padding: 20px; }
    .footer { background-color: #f5f5f5; padding: 20px; text-align: center; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Welcome to Prestige Business Network</h1>
    </div>
    <div class="content">
      <p>Hi <?php echo htmlspecialchars($name); ?>,</p>
      <p>Thank you for joining PBN!</p>
    </div>
    <div class="footer">
      <p>&copy; 2026 Prestige Business Network</p>
    </div>
  </div>
</body>
</html>
```

## Testing

### Test Email Sending

1. Log into WordPress admin
2. Go to a user's profile
3. In JavaScript console, run:

```javascript
// Make sure you're logged in first
PushNotifications.sendEmail(pbnNotifications.userId, 'welcomeEmail', {
  name: 'Test User'
});
```

Or via API directly:

```bash
curl -X POST https://yoursite.com/wp-json/buddypress/v1/notifications/email \
  -H "X-WP-Nonce: YOUR_NONCE" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 123,
    "type": "welcomeEmail",
    "template": "welcome-email",
    "subject": "Test Email",
    "to": "test@example.com",
    "data": {"name": "Test User"}
  }'
```

### Test SMS Sending (if configured)

```javascript
PushNotifications.sendSMS(pbnNotifications.userId, 'newMessageSMS', {
  senderName: 'Test Sender'
});
```

### Check Notification Log

In WordPress admin, create a simple page to view logs:

```php
<?php
global $wpdb;
$table = $wpdb->prefix . 'pbn_notifications';
$notifications = $wpdb->get_results("
  SELECT * FROM $table 
  ORDER BY sent_at DESC 
  LIMIT 50
");

foreach ($notifications as $notification) {
  echo $notification->sent_at . ' - ' . 
       $notification->type . ' to ' . 
       $notification->recipient . '<br>';
}
?>
```

## Migration for Existing Users

### Automatic Migration

When you activate the plugin, it automatically:
1. Creates notification preferences for all existing users
2. Sets defaults to receive all notifications
3. Stores in `wp_usermeta` table

### Manual Migration

Run in WordPress admin:
```
https://yoursite.com/wp-admin/?pbn_migrate=1
```

Or in WordPress console:
```php
pbn_migrate_existing_users();
```

## Troubleshooting

### Emails not sending

1. **Check WordPress email configuration**
   ```php
   // In functions.php
   error_log(sprintf('From: %s', get_option('admin_email')));
   ```

2. **Enable mail logging:**
   ```php
   add_filter('wp_mail', function($atts) {
     error_log('Email sent: ' . $atts['to'] . ' - ' . $atts['subject']);
     return $atts;
   });
   ```

3. **Check mail logs:**
   - Look in `/var/log/mail.log` on Linux
   - Check email provider dashboard

### API returns 403 Forbidden

1. User not logged in - Session expired
2. Nonce invalid - Refresh page
3. User permissions - Check `get_current_user_id()`

### SMS not sending

1. Twilio credentials not configured
2. Invalid phone number format
3. Twilio account doesn't have SMS enabled

Check logs:
```php
error_log('Twilio SID: ' . PBN_TWILIO_SID);
```

## Security Considerations

✅ **Implemented:**
- Nonce verification (CSRF protection)
- User permission checks (users can only modify their own preferences)
- Input validation
- Admin-only certain operations
- Database prepared statements

⚠️ **Additional Steps:**
1. Never expose Twilio/email credentials in frontend code
2. Use WordPress constants defined in `wp-config.php`
3. Rate limit API calls if needed
4. Add GDPR compliance for storing phone numbers
5. Implement "right to be forgotten" for notification logs

## Performance

For high-volume notifications:

1. **Use WordPress cron for batch sending:**
   ```php
   wp_schedule_event(time(), 'hourly', 'pbn_send_batch_emails');
   add_action('pbn_send_batch_emails', 'pbn_process_email_queue');
   ```

2. **Queue notifications instead of sending immediately:**
   ```php
   // Store in queue table, process in background
   ```

3. **Monitor database:**
   - Add indexes on `user_id` and `sent_at` columns
   - Archive old notification logs monthly

## Support

For issues:

1. Check WordPress debug log: `wp-content/debug.log`
2. Check PHP error logs
3. Verify BuddyPress is installed and activated
4. Verify all API endpoints are registered (check `/wp-json/buddypress/v1/`)
5. Test with cURL or Postman

## Next Steps

1. ✅ Install plugin
2. ✅ Configure email
3. ✅ Test email sending
4. ✅ Add notification preferences button to profile
5. ⏳ Implement batch email processing
6. ⏳ Add email template customization UI
7. ⏳ Add notification analytics dashboard
8. ⏳ Implement email list management (unsubscribe)
