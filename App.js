// import React, { useContext, useEffect ,useState } from "react";
// import { NavigationContainer } from "@react-navigation/native";
// import { createDrawerNavigator } from "@react-navigation/drawer";
// import { createNativeStackNavigator } from "@react-navigation/native-stack";
// import RemainderScreen from "./src/screens/remainders/RemainderScreen";
// import DashboardScreen from "./src/screens/dashboard/DashBoardScreen";
// import ProfileScreen from "./src/screens/profile/ProfileScreen";
// import LoginScreen from "./src/screens/auth/LoginScreen";
// import TripDetailsScreen from "./src/screens/trips/TripDetailsScreen";
// import MapScreen from "./src/screens/trips/MapScreen";
// import { AuthProvider, AuthContext } from "./src/context/AuthContext";
// import { View, ActivityIndicator, Platform, Alert } from "react-native";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import * as Notifications from "expo-notifications";
// import { navigationRef } from "./src/navigation/RootNavigation";
// import StartTripPopup from "./src/components/StartTripPopup";
// import { TripPopupProvider } from "./src/context/TripPopupContext";

// Notifications.setNotificationHandler({
//   handleNotification: async () => ({
//     shouldShowAlert: true,
//     shouldPlaySound: true,
//     shouldSetBadge: false,
//   }),
// });

// async function registerForPushNotificationsAsync() {
//   const { status } = await Notifications.requestPermissionsAsync();

//   if (status !== "granted") {
//     Alert.alert("Permission required", "Please enable notifications.");
//   }
// }

// const Drawer = createDrawerNavigator();
// const Stack = createNativeStackNavigator();


// function DrawerNavigator() {
//   return (
//     <Drawer.Navigator
//       screenOptions={{
//         headerStyle: { backgroundColor: "#1E88E5" },
//         headerTintColor: "#fff",
//       }}
//     >
//       <Drawer.Screen name="Dashboard" component={DashboardScreen} />
//       <Drawer.Screen name="Profile" component={ProfileScreen} />
//       <Drawer.Screen name="Reminders" component={RemainderScreen} />
//       <Drawer.Screen name="TripDetails" component={TripDetailsScreen} />
//       <Drawer.Screen name="MapScreen" component={MapScreen} />
//     </Drawer.Navigator>
//   );
// }

// function RootNavigator() {
//   const { driver, loading } = useContext(AuthContext);

//   if (loading) {
//     return (
//       <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
//         <ActivityIndicator size="large" />
//       </View>
//     );
//   }

//   return (
//     <NavigationContainer ref={navigationRef}> 
//       {driver ? (
//         <DrawerNavigator />
//       ) : (
//         <Stack.Navigator>
//           <Stack.Screen
//             name="Login"
//             component={LoginScreen}
//             options={{ headerShown: false }}
//           />
//         </Stack.Navigator>
//       )}
//     </NavigationContainer>

//   );
// }



// export default function App() {


// useEffect(() => {

//   registerForPushNotificationsAsync();

//   const subscription =
//     Notifications.addNotificationResponseReceivedListener(response => {

//       const tripId =
//         response.notification.request.content.data?.tripId;

//       if (tripId) {

//         navigationRef.navigate("Dashboard", {
//           startTripPopup: true,
//           tripId
//         });

//       }

//     });

//   return () => subscription.remove();

// }, []);


// useEffect(()=>{

//   const unsubscribe = navigationRef.addListener("state", () => {

//     const route = navigationRef.getCurrentRoute();

//     if(route?.params?.startTripPopup){

//       setTripData(route.params.trip);
//       setShowStartPopup(true);

//     }

//   });

//   return unsubscribe;

// },[]);


  

//   return (
//     <TripPopupProvider>
//     <AuthProvider>
//       <RootNavigator />
// </AuthProvider>
//     </TripPopupProvider>
//   );
// }








import React, { useContext, useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import RemainderScreen from "./src/screens/remainders/RemainderScreen";
import DashboardScreen from "./src/screens/dashboard/DashBoardScreen";
import ProfileScreen from "./src/screens/profile/ProfileScreen";
import LoginScreen from "./src/screens/auth/LoginScreen";
import TripDetailsScreen from "./src/screens/trips/TripDetailsScreen";
import MapScreen from "./src/screens/trips/MapScreen";
import { AuthProvider, AuthContext } from "./src/context/AuthContext";
import { View, ActivityIndicator, Alert } from "react-native";
import * as Notifications from "expo-notifications";
import { navigationRef } from "./src/navigation/RootNavigation";
import StartTripPopup from "./src/components/StartTripPopup";
import { TripPopupProvider, TripPopupContext } from "./src/context/TripPopupContext";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

async function registerForPushNotificationsAsync() {
  const { status } = await Notifications.requestPermissionsAsync();

  if (status !== "granted") {
    Alert.alert("Permission required", "Please enable notifications.");
  }
}

const Drawer = createDrawerNavigator();
const Stack = createNativeStackNavigator();

function DrawerNavigator() {
  return (
    <Drawer.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: "#1E88E5" },
        headerTintColor: "#fff",
      }}
    >
      <Drawer.Screen name="Dashboard" component={DashboardScreen} />
      <Drawer.Screen name="Profile" component={ProfileScreen} />
      <Drawer.Screen name="Reminders" component={RemainderScreen} />
      <Drawer.Screen name="TripDetails" component={TripDetailsScreen} />
      <Drawer.Screen name="MapScreen" component={MapScreen} />
    </Drawer.Navigator>
  );
}

/* GLOBAL POPUP COMPONENT */
function GlobalStartTripPopup() {
  const { showStartPopup, setShowStartPopup, tripData } =
    useContext(TripPopupContext);

  const { token } = useContext(AuthContext);

  return (
    <StartTripPopup
      visible={showStartPopup}
      tripData={tripData}
      token={token}
      onClose={() => setShowStartPopup(false)}
    />
  );
}

function RootNavigator() {
  const { driver, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer ref={navigationRef}>

      {driver ? (
        <DrawerNavigator />
      ) : (
        <Stack.Navigator>
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ headerShown: false }}
          />
        </Stack.Navigator>
      )}

      {/* GLOBAL POPUP INSIDE NAVIGATION */}
      <GlobalStartTripPopup />

    </NavigationContainer>
  );
}

function MainApp() {

  useEffect(() => {

    registerForPushNotificationsAsync();

    const subscription =
      Notifications.addNotificationResponseReceivedListener(response => {

        const tripId =
          response.notification.request.content.data?.tripId;

        if (tripId) {

          navigationRef.navigate("Dashboard", {
            startTripPopup: true,
            tripId
          });

        }

      });

    return () => subscription.remove();

  }, []);

  return <RootNavigator />;
}

export default function App() {
  return (
    <TripPopupProvider>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </TripPopupProvider>
  );
}