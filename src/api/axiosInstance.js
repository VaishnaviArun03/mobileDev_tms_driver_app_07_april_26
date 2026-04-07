import axios from "axios";
import * as SecureStore from "expo-secure-store";

const axiosInstance = axios.create({
  // baseURL: process.env.EXPO_PUBLIC_API_URL,//local
  baseURL: BASE_URL, //dev
  timeout: 15000,
});

axiosInstance.interceptors.request.use(
  async (config) => {
    const token = await SecureStore.getItemAsync("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default axiosInstance;
