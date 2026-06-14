import type { Location } from "./types";

export const LOCATIONS: Location[] = [
  "forehead",
  "temples",
  "one_side",
  "back_of_head",
  "whole_head",
];

export const LOCATION_LABELS: Record<Location, string> = {
  forehead: "Forehead",
  temples: "Temples",
  one_side: "One side",
  back_of_head: "Back of head",
  whole_head: "Whole head",
};

export const SYMPTOMS = [
  "nausea",
  "light_sensitivity",
  "sound_sensitivity",
  "aura",
  "dizziness",
] as const;

export const SYMPTOM_LABELS: Record<string, string> = {
  nausea: "Nausea",
  light_sensitivity: "Light sensitivity",
  sound_sensitivity: "Sound sensitivity",
  aura: "Aura",
  dizziness: "Dizziness",
};

export const TRIGGERS = [
  "stress",
  "poor_sleep",
  "weather",
  "screen_time",
  "alcohol",
  "missed_meal",
  "unknown",
] as const;

export const TRIGGER_LABELS: Record<string, string> = {
  stress: "Stress",
  poor_sleep: "Poor sleep",
  weather: "Weather",
  screen_time: "Screen time",
  alcohol: "Alcohol",
  missed_meal: "Missed meal",
  unknown: "Unknown",
};

export const theme = {
  bg: "#F5F7FA",
  surface: "#FFFFFF",
  text: "#1A2B3C",
  textMuted: "#5A6B7C",
  primary: "#4A6FA5",
  primaryText: "#FFFFFF",
  border: "#D8E0E8",
  danger: "#C45C5C",
  chip: "#E8EEF4",
  chipSelected: "#4A6FA5",
  spacing: 16,
  spacingSm: 8,
  radius: 12,
};
