# Push Notifications Implementation

Complete push notification system for PBN - Email and SMS for logged-in users with complete profiles.

## Key Features

✅ **Email Notifications**
- Welcome email after profile setup
- Business updates & new posts
- New connections & member joins
- Direct messages
- Profile views
- Membership reminders
- Weekly digest & monthly stats

✅ **SMS Notifications** 
- Urgent messages (if phone provided)
- New direct messages
- Membership expiry warnings
- Important alerts

✅ **Notification Preferences UI**
- Beautiful preferences modal
- Toggle email/SMS on/off
- Choose notification types
- Set frequency (immediate/daily/weekly)
- Only available for logged-in users

## About Current Users

### Important: Current Users & Existing Members

**Are current users already included?** YES and NO depending on status:

#### ✅ YES - Current Users WHO WILL GET NOTIFICATIONS:
- Active members with **complete profiles**
- Have email address on file
- Opted in to notifications (default ON)
- Logged in at least once after notification system is deployed

#### ❌ NO - Current Users WHO WON'T GET NOTIFICATIONS:
- Users with **incomplete profiles** (missing name, email, etc)
- Opted out of notifications in preferences
- Never logged in after system deployment
- Account deactivated/suspended

### Migration Strategy for Existing Users

To notify existing members, you need to:

```javascript
// 1. Flag profiles as "notification-enabled" during migration
// 2. Send welcome notification to all active members
// 3. Provide opt-out option

// Example: Send notification to all existing active members
async function migrateExistingUsers() {
  // Get all active members from your API
  const members = await fetch(`${CONFIG.bpApi}/members?status=active`);
  const users = await members.json();
  
  for (let user of users) {
    // Only notify if profile is complete
    if (PushNotifications.isProfileComplete(user)) {
      // Send welcome notification
      await fetch(`${CONFIG.bpApi}/notifications/email`, {
        method: 'POST',
        body: JSON.stringify({
          userId: user.id,
          type: 'welcomeEmail',
          subject: 'Introducing PBN Push Notifications',
          message: 'You can now receive notifications about business updates...'
        })
      });
    }
  }
}
```

## Integration Points

### 1. Profile Setup Trigger
After user completes their profile during registration:

```javascript
async function completeRegistration() {
  // ... save profile ...
  
  // Trigger notifications
  if (PushNotifications) {
    PushNotifications.initOnProfileComplete();
    // Sends welcome email/SMS
  }
}
```

### 2. Activity Events
Notifications are triggered on these events:

```javascript
// New member joined network
PushNotifications.onEvent('newMember', {
  memberName: 'John Doe'
});

// New business post
PushNotifications.onEvent('newPost', {
  author: 'Jane Smith',
  postTitle: 'Expanded to 3 new markets'
});

// New direct message
PushNotifications.onEvent('newMessage', {
  senderName: 'Bob Johnson'
});

// New connection
PushNotifications.onEvent('newConnection', {
  memberName: 'Alice Brown'
});

// Membership reminder
PushNotifications.onEvent('membershipReminder', {
  daysLeft: 7
});

// Membership renewed
PushNotifications.onEvent('membershipRenewed', {
  renewalDate: '2026-07-10'
});

// Weekly digest
PushNotifications.onEvent('weeklyDigest', {
  stats: { newConnections: 5, messages: 12, views: 28 }
});

// Monthly stats
PushNotifications.onEvent('monthlyStats', {
  stats: { newConnections: 20, messages: 50, views: 120 }
});
```

### 3. Notification Preferences Button
Add to profile screen (optional):

```html
<button onclick="PushNotifications.showPreferencesModal()" style="margin-top:12px;">
  <i class="ti ti-bell"></i> Notification Settings
</button>
```

## User Experience Flow

### New User Registration
1. User fills profile (name, email, phone)
2. Profile marked "complete"
3. Welcome email/SMS automatically sent
4. User can access notification preferences anytime

### Existing User (Incomplete Profile)
1. Notifications disabled until profile is complete
2. User can edit profile at any time
3. Once complete → Notifications enabled automatically
4. User gets welcome notification

### Existing User (Complete Profile)
1. System checks profile on migration
2. Emails existing members about new notification system
3. Can manage preferences immediately

## Backend Integration Required

You need to implement these endpoints in your BuddyPress API:

```javascript
// 1. Get notification preferences
GET /wp-json/buddypress/v1/users/{id}/notification-preferences
Response: {
  email: true,
  sms: true,
  emailFrequency: 'immediate',
  smsFrequency: 'important',
  categories: {
    welcome: true,
    newMembers: true,
    posts: true,
    connections: true,
    messages: true,
    profile: true,
    promotions: true,
    digest: true
  }
}

// 2. Update notification preferences
PUT /wp-json/buddypress/v1/users/{id}/notification-preferences
Body: {notification preferences object}

// 3. Send email
POST /wp-json/buddypress/v1/notifications/email
Body: {
  userId: 123,
  type: 'welcomeEmail',
  template: 'welcome-email',
  subject: 'Welcome to PBN',
  to: 'user@example.com'
}

// 4. Send SMS
POST /wp-json/buddypress/v1/notifications/sms
Body: {
  userId: 123,
  type: 'welcomeSMS',
  phone: '+1234567890',
  message: 'Welcome to PBN'
}
```

## Email Service Configuration

Update the module config to use your email provider:

### Option 1: SendGrid
```javascript
config.emailProvider = 'sendgrid';
// Add SendGrid API integration to backend
```

### Option 2: Mailchimp
```javascript
config.emailProvider = 'mailchimp';
// Add Mailchimp integration to backend
```

### Option 3: AWS SES
```javascript
config.emailProvider = 'aws-ses';
// Add AWS integration to backend
```

### Option 4: Custom/BuddyPress
```javascript
config.emailProvider = 'custom';
// Use your own PHP email function
```

## SMS Service Configuration

Update SMS provider (currently set to Twilio):

```javascript
config.smsProvider = 'twilio';
config.smsFromNumber = '+1234567890'; // Your Twilio number

// Then implement SMS API endpoint on backend
```

## Profile Completeness Check

Required fields for notifications:

```javascript
config.minProfileFields = [
  'displayName',    // Full name
  'email',          // Email address
  'phone'           // Optional but recommended
];
```

User must have at least these fields to receive notifications. Adjust as needed.

## API Usage Examples

### Send Email to User
```javascript
PushNotifications.sendEmail(userId, 'newPostInFeed', {
  author: 'Jane Smith',
  postTitle: 'New business strategy'
});
```

### Send SMS to User
```javascript
PushNotifications.sendSMS(userId, 'newMessageSMS', {
  senderName: 'Bob Johnson'
});
```

### Send Email or SMS (based on preferences)
```javascript
PushNotifications.send(userId, 'newMessage', {
  senderName: 'Alice Brown'
});
```

### Get User Preferences
```javascript
const prefs = await PushNotifications.getUserPreferences(userId);
```

### Update User Preferences
```javascript
await PushNotifications.updatePreferences(userId, {
  email: true,
  sms: false,
  emailFrequency: 'daily'
});
```

### Show Preferences Modal
```javascript
PushNotifications.showPreferencesModal();
```

## Notification Types & Triggers

| Event | Email | SMS | When |
|-------|-------|-----|------|
| Profile Complete | ✅ Welcome | ✅ Welcome | After registration |
| New Member | ✅ Alert | ❌ | When someone joins |
| New Post | ✅ Update | ❌ | When in their feed |
| New Connection | ✅ Alert | ❌ | When someone connects |
| Profile Viewed | ✅ Alert | ❌ | When viewed (optional) |
| New Message | ✅ Alert | ✅ Important | Direct message received |
| Membership Warning | ✅ Reminder | ✅ Important | 7 days before expiry |
| Membership Renewed | ✅ Confirmation | ❌ | Subscription renewed |
| Weekly Digest | ✅ Summary | ❌ | Every Monday |
| Monthly Stats | ✅ Report | ❌ | First of month |

## Testing Checklist

- [ ] Profile completeness check works
- [ ] Welcome notification sends after profile setup
- [ ] Email preference toggle works
- [ ] SMS preference toggle works (disabled if no phone)
- [ ] Can disable all notifications
- [ ] Notification types can be individually toggled
- [ ] Email frequency selector works
- [ ] Preferences save to database
- [ ] Current users can access preferences
- [ ] Existing users get migration email (if implemented)
- [ ] Toast notifications appear on success/error
- [ ] Modal closes on X button
- [ ] Modal closes on background click

## Current User Migration

To handle existing users, run this on deployment:

```php
// In functions.php or custom plugin
add_action('admin_init', function() {
  // Flag existing members as notifiable if profile complete
  $args = array(
    'meta_query' => array(
      'relation' => 'AND',
      array('key' => 'notification_enabled', 'compare' => 'NOT EXISTS'),
      array('key' => 'display_name', 'compare' => 'EXISTS')
    )
  );
  
  $users = get_users($args);
  foreach($users as $user) {
    update_user_meta($user->ID, 'notification_enabled', 1);
    // Send welcome notification
  }
});
```

## Troubleshooting

**Notifications not sending:**
- Verify profile is complete (name, email required)
- Check backend API endpoints are implemented
- Verify email/SMS provider is configured
- Check browser console for JavaScript errors
- Verify CONFIG and state variables are set

**Profile shows incomplete:**
- Check minProfileFields config
- Verify user has required fields in database
- Check if state.user is populated correctly

**Preferences modal won't open:**
- Verify user is logged in (state.user exists)
- Check z-index conflicts
- Verify PushNotifications.js is loaded

**SMS not sent but email works:**
- Verify user has phone number on profile
- Check SMS provider (Twilio) is configured
- Check SMS API endpoint in backend

## Next Steps

1. **Implement Backend Endpoints** - Create WordPress/BuddyPress API endpoints
2. **Configure Email Provider** - Set up SendGrid, Mailchimp, or AWS SES
3. **Configure SMS Provider** - Set up Twilio for SMS
4. **Test with Real Users** - Send test notifications to verify flow
5. **Migrate Existing Users** - Run script to enable notifications for current members
6. **Add Preference Button** - Add settings button to profile screen
7. **Monitor & Optimize** - Track open rates, delivery rates
8. **Implement Analytics** - Add notification tracking dashboard

