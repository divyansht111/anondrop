import webPush from 'web-push';

let pushConfigured = false;

// Configure web-push with VAPID keys (only if keys are provided)
export const configurePush = () => {
  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const email = process.env.VAPID_EMAIL;

  // Skip if keys are not configured or are placeholder values
  if (!publicKey || !privateKey || 
      publicKey === 'your-vapid-public-key' || 
      publicKey.length < 50) {
    console.log('⚠️ Web Push not configured (VAPID keys missing) - push notifications disabled');
    return;
  }

  try {
    webPush.setVapidDetails(email || 'mailto:admin@anondrop.app', publicKey, privateKey);
    pushConfigured = true;
    console.log('🔔 Web Push configured');
  } catch (error) {
    console.log('⚠️ Web Push configuration failed:', error.message);
  }
};

export const sendPushNotification = async (subscription, payload) => {
  if (!pushConfigured || !subscription) return null;

  const options = {
    TTL: 60 * 60, // 1 hour
    urgency: 'normal',
  };

  try {
    await webPush.sendNotification(subscription, JSON.stringify(payload), options);
    return true;
  } catch (error) {
    console.error('Push notification error:', error.message);
    if (error.statusCode === 410) {
      return false; // Subscription expired
    }
    return null;
  }
};

export const sendNewMessagePush = async (user) => {
  if (!pushConfigured) return;
  if (!user.notifPrefs?.push || !user.pushSubscription) return;

  const payload = {
    title: 'New Anonymous Message!',
    body: 'Someone sent you an anonymous message',
    icon: '/icon-192.png',
    badge: '/badge-72.png',
    url: '/dashboard',
  };

  const result = await sendPushNotification(user.pushSubscription, payload);

  // If subscription is invalid, clear it
  if (result === false) {
    user.pushSubscription = null;
    await user.save();
  }
};