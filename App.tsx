import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { initDb } from "./src/db";
import { theme } from "./src/constants";
import HomeScreen from "./src/screens/HomeScreen";
import LogScreen from "./src/screens/LogScreen";
import AnalyticsScreen from "./src/screens/AnalyticsScreen";

type Screen = "home" | "log" | "analytics";

export default function App() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [screen, setScreen] = useState<Screen>("home");
  const [refreshKey, setRefreshKey] = useState(0);

  const boot = () => {
    setError(null);
    setReady(false);
    initDb()
      .then(() => setReady(true))
      .catch((e: unknown) => {
        const message =
          e instanceof Error ? e.message : "Database failed to initialize.";
        setError(message);
      });
  };

  useEffect(() => {
    boot();
  }, []);

  if (error) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.center} edges={["top", "bottom"]}>
          <Text style={styles.errorTitle}>Could not start app</Text>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable
            accessibilityLabel="Retry database initialization"
            accessibilityRole="button"
            onPress={boot}
            style={styles.retryBtn}
          >
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
          <StatusBar style="dark" />
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  if (!ready) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.center} edges={["top", "bottom"]}>
          <ActivityIndicator size="large" color={theme.primary} />
          <StatusBar style="dark" />
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      {screen === "log" ? (
        <LogScreen
          onDone={() => {
            setRefreshKey((k) => k + 1);
            setScreen("home");
          }}
          onCancel={() => setScreen("home")}
        />
      ) : screen === "analytics" ? (
        <AnalyticsScreen
          refreshKey={refreshKey}
          onBack={() => setScreen("home")}
        />
      ) : (
        <HomeScreen
          refreshKey={refreshKey}
          onLog={() => setScreen("log")}
          onAnalytics={() => setScreen("analytics")}
        />
      )}
      <StatusBar style="dark" />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.bg,
    padding: theme.spacing,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: theme.text,
    marginBottom: theme.spacingSm,
  },
  errorText: {
    fontSize: 16,
    color: theme.textMuted,
    textAlign: "center",
    marginBottom: theme.spacing,
  },
  retryBtn: {
    backgroundColor: theme.primary,
    borderRadius: theme.radius,
    paddingVertical: 14,
    paddingHorizontal: 24,
    minHeight: 48,
  },
  retryText: {
    fontSize: 17,
    fontWeight: "600",
    color: theme.primaryText,
  },
});
