import React, { createContext, useState, useEffect } from "react";
import * as SecureStore from "expo-secure-store";
import { loginDriver, getCurrentUser } from "../api/authApi";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [driver, setDriver] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    restoreSession();
  }, []);

  const restoreSession = async () => {
    try {

    //    await SecureStore.deleteItemAsync("token");
    // await SecureStore.deleteItemAsync("driver");
      const storedToken = await SecureStore.getItemAsync("token");
      const storedDriver = await SecureStore.getItemAsync("driver");

      if (storedToken && storedDriver) {
        setToken(storedToken);
        setDriver(JSON.parse(storedDriver));
      }
    } catch (error) {
      console.log("Session restore failed:", error);
    } finally {
      setLoading(false);
    }
  };

 const login = async (username, password, agencyId) => {
  try {
    const data = await loginDriver(username, password, agencyId);

    const tokenValue = data.access_token;

    await SecureStore.setItemAsync("token", tokenValue);
    setToken(tokenValue);

    const driverData = await getCurrentUser(tokenValue);

  
    driverData.agency_id = agencyId;

    await SecureStore.setItemAsync(
      "driver",
      JSON.stringify(driverData)
    );

    setDriver(driverData);

    return { success: true };
  } catch (error) {
    console.log("LOGIN ERROR:", error);
      return {
        success: false,
        message:
          error.response?.data?.detail ||
          "Invalid credentials",
      };
  }
};

  const logout = async () => {
    await SecureStore.deleteItemAsync("token");
    await SecureStore.deleteItemAsync("driver");
    setDriver(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{
        driver,
        token,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};