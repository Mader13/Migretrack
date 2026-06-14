import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { initDb } from "./src/db";
import { theme } from "./src/constants";
import HomeScreen from "./src/screens/HomeScreen";
import LogScreen from "./src/screens/LogScreen";
import AnalyticsScreen from "./src/screens/AnalyticsScreen";

type Screen = "home" | "log" | "analytics";

export default function App() {
  const [ready, setReady] = useState(false);
  const [screen, setScreen] = useState<Screen>("home");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    initDb().then(() => setReady(true));
  }, []);

  if (!ready) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={theme.primary} />
        <StatusBar style="dark" />
      </View>
    );
  }

  if (screen === "log") {
    return (
      <>
        <LogScreen
          onDone={() => {
            setRefreshKey((k) => k + 1);
            setScreen("home");
          }}
          onCancel={() => setScreen("home")}
        />
        <StatusBar style="dark" />
      </>
    );
  }

  if (screen === "analytics") {
    return (
      <>
        <AnalyticsScreen
          refreshKey={refreshKey}
          onBack={() => setScreen("home")}
        />
        <StatusBar style="dark" />
      </>
    );
  }

  return (
    <>
      <HomeScreen
        refreshKey={refreshKey}
        onLog={() => setScreen("log")}
        onAnalytics={() => setScreen("analytics")}
      />
      <StatusBar style="dark" />
    </>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.bg,
  },
});
