import * as SQLite from "expo-sqlite";
import type { CreateEpisodeInput, HeadacheEpisode } from "./types";

let db: SQLite.SQLiteDatabase | null = null;

function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 11)}`;
}

function rowToEpisode(row: Record<string, unknown>): HeadacheEpisode {
  return {
    id: row.id as string,
    intensity: row.intensity as number,
    startedAt: row.started_at as string,
    durationMinutes:
      row.duration_minutes != null
        ? (row.duration_minutes as number)
        : undefined,
    location: row.location as HeadacheEpisode["location"],
  // ponytail: JSON arrays avoid premature join tables. Ceiling: awkward querying by symptom/trigger; upgrade path: normalized episode_tags table.
    symptoms: JSON.parse(row.symptoms_json as string),
    triggers: JSON.parse(row.triggers_json as string),
    medicationName: (row.medication_name as string) || undefined,
    medicationHelped:
      row.medication_helped != null
        ? Boolean(row.medication_helped)
        : undefined,
    notes: (row.notes as string) || undefined,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

export async function initDb(): Promise<void> {
  if (db) return;
  db = await SQLite.openDatabaseAsync("headache.db");
  // ponytail: schema v1 uses CREATE TABLE IF NOT EXISTS only. Ceiling: no destructive migrations; upgrade path: PRAGMA user_version migrations.
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS headache_episodes (
      id TEXT PRIMARY KEY,
      intensity INTEGER NOT NULL,
      started_at TEXT NOT NULL,
      duration_minutes INTEGER NULL,
      location TEXT NOT NULL,
      symptoms_json TEXT NOT NULL,
      triggers_json TEXT NOT NULL,
      medication_name TEXT NULL,
      medication_helped INTEGER NULL,
      notes TEXT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}

export async function listEpisodes(): Promise<HeadacheEpisode[]> {
  if (!db) throw new Error("Database not initialized");
  const rows = await db.getAllAsync(
    "SELECT * FROM headache_episodes ORDER BY started_at DESC"
  );
  return rows.map((row) => rowToEpisode(row as Record<string, unknown>));
}

export async function createEpisode(
  input: CreateEpisodeInput
): Promise<HeadacheEpisode> {
  if (!db) throw new Error("Database not initialized");
  const now = new Date().toISOString();
  const episode: HeadacheEpisode = {
    id: newId(),
    ...input,
    createdAt: now,
    updatedAt: now,
  };
  await db.runAsync(
    `INSERT INTO headache_episodes (
      id, intensity, started_at, duration_minutes, location,
      symptoms_json, triggers_json, medication_name, medication_helped,
      notes, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      episode.id,
      episode.intensity,
      episode.startedAt,
      episode.durationMinutes ?? null,
      episode.location,
      JSON.stringify(episode.symptoms),
      JSON.stringify(episode.triggers),
      episode.medicationName ?? null,
      episode.medicationHelped != null
        ? episode.medicationHelped
          ? 1
          : 0
        : null,
      episode.notes ?? null,
      episode.createdAt,
      episode.updatedAt,
    ]
  );
  return episode;
}

export async function deleteEpisode(id: string): Promise<void> {
  if (!db) throw new Error("Database not initialized");
  await db.runAsync("DELETE FROM headache_episodes WHERE id = ?", [id]);
}
