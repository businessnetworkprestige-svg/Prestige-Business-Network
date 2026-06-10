/**
 * PBN Social Sharing Module
 * Handles social media sharing for both logged-in and logged-out users
 */

const SocialSharing = (() => {
  // Configuration
  const config = {
    siteUrl: CONFIG?.siteUrl || 'https://prestigebusinessnetwork.com',
    appName: 'Prestige Business Network',
    hashtags: ['PBN', 'BusinessNetwork', 'Professional'],
    linkedinClientId: 'YOUR_LINKEDIN_CLIENT_ID', // TODO: Add your ID
    facebookAppId: 'YOUR_FACEBOOK_APP_ID'         // TODO: Add your ID
  };

  /**
   * Generate share text/description
   */
  function generateShareText(type, data) {
    switch(type) {
      case 'post':
        return `Check out this business update from ${data.author} on ${config.appName}: "${data.content.substring(0, 100)}..."`;
      case 'profile':
        return `Connect with ${data.name} on ${config.appName} - A professional business network`;
      case 'referral':
        return `Join me on ${config.appName}! Connect with elite businesses and grow your network.`;
      default:
        return `Check this out on ${config.appName}`;
    }
  }

  /**
   * Copy to clipboard
   */
  function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => {
        toast('Copied to clipboard!');
      }).catch(() => {
        fallbackCopy(text);
      });
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      toast('Copied to clipboard!');
    } catch (e) {
      toast('Could not copy. Please try again.');
    }
    document.body.removeChild(textarea);
  }

  /**
   * LinkedIn Share
   */
  function shareLinkedIn(options = {}) {
    const {
      url = config.siteUrl,
      title = config.appName,
      summary = 'Join the professional business network',
      source = config.siteUrl
    } = options;

    const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
    
    if (options.type === 'post' && options.postId) {
      // LinkedIn feed plugin for posts (requires more setup)
      const postUrl = `${config.siteUrl}/feed/${options.postId}`;
      window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(postUrl)}`, 'linkedin-share', 'width=600,height=400');
    } else {
      window.open(linkedinUrl, 'linkedin-share', 'width=600,height=400');
    }
  }

  /**
   * Facebook Share
   */
  function shareFacebook(options = {}) {
    const {
      url = config.siteUrl,
      quote = config.appName,
      hashtag = '#PBN'
    } = options;

    if (typeof FB !== 'undefined') {
      FB.ui({
        method: 'share',
        href: url,
        quote: quote,
        hashtag: hashtag,
      }, function(response){});
    } else {
      // Fallback to direct share
      const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
      window.open(facebookUrl, 'facebook-share', 'width=600,height=400');
    }
  }

  /**
   * Twitter/X Share
   */
  function shareTwitter(options = {}) {
    const {
      text = generateShareText('referral', {}),
      url = config.siteUrl,
      hashtags = config.hashtags.join(',')
    } = options;

    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}&hashtags=${encodeURIComponent(hashtags)}`;
    window.open(twitterUrl, 'twitter-share', 'width=600,height=400');
  }

  /**
   * WhatsApp Share
   */
  function shareWhatsApp(options = {}) {
    const {
      text = generateShareText('referral', {}),
      url = config.siteUrl
    } = options;

    const message = `${text} ${url}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, 'whatsapp-share');
  }

  /**
   * Email Share
   */
  function shareEmail(options = {}) {
    const {
      subject = `Join me on ${config.appName}`,
      body = generateShareText('referral', {}),
      url = config.siteUrl
    } = options;

    const mailtoUrl = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body + '\n\n' + url)}`;
    window.location.href = mailtoUrl;
  }

  /**
   * Share a post (for all users - logged in or out)
   * No login required to share - sharing is available to everyone
   */
  function sharePost(postData) {
    const postUrl = `${config.siteUrl}/feed/${postData.id}`;
    const shareText = generateShareText('post', postData);

    showShareModal({
      title: 'Share Post',
      options: ['linkedin', 'facebook', 'twitter', 'whatsapp', 'email', 'copy'],
      onSelect: (platform) => {
        switch(platform) {
          case 'linkedin':
            shareLinkedIn({ url: postUrl, title: config.appName, summary: shareText });
            break;
          case 'facebook':
            shareFacebook({ url: postUrl, quote: shareText });
            break;
          case 'twitter':
            shareTwitter({ text: shareText, url: postUrl });
            break;
          case 'whatsapp':
            shareWhatsApp({ text: shareText, url: postUrl });
            break;
          case 'email':
            shareEmail({ body: shareText, url: postUrl });
            break;
          case 'copy':
            copyToClipboard(postUrl);
            break;
        }
      }
    });
  }

  /**
   * Share a member profile (for both users)
   */
  function shareProfile(memberData) {
    const profileUrl = `${config.siteUrl}/members/${memberData.id}`;
    const shareText = generateShareText('profile', memberData);

    showShareModal({
      title: `Share ${memberData.name}`,
      options: ['linkedin', 'facebook', 'twitter', 'whatsapp', 'email', 'copy'],
      onSelect: (platform) => {
        switch(platform) {
          case 'linkedin':
            shareLinkedIn({ url: profileUrl, title: memberData.name, summary: shareText });
            break;
          case 'facebook':
            shareFacebook({ url: profileUrl, quote: shareText });
            break;
          case 'twitter':
            shareTwitter({ text: shareText, url: profileUrl });
            break;
          case 'whatsapp':
            shareWhatsApp({ text: shareText, url: profileUrl });
            break;
          case 'email':
            shareEmail({ body: shareText, url: profileUrl });
            break;
          case 'copy':
            copyToClipboard(profileUrl);
            break;
        }
      }
    });
  }

  /**
   * Share the app/referral link
   */
  function shareApp() {
    const referralUrl = `${config.siteUrl}?ref=${state.user?.id || 'app'}`;
    const shareText = generateShareText('referral', {});

    showShareModal({
      title: 'Invite to PBN',
      options: ['linkedin', 'facebook', 'twitter', 'whatsapp', 'email', 'copy'],
      onSelect: (platform) => {
        switch(platform) {
          case 'linkedin':
            shareLinkedIn({ url: referralUrl, summary: shareText });
            break;
          case 'facebook':
            shareFacebook({ url: referralUrl, quote: shareText });
            break;
          case 'twitter':
            shareTwitter({ text: shareText, url: referralUrl });
            break;
          case 'whatsapp':
            shareWhatsApp({ text: shareText, url: referralUrl });
            break;
          case 'email':
            shareEmail({ body: shareText, url: referralUrl });
            break;
          case 'copy':
            copyToClipboard(referralUrl);
            break;
        }
      }
    });
  }

  /**
   * Show share modal/menu
   */
  function showShareModal(options) {
    const { title, options: platforms, onSelect } = options;

    const html = `
      <div class="share-modal-overlay" onclick="this.remove()">
        <div class="share-modal" onclick="event.stopPropagation()">
          <div class="share-modal-header">
            <h3>${title}</h3>
            <button class="share-modal-close" onclick="this.parentElement.parentElement.parentElement.remove()">
              <i class="ti ti-x"></i>
            </button>
          </div>
          <div class="share-modal-platforms">
            ${platforms.map(platform => {
              const platformConfig = {
                linkedin: { icon: 'ti-brand-linkedin', label: 'LinkedIn', color: '#0A66C2' },
                facebook: { icon: 'ti-brand-facebook', label: 'Facebook', color: '#1877F2' },
                twitter: { icon: 'ti-brand-twitter', label: 'Twitter', color: '#000000' },
                whatsapp: { icon: 'ti-brand-whatsapp', label: 'WhatsApp', color: '#25D366' },
                email: { icon: 'ti-mail', label: 'Email', color: '#EA4335' },
                copy: { icon: 'ti-copy', label: 'Copy Link', color: '#4a8fd4' }
              };
              const config = platformConfig[platform];
              return `
                <button class="share-platform-btn" style="border-color: ${config.color};" onclick="
                  document.querySelector('.share-modal-overlay').remove();
                  SocialSharing._handleShare('${platform}')
                ">
                  <i class="ti ${config.icon}"></i>
                  <span>${config.label}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', html);

    // Store callback for click handler
    window._shareCallback = onSelect;
  }

  /**
   * Internal handler for share selection
   */
  function _handleShare(platform) {
    if (window._shareCallback) {
      window._shareCallback(platform);
    }
  }

  // Public API
  return {
    sharePost,
    shareProfile,
    shareApp,
    shareLinkedIn,
    shareFacebook,
    shareTwitter,
    shareWhatsApp,
    shareEmail,
    copyToClipboard,
    generateShareText,
    _handleShare
  };
})();

// Add styles to page
const shareStyles = `
<style>
/* ── SHARE MODAL ── */
.share-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: flex-end;
  z-index: 2000;
  animation: fadeIn 0.2s ease-out;
}

.share-modal {
  background: #0d1220;
  width: 100%;
  max-width: 430px;
  border-radius: 12px 12px 0 0;
  padding: 16px;
  border: 1px solid rgba(74,143,212,0.3);
  border-bottom: none;
  animation: slideInUp 0.3s ease-out;
  max-height: 70vh;
  overflow-y: auto;
}

.share-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(74,143,212,0.2);
}

.share-modal-header h3 {
  color: #c8dff5;
  font-size: 14px;
  font-family: 'Cinzel', serif;
  letter-spacing: 1px;
  margin: 0;
}

.share-modal-close {
  background: none;
  border: none;
  color: #4a8fd4;
  font-size: 20px;
  cursor: pointer;
  padding: 4px;
}

.share-modal-platforms {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.share-platform-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px 12px;
  background: rgba(74,143,212,0.08);
  border: 1px solid rgba(74,143,212,0.3);
  border-radius: 8px;
  color: #c8dff5;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: 'Raleway', sans-serif;
  font-size: 11px;
  letter-spacing: 0.5px;
}

.share-platform-btn i {
  font-size: 24px;
}

.share-platform-btn:hover {
  background: rgba(74,143,212,0.15);
  transform: translateY(-2px);
}

.share-platform-btn:active {
  transform: translateY(0);
  opacity: 0.8;
}

@media (max-width: 340px) {
  .share-modal-platforms {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
`;

// Inject styles on load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    document.head.insertAdjacentHTML('beforeend', shareStyles);
  });
} else {
  document.head.insertAdjacentHTML('beforeend', shareStyles);
}
