import React, { useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { AuthContext } from "../../context/AuthContext";
import { Ionicons, MaterialIcons, Feather } from "@expo/vector-icons";
import axios from "axios";
import { useNavigation } from "@react-navigation/native";
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { useRoute } from "@react-navigation/native";
import { navigationRef } from "../../navigation/RootNavigation";
import { TripPopupContext } from "../../context/TripPopupContext";
import axiosInstance from "../axiosInstance"; // COMMON INSTANCE

// const API_URL = "http://192.168.31.11:8000";local

export default function DashboardScreen() {
  const { user, driver, loading, token } = useContext(AuthContext);

  const [allTrips, setAllTrips] = useState([]);
  const [todayTrips, setTodayTrips] = useState([]);
  const [upcomingCount, setUpcomingCount] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [notifiedTrips, setNotifiedTrips] = useState({});
  const [tripsLoading, setTripsLoading] = useState(false);
  const [dateChangeLoading, setDateChangeLoading] = useState(false);

  const { showStartPopup, setShowStartPopup, tripData, setTripData } =
    useContext(TripPopupContext);

  const [selectedDate, setSelectedDate] = useState(
    new Date().toLocaleDateString("en-CA")
  );

  const filteredTrips = allTrips.filter(
    (trip) => trip.start_date.split(" ")[0] === selectedDate
  );

  const today = new Date().toLocaleDateString("en-CA");

  const getSectionTitle = () => {
    const actualToday = new Date();
    actualToday.setHours(0, 0, 0, 0);

    const selected = new Date(selectedDate + "T00:00:00");
    const diffTime = selected.getTime() - actualToday.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today's Schedule";
    if (diffDays === 1) return "Tomorrow's Schedule";

    const monthName = selected.toLocaleDateString("en-US", { month: "long" });
    const dateNum = selected.getDate();
    const suffix =
      dateNum === 1 || dateNum === 21 || dateNum === 31
        ? "st"
        : dateNum === 2 || dateNum === 22
        ? "nd"
        : dateNum === 3 || dateNum === 23
        ? "rd"
        : "th";
    return `Trips assigned on ${monthName} ${dateNum}${suffix}`;
  };

  // Show 2 days before selected + selected + 2 days after = 5 cards
  const getDateCards = () => {
    let days = [];
    const baseDate = new Date(selectedDate + "T00:00:00");
    for (let i = -2; i <= 2; i++) {
      let d = new Date(baseDate);
      d.setDate(d.getDate() + i);
      const dayName = d
        .toLocaleDateString("en-US", { weekday: "short" })
        .toUpperCase();
      const dateNum = d.getDate().toString().padStart(2, "0");
      const monthName = d
        .toLocaleDateString("en-US", { month: "short" })
        .toUpperCase();
      const value = d.toLocaleDateString("en-CA");
      const isToday = value === today;
      days.push({ dayName, dateNum, monthName, isToday, value });
    }
    return days;
  };

  const navigation = useNavigation();

  const handleDateSelect = (dateValue) => {
    if (dateValue === selectedDate) return;
    setDateChangeLoading(true);
    setSelectedDate(dateValue);
    setTimeout(() => {
      setDateChangeLoading(false);
    }, 400);
  };

  useEffect(() => {
    if (todayTrips.length === 0) return;

    const interval = setInterval(() => {
      const now = new Date();
      const currentTime = now.toTimeString().slice(0, 5);

      todayTrips.forEach((trip) => {
        const tripStart = trip.start_time.slice(0, 5);

        if (
          tripStart === currentTime &&
          !showStartPopup &&
          navigationRef.getCurrentRoute()?.name !== "MapScreen"
        ) {
          setTripData(trip);
          setShowStartPopup(true);
        }
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [todayTrips]);

  useEffect(() => {
    const registerForNotifications = async () => {
      if (!Device.isDevice) {
        console.log("Notifications only work on physical devices");
        return;
      }

      const { status } = await Notifications.requestPermissionsAsync();

      if (status !== "granted") {
        alert("Notification permission is required");
        return;
      }

      await Notifications.setNotificationChannelAsync("default", {
        name: "default",
        importance: Notifications.AndroidImportance.HIGH,
      });
    };

    registerForNotifications();
  }, []);

  useEffect(() => {
    if (!driver) return;

    fetchTrips();

    const interval = setInterval(() => {
      fetchTrips();
    }, 60000);

    return () => clearInterval(interval);
  }, [driver]);

  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const tripId = response.notification.request.content.data.tripId;

        if (tripId) {
          navigation.navigate("TripDetails", { tripId });
        }
      }
    );

    return () => sub.remove();
  }, []);

  const sendTripNotification = async (minutes, trip) => {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Upcoming Trip",
        body: `Your trip starts in ${minutes} minutes at ${trip.start_time}`,
      },
      trigger: { seconds: 1 },
    });
  };

  const fetchTrips = async () => {
    try {
      if (!driver?.id || !driver?.agency_id) return;

      setTripsLoading(true);

      const todayStr = new Date().toLocaleDateString("en-CA");

      // const res = await axios.get(
        // `${API_URL}/api/trip-schedules/agency/${driver.agency_id}/driver/${driver.id}`,//local

    const res = await axiosInstance.get(
      `/api/trip-schedules/agency/${driver.agency_id}/driver/${driver.id}`//dev

      //  , {
      //     headers: { Authorization: `Bearer ${token}` },
      //   } //if axiosinstance doesnt work with token call the base url and uncomment this 200,201,202
      );

      const allTripsData = res.data;

      setAllTrips(allTripsData);

      const tripsToday = allTripsData.filter(
        (trip) => trip.start_date.split(" ")[0] === todayStr
      );

      const upcoming = allTripsData.filter(
        (trip) => trip.start_date.split(" ")[0] > todayStr
      );

      const completed = allTripsData.filter(
        (trip) => trip.status?.toLowerCase() === "completed"
      );

      tripsToday.sort((a, b) => a.start_time.localeCompare(b.start_time));

      setTodayTrips(tripsToday);
      setUpcomingCount(upcoming.length);
      setCompletedCount(completed.length);
    } catch (error) {
      console.log("Trip Fetch Error:", error.response?.data || error.message);
    } finally {
      setTripsLoading(false);
    }
  };

  if (loading || !driver) {
    return <ActivityIndicator style={{ flex: 1 }} />;
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.greeting}>Good Morning</Text>

          <View style={styles.nameRow}>
            <Text style={styles.driverName}>{driver.name}</Text>

            <View style={styles.iconRow}>
              <Ionicons name="notifications" size={22} color="white" />
              <Ionicons name="person-circle" size={26} color="white" />
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <MaterialIcons name="calendar-today" size={20} color="white" />
              <Text style={styles.statNumber}>{todayTrips.length}</Text>
              <Text style={styles.statLabel}>Today's Trips</Text>
            </View>

            <View style={styles.statCard}>
              <Feather name="clock" size={20} color="white" />
              <Text style={styles.statNumber}>{upcomingCount}</Text>
              <Text style={styles.statLabel}>Upcoming</Text>
            </View>

            <View style={styles.statCard}>
              <Feather name="check-circle" size={20} color="white" />
              <Text style={styles.statNumber}>{completedCount}</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
          </View>
        </View>

        {/*  Date Cards - centered: 2 before + selected + 2 after */}
        <View style={styles.dateCardRow}>
          {getDateCards().map((day, index) => {
            const isSelected = selectedDate === day.value;
            return (
              <TouchableOpacity
                key={index}
                onPress={() => handleDateSelect(day.value)}
                style={[
                  styles.dateCard,
                  isSelected && styles.dateCardSelected,
                ]}
              >
                <Text
                  style={[
                    styles.dateCardDay,
                    isSelected && styles.dateCardTextSelected,
                  ]}
                >
                  {day.dayName}
                </Text>
                <Text
                  style={[
                    styles.dateCardNum,
                    isSelected && styles.dateCardTextSelected,
                  ]}
                >
                  {day.dateNum}
                </Text>
                <Text
                  style={[
                    styles.dateCardMonth,
                    isSelected && styles.dateCardTextSelected,
                  ]}
                >
                  {day.monthName}
                </Text>
                {day.isToday && isSelected && (
                  <Text style={styles.dateCardToday}>TODAY</Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{getSectionTitle()}</Text>

          {tripsLoading || dateChangeLoading ? (
            <ActivityIndicator
              size="large"
              color="#2563EB"
              style={{ marginTop: 30 }}
            />
          ) : filteredTrips.length === 0 ? (
            <Text style={styles.noTripsText}>
              No trips assigned for this date
            </Text>
          ) : (
            filteredTrips.map((trip, index) => (
              <View key={trip.id} style={styles.tripCard}>
                <View style={styles.tripHeader}>
                  <Text style={styles.tripCompany}>{trip.company_name}</Text>

                  <View
                    style={[
                      styles.statusBadge,
                      trip.status?.toLowerCase() === "completed" && {
                        backgroundColor: "#DCFCE7",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        trip.status?.toLowerCase() === "completed" && {
                          color: "#16A34A",
                        },
                      ]}
                    >
                      {trip.status}
                    </Text>
                  </View>
                </View>

                <Text style={styles.tripTime}>
                  🕒 {trip.start_time} - {trip.end_time}
                </Text>

                <Text style={styles.tripLocation}>
                  📍 {trip.starting_point}
                </Text>

                <Text style={styles.tripLocation}>➝ {trip.end_point}</Text>

                <TouchableOpacity
                  style={styles.viewBtn}
                  onPress={() =>
                    navigation.navigate("TripDetails", { trip })
                  }
                >
                  <Text style={styles.viewBtnText}>View Details</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>

          <View style={styles.quickGrid}>
            <View style={styles.quickCard}>
              <Ionicons name="document-text" size={28} color="#4F46E5" />
              <Text style={styles.quickTitle}>Documents</Text>
              <Text style={styles.quickSub}>License, Insurance</Text>
            </View>

            <View style={styles.quickCard}>
              <Ionicons name="calendar" size={28} color="#16A34A" />
              <Text style={styles.quickTitle}>Upcoming Trips</Text>
              <Text style={styles.quickSub}>View schedule</Text>
            </View>

            <View style={styles.quickCard}>
              <Ionicons name="car" size={28} color="#DC2626" />
              <Text style={styles.quickTitle}>My Vehicles</Text>
              <Text style={styles.quickSub}>3 registered</Text>
            </View>

            <View style={styles.quickCard}>
              <Ionicons name="time" size={28} color="#F59E0B" />
              <Text style={styles.quickTitle}>History</Text>
              <Text style={styles.quickSub}>Past trips</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F4F6" },

  header: {
    backgroundColor: "#2563EB",
    padding: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },

  greeting: { color: "#E0E7FF", marginBottom: 5, fontSize: 12 },

  nameRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  driverName: {
    color: "white",
    fontSize: 22,
    fontWeight: "bold",
  },

  iconRow: { flexDirection: "row", gap: 10 },

  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },

  statCard: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.2)",
    marginHorizontal: 5,
    padding: 15,
    borderRadius: 15,
    alignItems: "center",
  },

  statNumber: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 5,
  },

  statLabel: {
    color: "#E0E7FF",
    fontSize: 11,
    marginTop: 2,
  },

  dateCardRow: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginTop: 20,
    justifyContent: "space-between",
  },

  dateCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: "center",
    minWidth: 60,
    elevation: 2,
  },

  dateCardSelected: {
    backgroundColor: "#2563EB",
  },

  dateCardDay: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#6B7280",
    marginBottom: 4,
  },

  dateCardNum: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#111",
  },

  dateCardMonth: {
    fontSize: 11,
    color: "#6B7280",
    marginTop: 2,
  },

  dateCardTextSelected: {
    color: "#fff",
  },

  dateCardToday: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#93C5FD",
    marginTop: 4,
  },

  section: { padding: 20 },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
  },

  noTripsText: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
    marginTop: 20,
  },

  quickGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  quickCard: {
    width: "48%",
    backgroundColor: "white",
    padding: 20,
    borderRadius: 15,
    marginBottom: 15,
    elevation: 3,
  },

  quickTitle: {
    fontWeight: "bold",
    marginTop: 10,
  },

  quickSub: {
    fontSize: 12,
    color: "#666",
  },

  tripCard: {
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 15,
    marginBottom: 15,
    elevation: 3,
  },

  tripHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },

  tripCompany: {
    fontSize: 15,
    fontWeight: "bold",
  },

  statusBadge: {
    backgroundColor: "#E0F2FE",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },

  statusText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#0284C7",
  },

  tripTime: {
    fontSize: 13,
    marginTop: 5,
  },

  tripLocation: {
    fontSize: 13,
    color: "#555",
    marginTop: 3,
  },

  viewBtn: {
    marginTop: 12,
    backgroundColor: "#2563EB",
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },

  viewBtnText: {
    color: "#ffffff",
    fontWeight: "bold",
  },
});