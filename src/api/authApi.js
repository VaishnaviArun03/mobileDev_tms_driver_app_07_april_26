import axios from "axios";
import axiosInstance from "../axiosInstance"; // COMMON INSTANCE

// my local host 
// const API_URL = "http://192.168.31.11:8000";

// // Create axios instance
// const api = axios.create({
//   baseURL: API_URL,
//   headers: {
//     "Content-Type": "application/json",
//   },
// });

// ======================
// DRIVER LOGIN
// ======================
export const loginDriver = async (username, password, agencyId) => {
  console.log("LOGIN API CALLED");   //
  // const response = await api.post("/api/auth/login", {//local
    const response = await axiosInstance.post("/api/auth/login", {//dev
    username: username,
    password: password,
    agency_id: agencyId,
  });
  console.log(" LOGIN RESPONSE:", response.data);
console.log(" TOKEN FROM LOGIN:", response.data.access_token);
  return response.data;
  
};


export const getCurrentUser = async (token) => {
  // const response = await api.get("/api/auth/me", {//local
  const response = await axiosInstance.get("api/auth/me",{
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};