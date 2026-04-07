import React, { useEffect, useState, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  Linking,
  LayoutAnimation,
  Platform,
  UIManager,
} from "react-native";
import axios from "axios";
import { AuthContext } from "../../context/AuthContext";
import { Ionicons } from "@expo/vector-icons";
import { scheduleTripNotifications } from "../../utils/notificationScheduler";
import axiosInstance from "../axiosInstance"; // COMMON INSTANCE
// const API_URL = "http://192.168.31.11:8000";//local

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// Haversine formula — returns distance in km
function getDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = (x) => (x * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Estimate duration in minutes (avg 30 km/h city driving)
function estimateDuration(distanceKm) {
  if (!distanceKm || distanceKm <= 0) return 0;
  return Math.ceil((distanceKm / 30) * 60);
}

export default function TripDetailsScreen({ route, navigation }) {
  const { trip } = route.params;
  const { token } = useContext(AuthContext);

  const [tripData, setTripData] = useState(null);
  const [showDecline, setShowDecline] = useState(false);
  const [reason, setReason] = useState("");
  const [driverResponse, setDriverResponse] = useState(null);

  useEffect(() => {
    fetchTripDetails();
  }, []);

  const [openSections, setOpenSections] = useState({});
  const toggleSection = (key) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpenSections((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const fetchTripDetails = async () => {
    try {
      // const res = await axios.get(
      //   `${API_URL}/api/trip-schedules/${trip.id}`,
      //   { headers: { Authorization: `Bearer ${token}` } }
      // );//local
      const res = await axiosInstance.get(
  `/api/trip-schedules/${trip.id}`
);//dev if not working uncomment 73 to 76
      setTripData(res.data);
      console.log("route_point type:", typeof res.data.route_point, JSON.stringify(res.data.route_point));

    } catch (err) {
      console.log(err.response?.data || err.message);
    }
  };

  const updateDriverResponse = async (response, declineReason = null) => {
    const formattedResponse =
      response === true
        ? "accepted"
        : response === false
        ? "declined"
        : response;

    try {
      // await axios.put(
      //   `${API_URL}/api/trip-schedules/${trip.id}/driver-response`,
      //   {
      //     driver_response: formattedResponse,
      //     driver_reason: formattedResponse === "declined" ? declineReason : null,
      //   },
      //   {
      //     headers: { Authorization: `Bearer ${token}` },
      //   }
      // );//local
      await axiosInstance.put(
  `/api/trip-schedules/${trip.id}/driver-response`,
  {
    driver_response: formattedResponse,
    driver_reason:
      formattedResponse === "declined" ? declineReason : null,
  }
);//dev if not working uncomment 97 to 106

      setDriverResponse(formattedResponse);
      await fetchTripDetails();

      if (formattedResponse === "accepted") {
        await scheduleTripNotifications(tripData);
        Alert.alert(
          "Trip Accepted",
          "You will be receiving notifications from 5 minutes before your trip time."
        );
      } else {
        Alert.alert("Success", "Trip Declined");
      }
    } catch (err) {
      console.log(err.response?.data || err.message);
    }
  };

  

//  // Parse route_point for passenger details
//   const getPassengers = () => {
//     if (!tripData?.route_point) return [];
//     let points = tripData.route_point;
//     if (typeof points === "string") {
//       try {
//         points = JSON.parse(points);
//       } catch {
//         return [];
//       }
//     }
//     if (!Array.isArray(points)) return [];
//     return points;
//   };

//   if (!tripData) return null;
const getPassengers = () => {
  if (!tripData?.route_point) return [];
  let points = tripData.route_point;
  // Handle double-encoded JSON string
  if (typeof points === "string") {
    try { points = JSON.parse(points); } catch { return []; }
  }
  // Parse again if still a string (double-encoded)
  if (typeof points === "string") {
    try { points = JSON.parse(points); } catch { return []; }
  }
  if (!Array.isArray(points)) return [];
  return points;
};
 if (!tripData) return null;


   const passengers = getPassengers();
  // Calculate distance & duration from coordinates
  const calcDistance = (() => {
    if (tripData.distance_km) return parseFloat(tripData.distance_km);
    if (tripData.starting_lat && tripData.starting_lng && tripData.end_lat && tripData.end_lng) {
      return parseFloat(
        getDistanceKm(
          parseFloat(tripData.starting_lat),
          parseFloat(tripData.starting_lng),
          parseFloat(tripData.end_lat),
          parseFloat(tripData.end_lng)
        ).toFixed(1)
      );
    }
    return null;
  })();

  const calcDuration = (() => {
    if (tripData.duration_min) return tripData.duration_min;
    if (calcDistance) return estimateDuration(calcDistance);
    return null;
  })();

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ===== HEADER ===== */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <TouchableOpacity
              style={styles.headerBtn}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-back" size={20} color="#fff" />
            </TouchableOpacity>
            <View style={styles.headerCenter}>
              <Ionicons name="car-sport" size={24} color="#fff" />
              <Text style={styles.headerTitle}>{tripData.company_name}</Text>
            </View>
            <TouchableOpacity style={styles.headerBtn}>
              <Ionicons name="link" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* ===== PICKUP TIME & DATE (Collapsible) ===== */}
        <TouchableOpacity
          style={styles.collapsibleHeader}
          onPress={() => toggleSection("time")}
          activeOpacity={0.7}
        >
          <View style={styles.collapsibleHeaderLeft}>
            <Ionicons name="time-outline" size={20} color="#2563EB" />
            <Text style={styles.collapsibleTitle}>Time & Date</Text>
          </View>
          <Ionicons
            name={openSections["time"] ? "chevron-up" : "chevron-down"}
            size={20}
            color="#64748B"
          />
        </TouchableOpacity>
        {openSections["time"] && (
          <View style={styles.collapsibleBody}>
            <View style={styles.row}>
              <View style={styles.iconCircle}>
                <Ionicons name="time-outline" size={20} color="#64748B" />
              </View>
              <View>
                <Text style={styles.label}>Pickup Time</Text>
                <Text style={styles.value}>{tripData.start_time}</Text>
              </View>
            </View>
            <View style={styles.row}>
              <View style={styles.iconCircle}>
                <Ionicons name="time" size={20} color="#64748B" />
              </View>
              <View>
                <Text style={styles.label}>End Time</Text>
                <Text style={styles.value}>{tripData.end_time}</Text>
              </View>
            </View>
            <View style={styles.row}>
              <View style={styles.iconCircle}>
                <Ionicons name="calendar-outline" size={20} color="#64748B" />
              </View>
              <View>
                <Text style={styles.label}>Start Date</Text>
                <Text style={styles.value}>{tripData.start_date}</Text>
              </View>
            </View>
            <View style={[styles.row, { marginBottom: 0 }]}>
              <View style={styles.iconCircle}>
                <Ionicons name="calendar" size={20} color="#64748B" />
              </View>
              <View>
                <Text style={styles.label}>End Date</Text>
                <Text style={styles.value}>{tripData.end_date}</Text>
              </View>
            </View>
          </View>
        )}

        {/* ===== COMPANY INFO (Collapsible) ===== */}
        <TouchableOpacity
          style={styles.collapsibleHeader}
          onPress={() => toggleSection("company")}
          activeOpacity={0.7}
        >
          <View style={styles.collapsibleHeaderLeft}>
            <Ionicons name="business" size={20} color="#2563EB" />
            <Text style={styles.collapsibleTitle}>Company Info</Text>
          </View>
          <Ionicons
            name={openSections["company"] ? "chevron-up" : "chevron-down"}
            size={20}
            color="#64748B"
          />
        </TouchableOpacity>
        {openSections["company"] && (
          <View style={styles.collapsibleBody}>
            <View style={styles.row}>
              <View style={[styles.iconCircle, { backgroundColor: "#EFF6FF" }]}>
                <Ionicons name="business" size={20} color="#2563EB" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Company</Text>
                <Text style={styles.value}>{tripData.company_name}</Text>
              </View>
            </View>
            <View style={styles.row}>
              <View style={[styles.iconCircle, { backgroundColor: "#EFF6FF" }]}>
                <Ionicons name="git-branch-outline" size={20} color="#2563EB" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Branch</Text>
                <Text style={styles.value}>{tripData.company_branch || "-"}</Text>
              </View>
            </View>
            <View style={styles.row}>
              <View style={[styles.iconCircle, { backgroundColor: "#EFF6FF" }]}>
                <Ionicons name="briefcase-outline" size={20} color="#2563EB" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Trip Type</Text>
                <Text style={styles.value}>{tripData.trip_type || "-"}</Text>
              </View>
            </View>
            <View style={[styles.row, { marginBottom: 0 }]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Contact Person</Text>
                <Text style={styles.valueSmall}>{tripData.contact_person}</Text>
                <Text style={styles.subText}>{tripData.contact_phone}</Text>
              </View>
            </View>
          </View>
        )}

        {/* ===== ROUTE INFORMATION (Collapsible) ===== */}
        <TouchableOpacity
          style={styles.collapsibleHeader}
          onPress={() => toggleSection("route")}
          activeOpacity={0.7}
        >
          <View style={styles.collapsibleHeaderLeft}>
            <Ionicons name="map" size={20} color="#2563EB" />
            <Text style={styles.collapsibleTitle}>Route Information</Text>
          </View>
          <Ionicons
            name={openSections["route"] ? "chevron-up" : "chevron-down"}
            size={20}
            color="#64748B"
          />
        </TouchableOpacity>
        {openSections["route"] && (
          <View style={styles.collapsibleBody}>
            {/* Pickup */}
            <View style={styles.routeRow}>
              <View style={styles.timeline}>
                <View style={[styles.dot, { backgroundColor: "#16A34A" }]} />
                <View style={styles.line} />
              </View>
              <View style={styles.routeContent}>
                <View style={[styles.routeTag, { backgroundColor: "#DCFCE7" }]}>
                  <Text style={[styles.routeTagText, { color: "#16A34A" }]}>PICKUP</Text>
                </View>
                <Text style={styles.routeTitle}>
                  {tripData.starting_point?.split(",")[0]}
                </Text>
                <Text style={styles.routeAddress}>{tripData.starting_point}</Text>
                {(tripData.starting_lat || tripData.starting_lng) && (
                  <Text style={styles.coordText}>
                    📍 {tripData.starting_lat}, {tripData.starting_lng}
                  </Text>
                )}
              </View>
            </View>

            {/* Drop-off */}
            <View style={styles.routeRow}>
              <View style={styles.timeline}>
                <View style={[styles.dot, { backgroundColor: "#DC2626" }]} />
              </View>
              <View style={styles.routeContent}>
                <View style={[styles.routeTag, { backgroundColor: "#FEE2E2" }]}>
                  <Text style={[styles.routeTagText, { color: "#DC2626" }]}>DROP-OFF</Text>
                </View>
                <Text style={styles.routeTitle}>
                  {tripData.end_point?.split(",")[0]}
                </Text>
                <Text style={styles.routeAddress}>{tripData.end_point}</Text>
                {(tripData.end_lat || tripData.end_lng) && (
                  <Text style={styles.coordText}>
                    📍 {tripData.end_lat}, {tripData.end_lng}
                  </Text>
                )}
              </View>
            </View>
          </View>
        )}

        {/* ===== DISTANCE & DURATION (Collapsible) ===== */}
        <TouchableOpacity
          style={styles.collapsibleHeader}
          onPress={() => toggleSection("distance")}
          activeOpacity={0.7}
        >
          <View style={styles.collapsibleHeaderLeft}>
            <Ionicons name="speedometer-outline" size={20} color="#2563EB" />
            <Text style={styles.collapsibleTitle}>Distance & Duration</Text>
          </View>
          <Ionicons
            name={openSections["distance"] ? "chevron-up" : "chevron-down"}
            size={20}
            color="#64748B"
          />
        </TouchableOpacity>
        {openSections["distance"] && (
          <View style={[styles.collapsibleBody, { flexDirection: "row", gap: 12 }]}>
            <View style={styles.statCard}>
              <Text style={styles.label}>Distance</Text>
              <Text style={styles.statValue}>
                {calcDistance != null ? `${calcDistance} km` : "N/A"}
              </Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.label}>Est. Duration</Text>
              <Text style={styles.statValue}>
                {calcDuration != null ? `${calcDuration} mins` : "N/A"}
              </Text>
            </View>
          </View>
        )}

        {/* ===== VEHICLE & PASSENGERS (Collapsible) ===== */}
        <TouchableOpacity
          style={styles.collapsibleHeader}
          onPress={() => toggleSection("vehicle")}
          activeOpacity={0.7}
        >
          <View style={styles.collapsibleHeaderLeft}>
            <Ionicons name="car" size={20} color="#2563EB" />
            <Text style={styles.collapsibleTitle}>Vehicle & Passengers</Text>
          </View>
          <Ionicons
            name={openSections["vehicle"] ? "chevron-up" : "chevron-down"}
            size={20}
            color="#64748B"
          />
        </TouchableOpacity>
        {openSections["vehicle"] && (
          <View style={styles.collapsibleBody}>
            <View style={styles.gridRow}>
              <View style={styles.gridItem}>
                <View style={styles.gridLabel}>
                  <Ionicons name="car" size={14} color="#2563EB" />
                  <Text style={styles.label}> Vehicle</Text>
                </View>
                <Text style={styles.value}>
                  {tripData.vehicle_registration_number || tripData.vehicle_name || tripData.vehicle_id}
                </Text>
              </View>
              <View style={styles.gridItem}>
                <View style={styles.gridLabel}>
                  <Ionicons name="people" size={14} color="#2563EB" />
                  <Text style={styles.label}> Passengers</Text>
                </View>
                <Text style={styles.value}>{tripData.passenger_count} People</Text>
                <Text style={styles.subText}>{tripData.way}</Text>
              </View>
            </View>

            {/* ===== Passenger Details from route_point ===== */}
            {passengers.length > 0 && (
              <View style={{ marginTop: 16 }}>
                <Text style={styles.passengerSectionTitle}>Passenger Details</Text>
                {passengers.map((p, index) => (
                  <View key={index} style={styles.passengerDetailCard}>
                    <View style={styles.passengerRow}>
                      <View style={styles.passengerAvatar}>
                        <Ionicons name="person" size={16} color="#2563EB" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.passengerName}>
                          {p.passenger_name || `Passenger ${index + 1}`}
                        </Text>
                        {p.passenger_phone ? (
                          <TouchableOpacity
                            onPress={() => Linking.openURL(`tel:${p.passenger_phone}`)}
                          >
                            <Text style={styles.passengerPhone}>
                              📞 {p.passenger_phone}
                            </Text>
                          </TouchableOpacity>
                        ) : null}
                      </View>
                    </View>
                    <View style={styles.passengerRouteBox}>
                      <View style={styles.passengerRouteItem}>
                        <View style={[styles.passengerDot, { backgroundColor: "#16A34A" }]} />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.passengerRouteLabel}>Pickup</Text>
                          <Text style={styles.passengerRouteText}>
                            {p.starting_point || p.location || "-"}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.passengerRouteItem}>
                        <View style={[styles.passengerDot, { backgroundColor: "#DC2626" }]} />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.passengerRouteLabel}>Drop-off</Text>
                          <Text style={styles.passengerRouteText}>
                            {p.end_point || "-"}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}

        {/* ===== SPECIAL INSTRUCTIONS (Collapsible) ===== */}
        {tripData.notes ? (
          <>
            <TouchableOpacity
              style={[styles.collapsibleHeader, { borderLeftColor: "#F59E0B", borderLeftWidth: 3 }]}
              onPress={() => toggleSection("notes")}
              activeOpacity={0.7}
            >
              <View style={styles.collapsibleHeaderLeft}>
                <Ionicons name="alert-circle" size={20} color="#CA8A04" />
                <Text style={[styles.collapsibleTitle, { color: "#CA8A04" }]}>
                  Special Instructions
                </Text>
              </View>
              <Ionicons
                name={openSections["notes"] ? "chevron-up" : "chevron-down"}
                size={20}
                color="#64748B"
              />
            </TouchableOpacity>
            {openSections["notes"] && (
              <View style={[styles.collapsibleBody, { backgroundColor: "#FFFBEB", borderWidth: 1, borderColor: "#FDE68A" }]}>
                <Text style={styles.notesText}>{tripData.notes}</Text>
              </View>
            )}
          </>
        ) : null}

        {/* ===== ACTION BUTTONS ===== */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[
              styles.declineBtn,
              driverResponse === "declined" && { opacity: 0.5 },
            ]}
            disabled={driverResponse === "declined"}
            onPress={() => setShowDecline(true)}
          >
            <Ionicons name="close-circle" size={18} color="#fff" style={{ marginRight: 6 }} />
            <Text style={styles.btnText}>Decline Trip</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.acceptBtn,
              driverResponse === "accepted" && { opacity: 0.5 },
            ]}
            disabled={driverResponse === "accepted"}
            onPress={() => updateDriverResponse("accepted")}
          >
            <Ionicons name="checkmark-circle" size={18} color="#fff" style={{ marginRight: 6 }} />
            <Text style={styles.btnText}>Accept Trip</Text>
          </TouchableOpacity>
        </View>

        {/* ===== EXTRA ACTIONS ===== */}
        <View style={styles.extraRow}>
          {/* <TouchableOpacity
            style={styles.outlineBtn}
            onPress={() => {
              if (tripData.contact_phone) Linking.openURL(`tel:${tripData.contact_phone}`);
            }}
          >
            <Ionicons name="call-outline" size={18} color="#2563EB" />
            <Text style={styles.outlineBtnText}>Call</Text>
          </TouchableOpacity> */}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* ===== DECLINE MODAL ===== */}
      <Modal visible={showDecline} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>
              Why are you declining this trip?
            </Text>
            <Text style={styles.modalSub}>
              Please let us know your reason for declining
            </Text>
            <TextInput
              placeholder="Enter your reason here..."
              value={reason}
              onChangeText={setReason}
              style={styles.input}
              multiline
              placeholderTextColor="#94A3B8"
            />
            <TouchableOpacity
              style={styles.submitBtn}
              onPress={() => {
                updateDriverResponse("declined", reason);
                setShowDecline(false);
              }}
            >
              <Text style={styles.submitBtnText}>Submit & Decline</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => setShowDecline(false)}
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F1F5F9" },

  header: {
    backgroundColor: "#2563EB",
    paddingTop: 50,
    paddingBottom: 24,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  headerBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: {
    alignItems: "center",
    flex: 1,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 4,
  },

  collapsibleHeader: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: 12,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderRadius: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  collapsibleHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  collapsibleTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#0F172A",
  },
  collapsibleBody: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: 2,
    padding: 18,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },

  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },

  label: { fontSize: 11, color: "#64748B" },
  value: { fontSize: 16, fontWeight: "bold", color: "#0F172A" },
  valueSmall: { fontSize: 14, fontWeight: "600", color: "#0F172A" },
  subText: { fontSize: 12, color: "#64748B", marginTop: 2 },

  routeRow: { flexDirection: "row", marginBottom: 4 },
  timeline: { alignItems: "center", width: 20, marginRight: 12 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  line: {
    width: 2,
    flex: 1,
    backgroundColor: "#E2E8F0",
    marginVertical: 4,
    minHeight: 40,
  },
  routeContent: { flex: 1, paddingBottom: 16 },
  routeTag: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginBottom: 4,
  },
  routeTagText: { fontSize: 10, fontWeight: "bold" },
  routeTitle: { fontSize: 14, fontWeight: "600", color: "#0F172A" },
  routeAddress: {
    fontSize: 12,
    color: "#64748B",
    lineHeight: 18,
    marginTop: 2,
  },
  coordText: { fontSize: 11, color: "#94A3B8", marginTop: 4 },

  statCard: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
  },
  statValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#0F172A",
    marginTop: 4,
  },

  gridRow: { flexDirection: "row", gap: 16 },
  gridItem: { flex: 1 },
  gridLabel: { flexDirection: "row", alignItems: "center", marginBottom: 4 },

  passengerSectionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#0F172A",
    marginBottom: 10,
  },
  passengerDetailCard: {
    backgroundColor: "#F8FAFC",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  passengerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  passengerAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  passengerName: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#0F172A",
  },
  passengerPhone: {
    fontSize: 12,
    color: "#2563EB",
    marginTop: 2,
    textDecorationLine: "underline",
  },
  passengerRouteBox: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 10,
    gap: 8,
  },
  passengerRouteItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  passengerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 4,
  },
  passengerRouteLabel: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#64748B",
    textTransform: "uppercase",
  },
  passengerRouteText: {
    fontSize: 13,
    color: "#0F172A",
    marginTop: 1,
  },

  notesText: { fontSize: 13, color: "#92400E", lineHeight: 20 },

  actionRow: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginTop: 24,
    gap: 12,
  },
  declineBtn: {
    flex: 1,
    backgroundColor: "#DC2626",
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  acceptBtn: {
    flex: 1,
    backgroundColor: "#16A34A",
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  btnText: { color: "#fff", fontWeight: "bold", fontSize: 15 },

  extraRow: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginTop: 12,
    gap: 12,
  },
  outlineBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: "#2563EB",
    borderRadius: 16,
    padding: 14,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
  },
  outlineBtnText: { color: "#2563EB", fontWeight: "600", fontSize: 14 },

  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modal: {
    backgroundColor: "#fff",
    padding: 24,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: "#E2E8F0",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#0F172A",
    marginBottom: 4,
  },
  modalSub: { fontSize: 13, color: "#64748B", marginBottom: 16 },
  input: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    padding: 14,
    height: 110,
    fontSize: 14,
    color: "#0F172A",
    textAlignVertical: "top",
    marginBottom: 16,
  },
  submitBtn: {
    backgroundColor: "#DC2626",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    marginBottom: 10,
  },
  submitBtnText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
  cancelBtn: {
    padding: 14,
    alignItems: "center",
  },
  cancelBtnText: { color: "#64748B", fontWeight: "600", fontSize: 14 },
});
