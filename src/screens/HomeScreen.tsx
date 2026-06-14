import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  filterThisMonth,
  getAverageIntensity,
  getHeadacheDaysCount,
  getMedicationHelpedRate,
  getTopItems,
} from "../analytics";
import {
  LOCATION_LABELS,
  TRIGGER_LABELS,
  theme,
} from "../constants";
import { deleteEpisode, listEpisodes } from "../db";
import type { HeadacheEpisode } from "../types";

type Props = {
  refreshKey: number;
  onLog: () => void;
  onAnalytics: () => void;
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function HomeScreen({ refreshKey, onLog, onAnalytics }: Props) {
  const [episodes, setEpisodes] = useState<HeadacheEpisode[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setEpisodes(await listEpisodes());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const thisMonth = filterThisMonth(episodes);
  const topTrigger = getTopItems(thisMonth, "triggers")[0];
  const medRate = getMedicationHelpedRate(thisMonth);

  const confirmDelete = (episode: HeadacheEpisode) => {
    Alert.alert(
      "Delete episode?",
      `Remove headache logged on ${formatDate(episode.startedAt)}? This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await deleteEpisode(episode.id);
            load();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.content}
      >
        <Text style={styles.title}>Headache Tracker</Text>
        <Text style={styles.sectionTitle}>This month</Text>
        <View style={styles.statsGrid}>
          <Stat label="Headache days" value={String(getHeadacheDaysCount(thisMonth))} />
          <Stat label="Total episodes" value={String(thisMonth.length)} />
          <Stat
            label="Average intensity"
            value={thisMonth.length ? getAverageIntensity(thisMonth).toFixed(1) : "—"}
          />
          <Stat
            label="Most common trigger"
            value={topTrigger ? TRIGGER_LABELS[topTrigger] ?? topTrigger : "—"}
          />
          <Stat
            label="Medication helped"
            value={
              medRate.total
                ? `${medRate.percentage.toFixed(0)}% (${medRate.helped}/${medRate.total})`
                : "—"
            }
          />
        </View>

        <Text style={styles.sectionTitle}>Recent episodes</Text>
        {loading ? (
          <ActivityIndicator color={theme.primary} style={styles.loader} />
        ) : episodes.length === 0 ? (
          <Text style={styles.empty}>
            No headache episodes yet. Log the first one when you're ready.
          </Text>
        ) : (
          episodes.map((ep) => (
            <View key={ep.id} style={styles.card}>
              <View style={styles.cardRow}>
                <Text style={styles.cardTitle}>
                  Intensity {ep.intensity}/10
                </Text>
                <Pressable
                  accessibilityLabel={`Delete episode from ${formatDate(ep.startedAt)}`}
                  accessibilityRole="button"
                  onPress={() => confirmDelete(ep)}
                  style={styles.deleteBtn}
                >
                  <Text style={styles.deleteText}>Delete</Text>
                </Pressable>
              </View>
              <Text style={styles.cardMeta}>{formatDate(ep.startedAt)}</Text>
              <Text style={styles.cardMeta}>
                {LOCATION_LABELS[ep.location]}
                {ep.durationMinutes ? ` · ${ep.durationMinutes} min` : ""}
              </Text>
            </View>
          ))
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          accessibilityLabel="Log headache"
          accessibilityRole="button"
          onPress={onLog}
          style={styles.primaryBtn}
        >
          <Text style={styles.primaryBtnText}>Log headache</Text>
        </Pressable>
        <Pressable
          accessibilityLabel="Open analytics"
          accessibilityRole="button"
          onPress={onAnalytics}
          style={styles.secondaryBtn}
        >
          <Text style={styles.secondaryBtnText}>Analytics</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.bg },
  content: { padding: theme.spacing, paddingBottom: 120 },
  title: {
    fontSize: 28,
    fontWeight: "600",
    color: theme.text,
    marginBottom: theme.spacing,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: theme.text,
    marginTop: theme.spacing,
    marginBottom: theme.spacingSm,
  },
  statsGrid: { gap: theme.spacingSm },
  stat: {
    backgroundColor: theme.surface,
    borderRadius: theme.radius,
    padding: theme.spacing,
    borderWidth: 1,
    borderColor: theme.border,
  },
  statLabel: { fontSize: 14, color: theme.textMuted, marginBottom: 4 },
  statValue: { fontSize: 20, fontWeight: "600", color: theme.text },
  empty: {
    fontSize: 16,
    color: theme.textMuted,
    lineHeight: 24,
    marginTop: theme.spacingSm,
  },
  loader: { marginTop: theme.spacing },
  card: {
    backgroundColor: theme.surface,
    borderRadius: theme.radius,
    padding: theme.spacing,
    marginBottom: theme.spacingSm,
    borderWidth: 1,
    borderColor: theme.border,
  },
  cardRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitle: { fontSize: 17, fontWeight: "600", color: theme.text },
  cardMeta: { fontSize: 15, color: theme.textMuted, marginTop: 4 },
  deleteBtn: { padding: theme.spacingSm },
  deleteText: { fontSize: 15, color: theme.danger },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: theme.spacing,
    backgroundColor: theme.surface,
    borderTopWidth: 1,
    borderTopColor: theme.border,
    gap: theme.spacingSm,
  },
  primaryBtn: {
    backgroundColor: theme.primary,
    borderRadius: theme.radius,
    paddingVertical: 16,
    alignItems: "center",
  },
  primaryBtnText: { fontSize: 17, fontWeight: "600", color: theme.primaryText },
  secondaryBtn: {
    borderRadius: theme.radius,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: theme.border,
  },
  secondaryBtnText: { fontSize: 17, color: theme.primary },
});
