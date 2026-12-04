import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';

import { notificationPath } from '@/notifications/push';

// Show notifications that arrive while the app is open, too.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/** Tapping a notification opens the booking it is about, also when it launched the app. */
export function useNotificationObserver() {
  useEffect(() => {
    function open(notification: Notifications.Notification) {
      const path = notificationPath(notification.request.content.data);
      if (path) {
        router.push(path as `/bookings/${string}`);
        Notifications.clearLastNotificationResponse();
      }
    }

    const last = Notifications.getLastNotificationResponse();
    if (last?.notification) open(last.notification);

    const subscription = Notifications.addNotificationResponseReceivedListener((response) =>
      open(response.notification),
    );
    return () => subscription.remove();
  }, []);
}
