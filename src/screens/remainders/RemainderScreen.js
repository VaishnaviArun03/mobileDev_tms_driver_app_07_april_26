import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

export default function RemindersScreen() {
  const navigation = useNavigation();

  const categories = [
    { count: 1, label: "Critical" },
    { count: 2, label: "Warnings" },
    { count: 3, label: "Info" },
  ];

  const reminders = [
    {
      icon: "alert-triangle",
      color: "#DC2626",
      title: "Vehicle Insurance Expiring Soon",
      description:
        "Your vehicle insurance for TN-59-AB-1234 expires on March 5, 2026 (15 days)",
      time: "2 hours ago",
      action: "Renew Now",
    },
    {
      icon: "file-text",
      color: "#F59E0B",
      title: "Fuel Receipt Pending",
      description:
        "Please submit fuel receipt for Trip #1234 completed on Feb 15",
      time: "5 hours ago",
      action: "Upload Receipt",
    },
    {
      icon: "shield",
      color: "#2563EB",
      title: "Complete Safety Training",
      description:
        "Your monthly safety training module is due by Feb 20, 2026",
      time: "1 day ago",
      action: "Upload Receipt",
    },
  ];

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={["#2563EB", "#1E40AF"]}
        style={styles.header}
      >
        <View style={styles.headerRow}>
          {/* <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="white" />
          </TouchableOpacity> */}
          <View style={{ marginLeft: 10 }}>
            {/* <Text style={styles.headerTitle}>Reminders</Text> */}
            <Text style={styles.headerSub}>
              Important notifications & alerts
            </Text>
          </View>
        </View>

        <View style={styles.categoryRow}>
          {categories.map((cat, index) => (
            <View key={index} style={styles.categoryCard}>
              <Text style={styles.categoryCount}>{cat.count}</Text>
              <Text style={styles.categoryLabel}>{cat.label}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      {/* Reminder List */}
      <ScrollView style={styles.list}>
        {reminders.map((r, index) => (
          <View key={index} style={styles.reminderCard}>
            <View style={styles.reminderTop}>
              <View style={styles.iconCircle}>
                <Feather name={r.icon} size={20} color={r.color} />
              </View>

              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.reminderTitle}>{r.title}</Text>
                <Text style={styles.reminderDesc}>
                  {r.description}
                </Text>
                <Text style={styles.reminderTime}>{r.time}</Text>
              </View>
            </View>

            {r.action && (
              <TouchableOpacity style={styles.actionBtn}>
                <Text style={styles.actionText}>{r.action}</Text>
              </TouchableOpacity>
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F4F6" },

  header: {
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 30,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },

  headerTitle: {
    color: "white",
    fontSize: 20,
    fontWeight: "bold",
  },

  headerSub: {
    color: "#E0E7FF",
    fontSize: 12,
  },

  categoryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  categoryCard: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.2)",
    marginHorizontal: 5,
    padding: 15,
    borderRadius: 15,
    alignItems: "center",
  },

  categoryCount: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },

  categoryLabel: {
    color: "#E0E7FF",
    fontSize: 12,
    marginTop: 5,
  },

  list: {
    padding: 20,
  },

  reminderCard: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 15,
    marginBottom: 15,
    elevation: 3,
  },

  reminderTop: {
    flexDirection: "row",
  },

  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
  },

  reminderTitle: {
    fontWeight: "bold",
    fontSize: 14,
  },

  reminderDesc: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },

  reminderTime: {
    fontSize: 11,
    color: "#999",
    marginTop: 5,
  },

  actionBtn: {
    marginTop: 10,
    backgroundColor: "#2563EB",
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },

  actionText: {
    color: "white",
    fontWeight: "bold",
  },
});