import { useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  LOCATIONS,
  LOCATION_LABELS,
  SYMPTOMS,
  SYMPTOM_LABELS,
  TRIGGERS,
  TRIGGER_LABELS,
  theme,
} from "../constants";
import { createEpisode } from "../db";
import type { CreateEpisodeInput, Location } from "../types";

type Props = {
  onDone: () => void;
  onCancel: () => void;
};

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function defaultDateParts(): { date: string; time: string } {
  const now = new Date();
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const time = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  return { date, time };
}

function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
        {label}
      </Text>
    </Pressable>
  );
}

export default function LogScreen({ onDone, onCancel }: Props) {
  const defaults = defaultDateParts();
  const [intensity, setIntensity] = useState<number | null>(null);
  const [dateStr, setDateStr] = useState(defaults.date);
  const [timeStr, setTimeStr] = useState(defaults.time);
  const [durationMinutes, setDurationMinutes] = useState("");
  const [location, setLocation] = useState<Location>("whole_head");
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [triggers, setTriggers] = useState<string[]>([]);
  const [medicationName, setMedicationName] = useState("");
  const [medicationHelped, setMedicationHelped] = useState<boolean | null>(null);
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const toggleItem = (list: string[], item: string): string[] =>
    list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

  const validate = (): CreateEpisodeInput | null => {
    const nextErrors: string[] = [];

    if (intensity == null) {
      nextErrors.push("Intensity is required.");
    } else if (intensity < 1 || intensity > 10) {
      nextErrors.push("Intensity must be between 1 and 10.");
    }

    const startedAt = new Date(`${dateStr}T${timeStr}`);
    if (Number.isNaN(startedAt.getTime())) {
      nextErrors.push("Start date/time is invalid.");
    }

    let duration: number | undefined;
    if (durationMinutes.trim()) {
      duration = Number(durationMinutes);
      if (!Number.isFinite(duration) || duration <= 0) {
        nextErrors.push("Duration must be a positive number.");
      }
    }

    if (medicationName.length > 80) {
      nextErrors.push("Medication name must be 80 characters or fewer.");
    }

    if (notes.length > 1000) {
      nextErrors.push("Notes must be 1000 characters or fewer.");
    }

    if (medicationHelped != null && !medicationName.trim()) {
      nextErrors.push(
        "Medication helped can only be set when medication name is filled."
      );
    }

    setErrors(nextErrors);
    if (nextErrors.length) return null;

    const input: CreateEpisodeInput = {
      intensity: intensity!,
      startedAt: startedAt.toISOString(),
      location,
      symptoms,
      triggers,
    };
    if (duration != null) input.durationMinutes = duration;
    const med = medicationName.trim();
    if (med) {
      input.medicationName = med;
      if (medicationHelped != null) input.medicationHelped = medicationHelped;
    }
    const noteText = notes.trim();
    if (noteText) input.notes = noteText;

    return input;
  };

  const save = async () => {
    const input = validate();
    if (!input) return;
    setSaving(true);
    try {
      await createEpisode(input);
      onDone();
    } catch {
      Alert.alert("Save failed", "Could not save the episode. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Log headache</Text>

        {errors.length > 0 && (
          <View style={styles.errorBox}>
            {errors.map((e) => (
              <Text key={e} style={styles.errorText}>{e}</Text>
            ))}
          </View>
        )}

        <Text style={styles.label}>Intensity (required)</Text>
        <View style={styles.chipRow}>
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
            <Chip
              key={n}
              label={String(n)}
              selected={intensity === n}
              onPress={() => setIntensity(n)}
            />
          ))}
        </View>

        <Text style={styles.label}>Started at</Text>
        <View style={styles.row}>
          <TextInput
            accessibilityLabel="Start date"
            style={styles.input}
            value={dateStr}
            onChangeText={setDateStr}
            placeholder="YYYY-MM-DD"
            autoCapitalize="none"
          />
          <TextInput
            accessibilityLabel="Start time"
            style={styles.input}
            value={timeStr}
            onChangeText={setTimeStr}
            placeholder="HH:MM"
            autoCapitalize="none"
          />
        </View>

        <Text style={styles.label}>Duration (minutes, optional)</Text>
        <TextInput
          accessibilityLabel="Duration in minutes"
          style={styles.input}
          value={durationMinutes}
          onChangeText={setDurationMinutes}
          keyboardType="number-pad"
          placeholder="e.g. 120"
        />

        <Text style={styles.label}>Location</Text>
        <View style={styles.chipRow}>
          {LOCATIONS.map((loc) => (
            <Chip
              key={loc}
              label={LOCATION_LABELS[loc]}
              selected={location === loc}
              onPress={() => setLocation(loc)}
            />
          ))}
        </View>

        <Text style={styles.label}>Symptoms</Text>
        <View style={styles.chipRow}>
          {SYMPTOMS.map((s) => (
            <Chip
              key={s}
              label={SYMPTOM_LABELS[s]}
              selected={symptoms.includes(s)}
              onPress={() => setSymptoms(toggleItem(symptoms, s))}
            />
          ))}
        </View>

        <Text style={styles.label}>Triggers</Text>
        <View style={styles.chipRow}>
          {TRIGGERS.map((t) => (
            <Chip
              key={t}
              label={TRIGGER_LABELS[t]}
              selected={triggers.includes(t)}
              onPress={() => setTriggers(toggleItem(triggers, t))}
            />
          ))}
        </View>

        <Text style={styles.label}>Medication (optional)</Text>
        <TextInput
          accessibilityLabel="Medication name"
          style={styles.input}
          value={medicationName}
          onChangeText={(v) => {
            setMedicationName(v);
            if (!v.trim()) setMedicationHelped(null);
          }}
          maxLength={80}
          placeholder="Medication name"
        />

        {medicationName.trim().length > 0 && (
          <>
            <Text style={styles.label}>Did medication help?</Text>
            <View style={styles.chipRow}>
              <Chip
                label="Yes"
                selected={medicationHelped === true}
                onPress={() => setMedicationHelped(true)}
              />
              <Chip
                label="No"
                selected={medicationHelped === false}
                onPress={() => setMedicationHelped(false)}
              />
            </View>
          </>
        )}

        <Text style={styles.label}>Notes (optional)</Text>
        <TextInput
          accessibilityLabel="Notes"
          style={[styles.input, styles.notes]}
          value={notes}
          onChangeText={setNotes}
          maxLength={1000}
          multiline
          placeholder="Anything else worth noting"
        />
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          accessibilityLabel="Save headache episode"
          accessibilityRole="button"
          disabled={saving}
          onPress={save}
          style={[styles.primaryBtn, saving && styles.disabled]}
        >
          <Text style={styles.primaryBtnText}>
            {saving ? "Saving…" : "Save"}
          </Text>
        </Pressable>
        <Pressable
          accessibilityLabel="Cancel"
          accessibilityRole="button"
          onPress={onCancel}
          style={styles.secondaryBtn}
        >
          <Text style={styles.secondaryBtnText}>Cancel</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.bg },
  content: { padding: theme.spacing, paddingBottom: 140 },
  title: {
    fontSize: 24,
    fontWeight: "600",
    color: theme.text,
    marginBottom: theme.spacing,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.text,
    marginTop: theme.spacing,
    marginBottom: theme.spacingSm,
  },
  row: { flexDirection: "row", gap: theme.spacingSm },
  input: {
    flex: 1,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radius,
    padding: 14,
    fontSize: 16,
    color: theme.text,
    marginBottom: theme.spacingSm,
  },
  notes: { minHeight: 100, textAlignVertical: "top" },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: theme.spacingSm },
  chip: {
    backgroundColor: theme.chip,
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 14,
    minHeight: 44,
    justifyContent: "center",
  },
  chipSelected: { backgroundColor: theme.chipSelected },
  chipText: { fontSize: 15, color: theme.text },
  chipTextSelected: { color: theme.primaryText, fontWeight: "600" },
  errorBox: {
    backgroundColor: "#FDECEC",
    borderRadius: theme.radius,
    padding: theme.spacing,
    marginBottom: theme.spacingSm,
    borderWidth: 1,
    borderColor: theme.danger,
  },
  errorText: { fontSize: 15, color: theme.danger, marginBottom: 4 },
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
  disabled: { opacity: 0.6 },
});
