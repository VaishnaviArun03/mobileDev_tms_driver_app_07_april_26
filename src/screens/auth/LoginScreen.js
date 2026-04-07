import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { AuthContext } from "../../context/AuthContext";
import { Ionicons } from "@expo/vector-icons";
import { BASE_URL } from "../../config/api";

export default function LoginScreen() {
  const { login } = useContext(AuthContext);

  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [agencyId, setAgencyId] = useState("");
  const [agencies, setAgencies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    fetchAgencies();
  }, []);

  const fetchAgencies = async () => {
    try {
      const response = await fetch(
        // "http://192.168.31.11:8000/api/auth/agencies"//local
          `${BASE_URL}/api/auth/agencies` //dev
      );
      const data = await response.json();
      

      setAgencies(data);
    } catch (err) {
      console.log("Failed to load agencies", err);
    }
  };

  const handleLogin = async () => {
    if (!phoneNumber || !password || !agencyId) {
      setError("Please select agency and enter phone & password");
      return;
    }

    setLoading(true);
    setError("");

    const result = await login(phoneNumber, password, agencyId);

    if (!result.success) {
      setError(result.message);
    }

    setLoading(false);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.innerContainer}>
        {/* Logo */}
        <View style={styles.logoContainer}>
          <Ionicons name="car-sport" size={40} color="#fff" />
        </View>

        <Text style={styles.title}>TMS Driver</Text>
        <Text style={styles.subtitle}>
          Transport Management System
        </Text>

        {/* Agency Dropdown */}
        <Text style={styles.label}>Select Agency</Text>
        <View style={styles.pickerWrapper}>
          <Picker
            selectedValue={agencyId}
            onValueChange={(itemValue) => setAgencyId(itemValue)}
          >
            <Picker.Item label="Select Agency" value="" />
            {agencies.map((agency) => (
              <Picker.Item
                key={agency.id}
                label={agency.agency_name}
                value={agency.id}
              />
            ))}
          </Picker>
        </View>

        {/* Phone Input */}
        <Text style={styles.label}>Mobile Number</Text>
        <TextInput
          placeholder="Enter your mobile number"
          style={styles.input}
          value={phoneNumber}
          onChangeText={setPhoneNumber}
          keyboardType="phone-pad"
        />

        {/* Password */}
        <Text style={styles.label}>Password</Text>
        <View style={styles.passwordWrapper}>
          <TextInput
            placeholder="Enter your password"
            style={styles.passwordInput}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
          />

          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
          >
            <Ionicons
              name={showPassword ? "eye-off" : "eye"}
              size={20}
              color="#666"
            />
          </TouchableOpacity>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {/* Login Button */}
        <TouchableOpacity
          style={styles.button}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Login</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity>
          <Text style={styles.forgot}>Forgot Password?</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.footer}>
        Powered by TMS Agency
      </Text>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
  },

  innerContainer: {
    paddingHorizontal: 30,
  },

  logoContainer: {
    width: 80,
    height: 80,
    backgroundColor: "#2563EB",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 20,
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
  },

  subtitle: {
    textAlign: "center",
    color: "#666",
    marginBottom: 30,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 6,
  },

  pickerWrapper: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    marginBottom: 15,
  },

  input: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 14,
    marginBottom: 15,
  },

  passwordWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    paddingHorizontal: 14,
    marginBottom: 15,
  },

  passwordInput: {
    flex: 1,
    paddingVertical: 14,
  },

  button: {
    backgroundColor: "#2563EB",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 10,
  },

  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },

  forgot: {
    textAlign: "center",
    color: "#2563EB",
    marginTop: 15,
    fontWeight: "600",
  },

  error: {
    color: "red",
    textAlign: "center",
    marginBottom: 10,
  },

  footer: {
    textAlign: "center",
    fontSize: 12,
    color: "#999",
    marginBottom: 20,
  },
});