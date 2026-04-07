import React, { useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialIcons, FontAwesome5 } from "@expo/vector-icons";
import { AuthContext } from "../../context/AuthContext";
import { useNavigation } from "@react-navigation/native";

const ProfileScreen = () => {
  const { driver } = useContext(AuthContext);
  const navigation = useNavigation();

  if (!driver) {
    return (
      <View style={styles.center}>
        <Text>No Profile Data</Text>
      </View>
    );
  }

  const joinedDate = driver.created_at
    ? driver.created_at.split("T")[0]
    : "-";

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* HEADER */}
      <LinearGradient colors={["#2E6CF6", "#1C4ED8"]} style={styles.header}>
        {/* <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My Profile</Text>
        </View> */}

        <View style={styles.profileCenter}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={40} color="#2E6CF6" />
          </View>

          <Text style={styles.name}>{driver.name}</Text>
          <Text style={styles.driverId}>
            Driver ID: {driver.id.slice(0, 8)}
          </Text>

          <View style={styles.ratingBadge}>
            <Ionicons name="star" size={14} color="#FFD700" />
            <Text style={styles.ratingText}>4.8</Text>
            <Text style={styles.ratingTrips}>(124 trips)</Text>
          </View>
        </View>
      </LinearGradient>

      {/* CONTACT CARD */}
      <View style={styles.contactCard}>
        <ContactItem icon="call" text={driver.contact_number} />
        <ContactItem icon="mail" text={driver.email} />
        <ContactItem icon="calendar" text={`Joined ${joinedDate}`} />
      </View>

      {/* STATS */}
      <View style={styles.statsCard}>
        <Stat icon="car" value="124" label="Total Trips" />
        <Stat icon="star" value="4.8" label="Avg Rating" />
        <Stat icon="car-sport" value="3" label="Vehicles" />
      </View>

      {/* TOP PERFORMER */}
      <LinearGradient
        colors={["#FF8C00", "#FF5E00"]}
        style={styles.topPerformer}
      >
        <FontAwesome5 name="trophy" size={20} color="#fff" />
        <View style={{ marginLeft: 10 }}>
          <Text style={styles.tpTitle}>Top Performer 🏆</Text>
          <Text style={styles.tpSub}>
            You're in the top 10% of drivers this month!
          </Text>
        </View>
      </LinearGradient>

      {/* MENU SECTIONS */}
      <MenuSection
        title="ACCOUNT"
        items={["Personal Information", "Contact Details", "Address"]}
      />
      <MenuSection
        title="PREFERENCES"
        items={["Notifications", "App Settings", "Privacy & Security"]}
      />
      <MenuSection
        title="SUPPORT"
        items={["Help Center", "Terms & Conditions"]}
      />

      <Text style={styles.version}>TMS Driver App v2.1.0</Text>
    </ScrollView>
  );
};

const ContactItem = ({ icon, text }) => (
  <View style={styles.contactItem}>
    <Ionicons name={icon} size={18} color="#fff" />
    <Text style={styles.contactText}>{text}</Text>
  </View>
);

const Stat = ({ icon, value, label }) => (
  <View style={styles.statItem}>
    <Ionicons name={icon} size={22} color="#2E6CF6" />
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const MenuSection = ({ title, items }) => (
  <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
    <Text style={styles.sectionTitle}>{title}</Text>
    <View style={styles.menuCard}>
      {items.map((item, index) => (
        <View
          key={index}
          style={[
            styles.menuItem,
            index !== items.length - 1 && styles.borderBottom,
          ]}
        >
          <Text style={styles.menuText}>{item}</Text>
          <Ionicons name="chevron-forward" size={18} color="#999" />
        </View>
      ))}
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F4F6FA" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  header: {
    paddingTop: 60,
    paddingBottom: 40,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
    marginLeft: 15,
  },
  profileCenter: { alignItems: "center" },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  name: { color: "#fff", fontSize: 20, fontWeight: "bold" },
  driverId: { color: "#E0E7FF", fontSize: 13, marginTop: 3 },

  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 10,
  },
  ratingText: { color: "#fff", fontWeight: "bold", marginLeft: 4 },
  ratingTrips: { color: "#ddd", marginLeft: 4, fontSize: 12 },

  contactCard: {
    marginHorizontal: 20,
    marginTop: -25,
    backgroundColor: "#2E6CF6",
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
  },
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  contactText: { color: "#fff", marginLeft: 10 },

  statsCard: {
    marginHorizontal: 20,
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 15,
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 20,
  },
  statItem: { alignItems: "center" },
  statValue: { fontSize: 18, fontWeight: "bold", marginTop: 5 },
  statLabel: { fontSize: 12, color: "#777" },

  topPerformer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    padding: 15,
    borderRadius: 15,
    marginBottom: 20,
  },
  tpTitle: { color: "#fff", fontWeight: "bold" },
  tpSub: { color: "#fff", fontSize: 12, marginTop: 3 },

  sectionTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#888",
    marginBottom: 5,
  },
  menuCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
  },
  menuItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 15,
  },
  borderBottom: {
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  menuText: { fontSize: 14, fontWeight: "500" },

  version: {
    textAlign: "center",
    color: "#999",
    fontSize: 12,
    marginBottom: 30,
  },
});

export default ProfileScreen;

