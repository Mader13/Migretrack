import { useCallback, useEffect, useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  getAverageIntensity,
  getHeadacheDaysCount,
  getMedicationHelpedRate,
  getMonthlyBreakdown,
  getTopItems,
} from "../analytics";
import { SYMPTOM_LABELS, TRIGGER_LABELS, theme } from "../constants";
import { listEpisodes } from "../db";
import type { HeadacheEpisode } from "../types";

type Props = {
  refreshKey: number;
  onBack: () => void;
};

export default function AnalyticsScreen({ refreshKey, onBack }: Props) {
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

  const med = getMedicationHelpedRate(episodes);
  const topTriggers = getTopItems(episodes, "triggers").slice(0, 5);
  const topSymptoms = getTopItems(episodes, "symptoms").slice(0, 5);
  const monthly = getMonthlyBreakdown(episodes);

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.content}
      >
        <Text style={styles.title}>Analytics</Text>

        {loading ? (
          <ActivityIndicator color={theme.primary} />
        ) : (
          <>
            <Block title="Overview">
              <Line label="Total episodes" value={String(episodes.length)} />
              <Line
                label="Headache days"
                value={String(getHeadacheDaysCount(episodes))}
              />
              <Line
                label="Average intensity"
                value={
                  episodes.length
                    ? getAverageIntensity(episodes).toFixed(1)
                    : "—"
                }
              />
            </Block>

            <Block title="Top triggers">
              {topTriggers.length === 0 ? (
                <Text style={styles.muted}>No triggers logged yet.</Text>
              ) : (
                topTriggers.map((t) => (
                  <Text key={t} style={styles.item}>
                    {TRIGGER_LABELS[t] ?? t}
                  </Text>
                ))
              )}
            </Block>

            <Block title="Top symptoms">
              {topSymptoms.length === 0 ? (
                <Text style={styles.muted}>No symptoms logged yet.</Text>
              ) : (
                topSymptoms.map((s) => (
                  <Text key={s} style={styles.item}>
                    {SYMPTOM_LABELS[s] ?? s}
                  </Text>
                ))
              )}
            </Block>

            <Block title="Medication effectiveness">
              <Line label="Total medication uses" value={String(med.total)} />
              <Line label="Helped count" value={String(med.helped)} />
              <Line
                label="Helped percentage"
                value={
                  med.total ? `${med.percentage.toFixed(0)}%` : "—"
                }
              />
            </Block>

            <Block title="Monthly breakdown">
              {monthly.length === 0 ? (
                <Text style={styles.muted}>No episodes yet.</Text>
              ) : (
                monthly.map((line) => (
                  <Text key={line} style={styles.item}>{line}</Text>
                ))
              )}
            </Block>

            <Block title="Coming later">
              <Text style={styles.muted}>Weather context: coming later</Text>
              <Text style={styles.muted}>AI summary: coming later</Text>
              <Text style={styles.muted}>Doctor report: coming later</Text>
            </Block>
          </>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          accessibilityLabel="Back to home"
          accessibilityRole="button"
          onPress={onBack}
          style={styles.secondaryBtn}
        >
          <Text style={styles.secondaryBtnText}>Back</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.block}>
      <Text style={styles.blockTitle}>{title}</Text>
      {children}
    </View>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.line}>
      <Text style={styles.lineLabel}>{label}</Text>
      <Text style={styles.lineValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.bg },
  content: { padding: theme.spacing, paddingBottom: 100 },
  title: {
    fontSize: 28,
    fontWeight: "600",
    color: theme.text,
    marginBottom: theme.spacing,
  },
  block: {
    backgroundColor: theme.surface,
    borderRadius: theme.radius,
    padding: theme.spacing,
    marginBottom: theme.spacing,
    borderWidth: 1,
    borderColor: theme.border,
  },
  blockTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: theme.text,
    marginBottom: theme.spacingSm,
  },
  line: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  lineLabel: { fontSize: 15, color: theme.textMuted },
  lineValue: { fontSize: 15, fontWeight: "600", color: theme.text },
  item: { fontSize: 15, color: theme.text, marginBottom: 4 },
  muted: { fontSize: 15, color: theme.textMuted, marginBottom: 4 },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: theme.spacing,
    backgroundColor: theme.surface,
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
  secondaryBtn: {
    borderRadius: theme.radius,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: theme.border,
  },
  secondaryBtnText: { fontSize: 17, color: theme.primary },
});
