import * as Notifications from "expo-notifications";

export const scheduleTripNotifications = async (trip) => {
  try {

    // Remove previously scheduled notifications (important)
    await Notifications.cancelAllScheduledNotificationsAsync();

    // Parse trip datetime
    const [year, month, day] = trip.start_date.split(" ")[0].split("-").map(Number);
    const [hour, minute] = trip.start_time.split(":").map(Number);

    const tripTime = new Date(year, month - 1, day, hour, minute, 0);

    const reminders = [5, 3, 1];

    for (let minutes of reminders) {

      const secondsUntilReminder = Math.ceil(
        (tripTime.getTime() - minutes * 60 * 1000 - Date.now()) / 1000
      );

      console.log(`${minutes} min reminder will fire in:`, secondsUntilReminder, "seconds");

      if (secondsUntilReminder > 0) {

        await Notifications.scheduleNotificationAsync({
          content: {
            title: "Trip Reminder",
            body: `Your trip starts in ${minutes} minute${minutes > 1 ? "s" : ""}`,
            data: { tripId: trip.id },
          },
          trigger: {
            type: "timeInterval",
            seconds: secondsUntilReminder + 2, // small buffer
            repeats: false,
            channelId: "default",
          },
        });

      }
    }

    // Trip start notification
    const secondsUntilStart = Math.ceil(
      (tripTime.getTime() - Date.now()) / 1000
    );

    if (secondsUntilStart > 0) {

      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Trip Reminder",
          body: "Your trip starts now",
          data: { tripId: trip.id },
        },
        trigger: {
          type: "timeInterval",
          seconds: secondsUntilStart + 2,
          repeats: false,
          channelId: "default",
        },
      });

    }

  } catch (err) {
    console.error("Notification scheduling error:", err);
  }
};