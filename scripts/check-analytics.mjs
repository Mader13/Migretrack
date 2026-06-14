// ponytail: duplicated analytics pure functions for node self-check without extra ts runner
function getHeadacheDaysCount(episodes) {
  const days = new Set(episodes.map((e) => e.startedAt.slice(0, 10)));
  return days.size;
}

function getAverageIntensity(episodes) {
  if (episodes.length === 0) return 0;
  return episodes.reduce((acc, e) => acc + e.intensity, 0) / episodes.length;
}

function getTopItems(episodes, field) {
  const counts = new Map();
  for (const ep of episodes) {
    for (const item of ep[field]) {
      counts.set(item, (counts.get(item) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([item]) => item);
}

function getMedicationHelpedRate(episodes) {
  const withMed = episodes.filter((e) => e.medicationName?.trim());
  const helped = withMed.filter((e) => e.medicationHelped === true).length;
  const total = withMed.length;
  return {
    total,
    helped,
    percentage: total === 0 ? 0 : (helped / total) * 100,
  };
}

const episodes = [
  {
    intensity: 8,
    startedAt: "2026-06-01T10:00:00.000Z",
    triggers: ["stress"],
    symptoms: ["nausea"],
    medicationName: "Ibuprofen",
    medicationHelped: true,
  },
  {
    intensity: 6,
    startedAt: "2026-06-01T18:00:00.000Z",
    triggers: ["poor_sleep", "stress"],
    symptoms: ["light_sensitivity"],
    medicationName: "Ibuprofen",
    medicationHelped: false,
  },
  {
    intensity: 4,
    startedAt: "2026-06-02T09:00:00.000Z",
    triggers: ["weather"],
    symptoms: [],
    medicationName: "",
    medicationHelped: undefined,
  },
];

const avg = getAverageIntensity(episodes);
if (avg !== 6) {
  console.error(`average intensity: expected 6, got ${avg}`);
  process.exit(1);
}

const topTrigger = getTopItems(episodes, "triggers")[0];
if (topTrigger !== "stress") {
  console.error(`top trigger: expected stress, got ${topTrigger}`);
  process.exit(1);
}

const med = getMedicationHelpedRate(episodes);
if (med.total !== 2 || med.helped !== 1 || med.percentage !== 50) {
  console.error(`medication rate: expected 2/1/50%, got ${JSON.stringify(med)}`);
  process.exit(1);
}

const days = getHeadacheDaysCount(episodes);
if (days !== 2) {
  console.error(`headache days: expected 2 (deduped), got ${days}`);
  process.exit(1);
}

console.log("analytics self-check passed");
