import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";

export default function StartTripPopup({ visible, tripData, onClose, token }) {

  const navigation = useNavigation();

  if (!visible) return null;

  return (
    <View style={styles.startPopupOverlay}>
      <View style={styles.startPopup}>
        <Text style={{ fontSize: 16, fontWeight: "bold", marginBottom: 10 }}>
          Time to start your Trip 🚗
        </Text>

        <TouchableOpacity
          style={styles.startTripButton}
          onPress={() => {
            onClose();
            navigation.navigate("MapScreen", { tripData, token });
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "bold" }}>
            Start Trip
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  startPopupOverlay:{
    position:"absolute",
    top:0,
    left:0,
    right:0,
    bottom:0,
    backgroundColor:"rgba(0,0,0,0.6)",
    justifyContent:"center",
    alignItems:"center",
    zIndex:999
  },

  startPopup:{
    backgroundColor:"#fff",
    padding:25,
    borderRadius:20,
    width:"80%",
    alignItems:"center"
  },

  startTripButton:{
    backgroundColor:"#16A34A",
    paddingVertical:14,
    paddingHorizontal:30,
    borderRadius:12,
    marginTop:10
  }
});