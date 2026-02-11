export type EQ5DDimensions = {
  mobility: number;
  selfCare: number;
  usualActivities: number;
  painDiscomfort: number;
  anxietyDepression: number;
};

export type EQ5DRecord = {
  id: string;
  timestamp: string;
  patientName: string;
  code: string;
  score: number;
} & EQ5DDimensions;

export const ThaiOptions = [
  { value: 1, label: "1. ไม่มีปัญหา" },
  { value: 2, label: "2. มีปัญหาเล็กน้อย" },
  { value: 3, label: "3. มีปัญหาปานกลาง" },
  { value: 4, label: "4. มีปัญหาอย่างมาก" },
  { value: 5, label: "5. มีปัญหามากที่สุด" },
];

export function calculateUtilityScore(dims: EQ5DDimensions): number {
  // Mock-up deduction logic based on common EQ-5D patterns
  // 1.0 is full health. Deduct for each dimension that is > 1.
  let score = 1.0;
  const values = Object.values(dims);
  
  // Basic mock formula: subtract 0.05 for each level above 1
  values.forEach(v => {
    score -= (v - 1) * 0.15;
  });

  // Clamp at -0.1 as a mock minimum
  return Math.max(-0.1, Math.min(1.0, parseFloat(score.toFixed(3))));
}

export function getScoreColor(score: number): string {
  if (score >= 0.8) return "text-emerald-600 font-bold";
  if (score >= 0.5) return "text-orange-500 font-bold";
  return "text-destructive font-bold";
}

export function generateCSV(records: EQ5DRecord[]) {
  const headers = ["Timestamp", "Patient Name", "State Code", "Utility Score", "Mobility", "Self-Care", "Usual Activities", "Pain", "Anxiety"];
  const rows = records.map(r => [
    r.timestamp,
    r.patientName,
    r.code,
    r.score,
    r.mobility,
    r.selfCare,
    r.usualActivities,
    r.painDiscomfort,
    r.anxietyDepression
  ]);

  const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
  
  // Add UTF-8 BOM for Excel Thai character support
  const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `EQ5D_History_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
