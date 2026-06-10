# PBN Social Sharing Implementation

Complete social media sharing module for Prestige Business Network - supporting both logged-in and logged-out users.

## Features

### For All Users (Logged-In & Logged-Out)
- **Share to LinkedIn** - Professional network sharing
- **Share to Facebook** - Social network sharing  
- **Share to Twitter/X** - Real-time network sharing
- **Share to WhatsApp** - Direct messaging sharing
- **Share via Email** - Email invitations
- **Copy Link** - Copy to clipboard for manual sharing

### Logged-In Users Specific
- **Share Posts** - Share business updates & posts to social networks
- **Share Member Profiles** - Recommend connections to your network
- **Share Referral Link** - Invite others to join PBN

### Logged-Out Users Specific
- **Share App/Referral** - Invite friends to join the platform
- **Share Member Profiles** - Browse and recommend members

## Files Created

### 1. `social-sharing.js`
Main social sharing module with the following API:

```javascript
// Share a post (logged-in only)
SocialSharing.sharePost(postData)

// Share a member profile (both users)
SocialSharing.shareProfile(memberData)

// Share the app/referral link (both users)
SocialSharing.shareApp()

// Direct platform sharing
SocialSharing.shareLinkedIn(options)
SocialSharing.shareFacebook(options)
SocialSharing.shareTwitter(options)
SocialSharing.shareWhatsApp(options)
SocialSharing.shareEmail(options)
SocialSharing.copyToClipboard(text)
```

### 2. `navigation.js`
Screen navigation module:

```javascript
// Show a screen
Navigation.show('screen-name')

// Go back to previous screen
Navigation.goBack()

// Check if screen is active
Navigation.isActive('screen-name')

// Get navigation history
Navigation.getHistory()

// Shortcuts
Navigation.splash()
Navigation.menu()
Navigation.login()
Navigation.register()
Navigation.feed()
Navigation.directory()
Navigation.profile()
```

### 3. `menu-logged-out.html`
Pre-built menu screen HTML with styling

### 4. `menu-screen-integration.html`
Integration template showing where to insert the menu screen in index.html

## Integration Steps

### Step 1: Add Script References
```html
<!-- Navigation Module -->
<script src="navigation.js" defer></script>

<!-- Social Sharing Module -->
<script src="social-sharing.js" defer></script>
```

### Step 2: Initialize Navigation (Optional)
```javascript
// In your init function
Navigation.init({
  transitionSpeed: 300,
  animationType: 'fade'  // or 'slide', 'scale'
});
```

### Step 3: Use in HTML Elements

#### Feed Card Share Button
```html
<button onclick="SocialSharing.sharePost({id:'123',author:'John',content:'Post content'})">
  <i class="ti ti-share"></i> SHARE
</button>
```

#### Member Card Share Button
```html
<button onclick="SocialSharing.shareProfile({id:'456',name:'Jane'})">
  <i class="ti ti-share"></i> SHARE
</button>
```

#### App/Referral Share Button
```html
<button onclick="SocialSharing.shareApp()">
  <i class="ti ti-share"></i> SHARE NOW
</button>
```

## Configuration

Edit these values in `social-sharing.js`:

```javascript
const config = {
  siteUrl: 'https://prestigebusinessnetwork.com',
  appName: 'Prestige Business Network',
  hashtags: ['PBN', 'BusinessNetwork', 'Professional'],
  linkedinClientId: 'YOUR_LINKEDIN_CLIENT_ID',    // TODO
  facebookAppId: 'YOUR_FACEBOOK_APP_ID'            // TODO
};
```

## User Experience

### Logged-In User Flow
1. User clicks "SHARE" on a post or member profile
2. Modal popup appears with share options
3. User selects platform (LinkedIn, Facebook, Twitter, etc.)
4. Share dialog opens or link copied to clipboard
5. User completes share on selected platform

### Logged-Out User Flow
1. User clicks "Share Now" on referral section
2. Share modal appears
3. User shares app link to their network
4. Recipients can click link to join PBN
5. Optional: Referral tracking for user credit

## Share Modal Styling

Beautiful modal with:
- Dark theme matching PBN branding
- 6 platform options in grid layout
- Responsive design (3 columns on desktop, 2 on mobile)
- Smooth animations
- Platform-specific colors

## Current Implementation Status

✅ **Completed:**
- Navigation module with animations
- Social sharing module with all platforms
- Feed card share integration
- Member profile share integration
- App/referral sharing
- Share modal UI with styling
- Responsive design

🔄 **In Your Code:**
- User state tracking (state.user)
- Toast notifications (toast function)
- Feed rendering (renderFeedCard)
- Member rendering (renderDirectory)

⏳ **Optional Enhancements:**
- LinkedIn API integration for richer sharing
- Facebook App integration for analytics
- Referral tracking and rewards
- Share analytics dashboard
- Social proof (show who shared)

## Authentication Notes

The modules work with your existing authentication system:
- Share buttons check `state.user` for logged-in status
- Referral links include `?ref={user.id}` for tracking
- Post sharing requires `state.user` validation
- Profile sharing available to all users

## Browser Support

- Chrome/Edge (full support)
- Firefox (full support)
- Safari (full support)
- Mobile browsers (optimized touch)
- Fallback copy-to-clipboard for older browsers

## Testing Checklist

- [ ] Feed share button works for logged-in users
- [ ] Member card share works for all users
- [ ] Referral share works for all users
- [ ] Share modal displays correctly
- [ ] All platforms open correct URLs
- [ ] Copy-to-clipboard works
- [ ] Email client opens with pre-filled text
- [ ] Mobile responsive layout works
- [ ] Animations smooth and performant
- [ ] Toast notifications appear

## Troubleshooting

**Share button doesn't work:**
- Ensure SocialSharing.js is loaded
- Check browser console for errors
- Verify state.user is set correctly for auth checks

**Modal won't close:**
- Click outside modal or X button
- Check z-index conflicts with other modals

**Copy-to-clipboard fails:**
- Verify HTTPS (required for navigator.clipboard)
- Fallback method uses textarea selection
- Check browser permissions

**Share URLs look wrong:**
- Verify CONFIG.siteUrl in index.html
- Check member/post IDs are valid
- Test URL encoding

## Next Steps

1. **Add LinkedIn Rich Metadata**
   - OpenGraph tags for better sharing preview
   - LinkedIn article sharing for posts

2. **Implement Referral Tracking**
   - Track which members referred new users
   - Award bonuses for referrals
   - Display referral stats on profile

3. **Add Share Analytics**
   - Track most shared posts
   - Track most shared members
   - Share leaderboard

4. **Integration with Backend**
   - Send share events to analytics
   - Store share history
   - Enable share-based recommendations

## Support

For issues or questions about the social sharing implementation:
1. Check browser console for errors
2. Verify all scripts are loaded (DevTools Network tab)
3. Test in incognito/private mode
4. Check that CONFIG and state variables are initialized
