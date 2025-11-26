import React, { useState, useCallback, useRef, useEffect } from "react";
import { Alert, Image, StyleSheet, TouchableOpacity, View, TextInput} from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { MaterialIcons, Ionicons } from "@expo/vector-icons";
import { jwtDecode } from "jwt-decode";

import TopBar from "./components/TopBar";

//import * as Sentry from "sentry-expo";

import JRMAppTheme from "./navigation/JRMAppTheme";
import AuthNavigator from "./navigation/AuthNavigator";
import OfflineNotice from "./components/OfflineNotice";
import AppAuthContext from "./auth/AppAuthContext";
import FeedNavigator from "./navigation/FeedNavigator";
import ProfileNavigator from "./navigation/ProfileNavigator";
import MinistriesNavigator from "./navigation/MinistriesNavigator";
import EventsNavigator from "./navigation/EventsNavigator";
import ResourcesNavigator from "./navigation/ResourcesNavigator";
import AppAuthStorage from "./auth/AppAuthStorage";
//import SplashScreenVideo from "./components/SplashScreenVideo";
import MagazineNavigator from "./navigation/MagazineNavigator";
import LoggedInFeedNavigator from "./navigation/LoggedInFeedNavigator";

const Tab = createBottomTabNavigator();

const isJWTExpired = (token) => {
  if (!token) return true;

  try {
    const decodedHeader = jwtDecode(token, { header: true });
    const decodedToken = jwtDecode(token);
    const currentTime = Date.now() / 1000; // Convert to seconds
    console.log("isJWTExpired return=", decodedToken.exp < currentTime);
    return decodedToken.exp < currentTime;
  } catch (error) {
    console.error("isJWTExpired: Error decoding token:", error);
    return true; // Consider the token expired if decoding fails
  }
};

export default function App() {
  //  For Splash screen video
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setTimeout(() => setLoading(false), 8000);
  }, []);

  //  TODO : Not used - need cleanup
  const [playing, setPlaying] = useState(false);
  const onStateChange = useCallback((state) => {
    if (state === "ended") {
      setPlaying(false);
      Alert.alert("video has finished playing!");
    }
  }, []);

  const [user, setUser] = useState();

  const restoreAuthInfo = async () => {
    const userInfo = await AppAuthStorage.getAuthInfo();
    console.log("User object=", userInfo);

    //  Check if the JWT has expired. This can happen when the app started after long time
    if (userInfo) {
      if (isJWTExpired(userInfo.jwt) === false) {
        setUser(userInfo);
      } else {
        console.log("App.js removing auth info due to expiration!");
        //  Remove all auth info as it has expired
        await AppAuthStorage.removeAuthInfo();
      }
    }
  };

  /*
  //  Initialize Sentry to track crashes
  //Sentry.init({
    //dsn: "https://3be6fab3177a42af8b1bbda49f2196e0@o4504894812323840.ingest.sentry.io/4504894844108800",
    // Set tracesSampleRate to 1.0 to capture 100% of transactions for performance monitoring.
    // We recommend adjusting this value in production.
    //tracesSampleRate: 1.0,
  //});

  Sentry.init({
    dsn: "https://3be6fab3177a42af8b1bbda49f2196e0@o4504894812323840.ingest.sentry.io/4504894844108800",
    enableInExpoDevelopment: true,
    debug: true, // If `true`, Sentry will try to print out useful debugging information if something goes wrong with sending the event. Set it to `false` in production
  });
*/

  useEffect(() => {
    restoreAuthInfo();
  }, []);

  return (
    <AppAuthContext.Provider value={{ user, setUser }}>
      <OfflineNotice />
      <NavigationContainer theme={JRMAppTheme}>
        <Tab.Navigator>
          {user ? (
            <Tab.Screen
              name="Home"
              component={LoggedInFeedNavigator}
              options={{
                headerTitle: "Home",
                tabBarIcon: ({ color, size }) => (
                  <MaterialIcons name="home" color={color} size={size} />
                ),
              }}
            />
          ) : (
            <Tab.Screen
              name="Home"
              component={FeedNavigator}
              options={{
                header: () => <TopBar />,
                tabBarIcon: ({ color, size }) => (
                  <Ionicons name="home" size={24} color={color} />
                ),
              }}
            />
          )}
          
          <Tab.Screen
            name="Videos"
            component={EventsNavigator}
            options={{
              header: () => <TopBar />,
              tabBarIcon: ({ color, size }) => (
                <MaterialIcons name="ondemand-video" color={color} size={24} />
              ),
            }}
          />
          <Tab.Screen
            name="Live"
            component={MagazineNavigator}
            options={{
              header: () => <TopBar />,
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="radio" size={24} color={color} />
              ),
            }}
          />
          <Tab.Screen
            name="Magazine"
            component={ResourcesNavigator}
            options={{
              header: () => <TopBar />,
              tabBarIcon: ({ color, size }) => (
                <MaterialIcons name="menu-book" color={color} size={24} />
              ),
            }}
          />
          {/*
            <Tab.Screen
              name="Ministries"
              component={MinistriesNavigator}
              options={{
                headerShown: false,
                tabBarIcon: ({ color, size }) => (
                  <MaterialIcons name="groups" color={color} size={size}/>
                ),
              }}
            />
            */}
          {user ? (
            <Tab.Screen
              name="Profile"
              component={ProfileNavigator}
              options={{
                headerTitle: "Profile",
                tabBarIcon: ({ color, size }) => (
                  <MaterialIcons name="account-box" color={color} size={24} />
                ),
                headerShown: false,
              }}
            />
          ) : (
            <Tab.Screen
              name="Profile"
              component={AuthNavigator}
              options={{
                tabBarIcon: ({ color, size }) => (
                  <Ionicons name="person-circle" size={24} color={color} />
                ),
                headerShown: false,
              }}
            />
          )}
        </Tab.Navigator>
      </NavigationContainer>
    </AppAuthContext.Provider>
  );
}


const styles = StyleSheet.create({
  /* TOP BAR */
  topBar: {
    width: "100%",
    height: 90,
    backgroundColor: "#EAE4F1",
    paddingTop: 15,
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  logo: {
    width: 55,
    height: 55,
    borderRadius: 40,
    resizeMode: "contain",
  },

  searchBox: {
    flex: 1,
    height: 40,
    backgroundColor: "#FFFFFF",
    borderRadius: 25,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#D3C4DF",
  },

  searchInput: {
    flex: 1,
    fontSize: 15,
    color: "#4A1A64",
    paddingVertical: 0,
  },

  iconButton: {
    padding: 3,
  },

  row:{
    flexDirection: "row",
  }
});
