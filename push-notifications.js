/**
 * PBN Push Notifications Module
 * Handles email and SMS notifications for logged-in users
 * Sends after profile setup is complete
 */

const PushNotifications = (() => {
  const config = {
    // Email service configuration
    emailProvider: 'sendgrid', // or 'mailchimp', 'aws-ses', 'custom'
    emailFrom: 'notifications@prestigebusinessnetwork.com',
    emailFromName: 'Prestige Business Network',
    
    // SMS service configuration
    smsProvider: 'twilio', // or 'sns', 'nexmo', 'custom'
    smsFromNumber: '+1234567890', // Your Twilio number
    
    // Notification settings
    enableEmail: true,
    enableSMS: true,
    requireProfileComplete: true,
    minProfileFields: ['displayName', 'email', 'phone'], // Required for notifications
  };

  // Notification types and templates
  const notificationTemplates = {
    // Account notifications
    welcomeEmail: {
      subject: 'Welcome to Prestige Business Network',
      template: 'welcome-email',
      type: 'email'
    },
    welcomeSMS: {
      subject: 'Welcome to PBN',
      template: 'welcome-sms',
      type: 'sms'
    },
    
    // Activity notifications
    newMemberJoined: {
      subject: 'New Member Alert: {memberName} Joined PBN',
      template: 'new-member-email',
      type: 'email'
    },
    newPostInFeed: {
      subject: 'New Business Update from {author}',
      template: 'new-post-email',
      type: 'email'
    },
    newConnection: {
      subject: '{memberName} Added You as a Connection',
      template: 'new-connection-email',
      type: 'email'
    },
    profileViewed: {
      subject: '{memberName} Viewed Your Profile',
      template: 'profile-viewed-email',
      type: 'email'
    },
    
    // Message notifications
    newMessage: {
      subject: 'New Message from {senderName}',
      template: 'new-message-email',
      type: 'email'
    },
    newMessageSMS: {
      subject: 'New Message',
      template: 'new-message-sms',
      type: 'sms'
    },
    
    // Promotion notifications
    membershipReminder: {
      subject: 'Your PBN Membership Expires in 7 Days',
      template: 'membership-reminder-email',
      type: 'email'
    },
    membershipRenewal: {
      subject: 'PBN Membership Renewed',
      template: 'membership-renewal-email',
      type: 'email'
    },
    
    // Network notifications
    weeklyDigest: {
      subject: 'Your Weekly PBN Digest',
      template: 'weekly-digest-email',
      type: 'email'
    },
    monthlyStats: {
      subject: 'Your Monthly PBN Statistics',
      template: 'monthly-stats-email',
      type: 'email'
    }
  };

  /**
   * Check if user profile is complete
   */
  function isProfileComplete(user) {
    if (!user) return false;
    
    // Check required fields
    const required = config.minProfileFields;
    for (let field of required) {
      if (!user[field]) return false;
    }
    
    return true;
  }

  /**
   * Get user notification preferences
   */
  async function getUserPreferences(userId) {
    try {
      const res = await fetch(`${CONFIG.bpApi}/users/${userId}/notification-preferences`, {
        headers: getHeaders()
      });
      
      if (!res.ok) {
        // Return defaults if not found
        return {
          email: true,
          sms: true,
          emailFrequency: 'immediate', // immediate, daily, weekly
          smsFrequency: 'important',    // important, daily, weekly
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
        };
      }
      
      return await res.json();
    } catch (e) {
      console.error('Error fetching notification preferences:', e);
      return null;
    }
  }

  /**
   * Update user notification preferences
   */
  async function updatePreferences(userId, preferences) {
    try {
      const res = await fetch(`${CONFIG.bpApi}/users/${userId}/notification-preferences`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(preferences)
      });
      
      if (!res.ok) throw new Error('Failed to update preferences');
      return await res.json();
    } catch (e) {
      console.error('Error updating preferences:', e);
      throw e;
    }
  }

  /**
   * Send email notification
   */
  async function sendEmail(userId, notificationType, data = {}) {
    if (!config.enableEmail) return;
    
    const user = state.user;
    if (!user || !user.email) return;
    
    if (config.requireProfileComplete && !isProfileComplete(user)) {
      console.log('Profile not complete - skipping email notification');
      return;
    }

    const template = notificationTemplates[notificationType];
    if (!template || template.type !== 'email') return;

    try {
      const res = await fetch(`${CONFIG.bpApi}/notifications/email`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          userId,
          type: notificationType,
          template: template.template,
          subject: replaceVariables(template.subject, data),
          data,
          to: user.email,
          preferences: await getUserPreferences(userId)
        })
      });

      if (!res.ok) throw new Error('Email send failed');
      
      console.log(`Email sent: ${notificationType}`);
      return await res.json();
    } catch (e) {
      console.error(`Error sending email (${notificationType}):`, e);
    }
  }

  /**
   * Send SMS notification
   */
  async function sendSMS(userId, notificationType, data = {}) {
    if (!config.enableSMS) return;
    
    const user = state.user;
    if (!user || !user.phone) return;

    if (config.requireProfileComplete && !isProfileComplete(user)) {
      console.log('Profile not complete - skipping SMS notification');
      return;
    }

    const template = notificationTemplates[notificationType];
    if (!template || template.type !== 'sms') return;

    try {
      const res = await fetch(`${CONFIG.bpApi}/notifications/sms`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          userId,
          type: notificationType,
          template: template.template,
          message: replaceVariables(template.subject, data),
          data,
          phone: user.phone,
          preferences: await getUserPreferences(userId)
        })
      });

      if (!res.ok) throw new Error('SMS send failed');
      
      console.log(`SMS sent: ${notificationType}`);
      return await res.json();
    } catch (e) {
      console.error(`Error sending SMS (${notificationType}):`, e);
    }
  }

  /**
   * Send notification (email or SMS based on preferences)
   */
  async function send(userId, notificationType, data = {}) {
    const user = state.user;
    if (!user) return;

    if (config.requireProfileComplete && !isProfileComplete(user)) {
      console.log('Profile not complete - skipping notifications');
      return;
    }

    const prefs = await getUserPreferences(userId);
    if (!prefs) return;

    // Send email if enabled
    if (prefs.email && config.enableEmail) {
      await sendEmail(userId, notificationType, data);
    }

    // Send SMS if enabled and important
    if (prefs.sms && config.enableSMS && (notificationType.includes('Message') || prefs.smsFrequency !== 'daily')) {
      await sendSMS(userId, notificationType, data);
    }
  }

  /**
   * Trigger notification on event
   */
  async function onEvent(eventType, data = {}) {
    if (!state.user) return;

    switch(eventType) {
      case 'profileComplete':
        await send(state.user.id, 'welcomeEmail', { name: state.user.displayName });
        await send(state.user.id, 'welcomeSMS', { name: state.user.displayName });
        break;

      case 'newMember':
        await send(state.user.id, 'newMemberJoined', { memberName: data.memberName });
        break;

      case 'newPost':
        await send(state.user.id, 'newPostInFeed', { author: data.author, postTitle: data.postTitle });
        break;

      case 'newConnection':
        await send(state.user.id, 'newConnection', { memberName: data.memberName });
        break;

      case 'profileViewed':
        await send(state.user.id, 'profileViewed', { memberName: data.memberName });
        break;

      case 'newMessage':
        await send(state.user.id, 'newMessage', { senderName: data.senderName });
        await send(state.user.id, 'newMessageSMS', { senderName: data.senderName });
        break;

      case 'membershipReminder':
        await send(state.user.id, 'membershipReminder', { daysLeft: data.daysLeft });
        break;

      case 'membershipRenewed':
        await send(state.user.id, 'membershipRenewal', { renewalDate: data.renewalDate });
        break;

      case 'weeklyDigest':
        await send(state.user.id, 'weeklyDigest', { stats: data.stats });
        break;

      case 'monthlyStats':
        await send(state.user.id, 'monthlyStats', { stats: data.stats });
        break;
    }
  }

  /**
   * Replace variables in template strings
   */
  function replaceVariables(template, data) {
    let result = template;
    for (let key in data) {
      result = result.replace(`{${key}}`, data[key]);
    }
    return result;
  }

  /**
   * Show notification preferences UI
   */
  function showPreferencesModal() {
    if (!state.user) {
      toast('Please sign in to manage notifications');
      return;
    }

    const html = `
      <div class="notifications-modal-overlay" onclick="this.remove()">
        <div class="notifications-modal" onclick="event.stopPropagation()">
          <div class="notifications-modal-header">
            <h3>Notification Preferences</h3>
            <button class="notifications-modal-close" onclick="this.parentElement.parentElement.parentElement.remove()">
              <i class="ti ti-x"></i>
            </button>
          </div>

          <div class="notifications-modal-content">
            <div class="notification-section">
              <h4>Email Notifications</h4>
              <label class="notification-toggle">
                <input type="checkbox" id="pref-email" checked>
                <span>Enable Email Notifications</span>
              </label>
              <p class="notification-hint">Receive updates via email to ${state.user.email}</p>
            </div>

            <div class="notification-section">
              <h4>Phone Notifications</h4>
              <label class="notification-toggle">
                <input type="checkbox" id="pref-sms" ${state.user.phone ? 'checked' : 'disabled'}>
                <span>Enable SMS Notifications</span>
              </label>
              <p class="notification-hint">${state.user.phone ? `Receive urgent updates via SMS to ${state.user.phone}` : 'Add a phone number to your profile to enable SMS'}</p>
            </div>

            <div class="notification-section">
              <h4>Notification Types</h4>
              <label class="notification-checkbox">
                <input type="checkbox" id="cat-welcome" checked>
                <span>Welcome Messages</span>
              </label>
              <label class="notification-checkbox">
                <input type="checkbox" id="cat-members" checked>
                <span>New Members Joined</span>
              </label>
              <label class="notification-checkbox">
                <input type="checkbox" id="cat-posts" checked>
                <span>New Business Updates</span>
              </label>
              <label class="notification-checkbox">
                <input type="checkbox" id="cat-connections" checked>
                <span>New Connections</span>
              </label>
              <label class="notification-checkbox">
                <input type="checkbox" id="cat-messages" checked>
                <span>Direct Messages</span>
              </label>
              <label class="notification-checkbox">
                <input type="checkbox" id="cat-profile" checked>
                <span>Profile Views</span>
              </label>
              <label class="notification-checkbox">
                <input type="checkbox" id="cat-promotions" checked>
                <span>Promotions & Offers</span>
              </label>
              <label class="notification-checkbox">
                <input type="checkbox" id="cat-digest" checked>
                <span>Weekly Digest</span>
              </label>
            </div>

            <div class="notification-section">
              <h4>Email Frequency</h4>
              <select id="pref-frequency" style="width:100%; padding:8px; border:1px solid rgba(74,143,212,0.3); border-radius:4px; background:#0d1220; color:#c8dff5; font-family:'Raleway',sans-serif;">
                <option value="immediate">Immediate</option>
                <option value="daily">Daily Digest</option>
                <option value="weekly">Weekly Summary</option>
              </select>
            </div>

            <div style="display:flex; gap:12px; margin-top:20px;">
              <button class="cta-btn primary" style="flex:1; padding:10px;" onclick="PushNotifications._savePreferences()">Save Preferences</button>
              <button class="cta-btn secondary" style="flex:1; padding:10px;" onclick="this.parentElement.parentElement.parentElement.remove()">Cancel</button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', html);
  }

  /**
   * Save preferences (called from modal)
   */
  async function _savePreferences() {
    const preferences = {
      email: document.getElementById('pref-email').checked,
      sms: document.getElementById('pref-sms').checked,
      emailFrequency: document.getElementById('pref-frequency').value,
      categories: {
        welcome: document.getElementById('cat-welcome').checked,
        newMembers: document.getElementById('cat-members').checked,
        posts: document.getElementById('cat-posts').checked,
        connections: document.getElementById('cat-connections').checked,
        messages: document.getElementById('cat-messages').checked,
        profile: document.getElementById('cat-profile').checked,
        promotions: document.getElementById('cat-promotions').checked,
        digest: document.getElementById('cat-digest').checked
      }
    };

    try {
      await updatePreferences(state.user.id, preferences);
      document.querySelector('.notifications-modal-overlay').remove();
      toast('Notification preferences saved!');
    } catch (e) {
      toast('Error saving preferences');
    }
  }

  /**
   * Initialize push notifications on profile completion
   */
  function initOnProfileComplete() {
    if (!state.user) return;
    
    if (isProfileComplete(state.user)) {
      // Trigger welcome notifications
      onEvent('profileComplete', { name: state.user.displayName });
    }
  }

  // Public API
  return {
    send,
    sendEmail,
    sendSMS,
    onEvent,
    showPreferencesModal,
    isProfileComplete,
    getUserPreferences,
    updatePreferences,
    _savePreferences,
    notificationTemplates,
    config
  };
})();

// Add styles to page
const notificationStyles = `
<style>
/* ── NOTIFICATIONS MODAL ── */
.notifications-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: flex-end;
  z-index: 2000;
  animation: fadeIn 0.2s ease-out;
}

.notifications-modal {
  background: #0d1220;
  width: 100%;
  max-width: 430px;
  border-radius: 12px 12px 0 0;
  padding: 20px;
  border: 1px solid rgba(74,143,212,0.3);
  border-bottom: none;
  animation: slideInUp 0.3s ease-out;
  max-height: 90vh;
  overflow-y: auto;
}

.notifications-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(74,143,212,0.2);
}

.notifications-modal-header h3 {
  color: #c8dff5;
  font-size: 16px;
  font-family: 'Cinzel', serif;
  letter-spacing: 1px;
  margin: 0;
}

.notifications-modal-close {
  background: none;
  border: none;
  color: #4a8fd4;
  font-size: 20px;
  cursor: pointer;
  padding: 4px;
}

.notifications-modal-content {
  padding: 8px 0;
}

.notification-section {
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(74,143,212,0.15);
}

.notification-section h4 {
  color: #4a8fd4;
  font-size: 12px;
  letter-spacing: 2px;
  text-transform: uppercase;
  margin: 0 0 12px 0;
  font-family: 'Cinzel', serif;
}

.notification-toggle,
.notification-checkbox {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
  cursor: pointer;
  color: #7a9fb8;
  font-size: 12px;
  letter-spacing: 0.5px;
}

.notification-toggle input,
.notification-checkbox input {
  width: 18px;
  height: 18px;
  cursor: pointer;
  accent-color: #4a8fd4;
}

.notification-toggle input:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.notification-hint {
  color: #2a5080;
  font-size: 10px;
  margin: 8px 0 0 28px;
  letter-spacing: 0.5px;
}

@media (max-width: 340px) {
  .notifications-modal {
    max-height: 85vh;
    padding: 16px;
  }
}
</style>
`;

// Inject styles on load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    document.head.insertAdjacentHTML('beforeend', notificationStyles);
  });
} else {
  document.head.insertAdjacentHTML('beforeend', notificationStyles);
}
