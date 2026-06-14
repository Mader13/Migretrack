import type { HeadacheEpisode } from "./types";

export function getHeadacheDaysCount(episodes: HeadacheEpisode[]): number {
  const days = new Set(episodes.map((e) => e.startedAt.slice(0, 10)));
  return days.size;
}

export function getAverageIntensity(episodes: HeadacheEpisode[]): number {
  if (episodes.length === 0) return 0;
  const sum = episodes.reduce((acc, e) => acc + e.intensity, 0);
  return sum / episodes.length;
}

export function getTopItems(
  episodes: HeadacheEpisode[],
  field: "symptoms" | "triggers"
): string[] {
  const counts = new Map<string, number>();
  for (const ep of episodes) {
    for (const item of ep[field]) {
      counts.set(item, (counts.get(item) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([item]) => item);
}

export function getMedicationHelpedRate(episodes: HeadacheEpisode[]): {
  total: number;
  helped: number;
  percentage: number;
} {
  const withMed = episodes.filter((e) => e.medicationName?.trim());
  const helped = withMed.filter((e) => e.medicationHelped === true).length;
  const total = withMed.length;
  return {
    total,
    helped,
    percentage: total === 0 ? 0 : (helped / total) * 100,
  };
}

export function getMonthlyBreakdown(episodes: HeadacheEpisode[]): string[] {
  const byMonth = new Map<string, HeadacheEpisode[]>();
  for (const ep of episodes) {
    const d = new Date(ep.startedAt);
    const key = d.toLocaleString("en-US", { month: "long", year: "numeric" });
    const list = byMonth.get(key) ?? [];
    list.push(ep);
    byMonth.set(key, list);
  }
  return [...byMonth.entries()]
    .sort(
      (a, b) =>
        new Date(b[1][0].startedAt).getTime() -
        new Date(a[1][0].startedAt).getTime()
    )
    .map(([month, eps]) => {
      const avg = getAverageIntensity(eps);
      return `${month}: ${eps.length} episodes, average intensity ${avg.toFixed(1)}`;
    });
}

export function filterThisMonth(episodes: HeadacheEpisode[]): HeadacheEpisode[] {
  const now = new Date();
  return episodes.filter((e) => {
    const d = new Date(e.startedAt);
    return (
      d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
    );
  });
}
