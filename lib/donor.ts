import fs from "fs";
import path from "path";

export interface DonationRecord {
  id: string;
  date: string;
  center: string;
  city: string;
  component: string;
  volumeMl: number;
  notes?: string;
}

export interface BloodDonationData {
  _instructions?: string;
  donor: {
    fullName: string;
    bloodGroup: string;
    rhFactor: string;
    canDonateTo: string[];
    canReceiveFrom: string[];
    dateOfBirth: string;
    heightCm: number;
    weightKg: number;
    hemoglobinGdL?: number;
    donorRegistryId?: string;
    city: string;
    country: string;
    availabilityNote: string;
  };
  eligibility: {
    intervalDays: number;
    nextDonationDateOverride?: string;
    healthScreeningNote: string;
  };
  contact: {
    phoneDisplay: string;
    phoneHref: string;
    whatsappNumber: string;
    email: string;
    website?: string;
    emergencyHours: string;
  };
  donations: DonationRecord[];
}

export interface ComputedDonorMetrics {
  ageYears: number;
  ageMonths: number;
  ageFormatted: string;
  bmi: number;
  bmiCategory: "Underweight" | "Normal weight" | "Overweight" | "Obese";
  bmiScalePercent: number;
  totalDonations: number;
  totalVolumeMl: number;
  lastDonationDateIso: string | null;
  lastDonationFormatted: string;
  nextDonationDateIso: string | null;
  nextDonationFormatted: string;
  daysSinceLast: number | null;
  daysUntilNext: number;
  isEligibleNow: boolean;
  recoveryPercent: number;
  sortedDonations: DonationRecord[];
}

function parseIsoDateUtc(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, (month || 1) - 1, day || 1));
}

function formatUtcDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatIsoDate(iso: string): string {
  return formatUtcDate(parseIsoDateUtc(iso));
}

export function calculateAgeYearsMonths(
  dateOfBirthIso: string,
  now: Date = new Date()
): { years: number; months: number; formatted: string } {
  const dob = parseIsoDateUtc(dateOfBirthIso);
  let years = now.getUTCFullYear() - dob.getUTCFullYear();
  let months = now.getUTCMonth() - dob.getUTCMonth();

  if (now.getUTCDate() < dob.getUTCDate()) {
    months -= 1;
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  years = Math.max(0, years);
  months = Math.max(0, months);

  const yearLabel = years === 1 ? "year" : "years";
  const monthLabel = months === 1 ? "month" : "months";
  const formatted = `${years} ${yearLabel}, ${months} ${monthLabel}`;

  return { years, months, formatted };
}

export function calculateBmi(weightKg: number, heightCm: number): {
  bmi: number;
  category: ComputedDonorMetrics["bmiCategory"];
  scalePercent: number;
} {
  const heightM = heightCm / 100;
  const raw = heightM > 0 ? weightKg / (heightM * heightM) : 0;
  const bmi = Number(raw.toFixed(1));

  let category: ComputedDonorMetrics["bmiCategory"] = "Normal weight";
  if (bmi < 18.5) {
    category = "Underweight";
  } else if (bmi < 25) {
    category = "Normal weight";
  } else if (bmi < 30) {
    category = "Overweight";
  } else {
    category = "Obese";
  }

  const scalePercent = Math.max(0, Math.min(100, Math.round(((bmi - 15) / 20) * 100)));
  return { bmi, category, scalePercent };
}

export function loadBloodDonationData(): BloodDonationData {
  const filePath = path.join(process.cwd(), "data", "blood-donation.json");
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as BloodDonationData;
}

export function computeDonorMetrics(
  data: BloodDonationData,
  now: Date = new Date()
): ComputedDonorMetrics {
  const todayUtc = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );

  const age = calculateAgeYearsMonths(data.donor.dateOfBirth, todayUtc);
  const { bmi, category: bmiCategory, scalePercent: bmiScalePercent } = calculateBmi(
    data.donor.weightKg,
    data.donor.heightCm
  );

  const sortedDonations = [...data.donations].sort((a, b) =>
    b.date.localeCompare(a.date)
  );

  const totalDonations = sortedDonations.length;
  const totalVolumeMl = sortedDonations.reduce((sum, item) => sum + item.volumeMl, 0);

  const intervalDays = Math.max(1, data.eligibility.intervalDays || 120);
  const msPerDay = 86_400_000;

  let lastDonationDateIso: string | null = null;
  let lastDonationFormatted = "No donations logged yet";
  let nextDonationDateIso: string | null = null;
  let nextDonationFormatted = "Eligible now";
  let daysSinceLast: number | null = null;
  let daysUntilNext = 0;
  let isEligibleNow = true;
  let recoveryPercent = 100;

  if (sortedDonations.length > 0) {
    lastDonationDateIso = sortedDonations[0].date;
    const lastDate = parseIsoDateUtc(lastDonationDateIso);
    lastDonationFormatted = formatUtcDate(lastDate);

    const nextDate = data.eligibility.nextDonationDateOverride
      ? parseIsoDateUtc(data.eligibility.nextDonationDateOverride)
      : new Date(lastDate.getTime() + intervalDays * msPerDay);

    nextDonationDateIso = nextDate.toISOString().slice(0, 10);
    nextDonationFormatted = formatUtcDate(nextDate);

    daysSinceLast = Math.max(
      0,
      Math.floor((todayUtc.getTime() - lastDate.getTime()) / msPerDay)
    );
    daysUntilNext = Math.ceil((nextDate.getTime() - todayUtc.getTime()) / msPerDay);
    isEligibleNow = daysUntilNext <= 0;
    recoveryPercent = isEligibleNow
      ? 100
      : Math.max(0, Math.min(100, Math.round((daysSinceLast / intervalDays) * 100)));
  } else if (data.eligibility.nextDonationDateOverride) {
    const nextDate = parseIsoDateUtc(data.eligibility.nextDonationDateOverride);
    nextDonationDateIso = nextDate.toISOString().slice(0, 10);
    nextDonationFormatted = formatUtcDate(nextDate);
    daysUntilNext = Math.ceil((nextDate.getTime() - todayUtc.getTime()) / msPerDay);
    isEligibleNow = daysUntilNext <= 0;
    recoveryPercent = isEligibleNow ? 100 : 0;
  }

  return {
    ageYears: age.years,
    ageMonths: age.months,
    ageFormatted: age.formatted,
    bmi,
    bmiCategory,
    bmiScalePercent,
    totalDonations,
    totalVolumeMl,
    lastDonationDateIso,
    lastDonationFormatted,
    nextDonationDateIso,
    nextDonationFormatted,
    daysSinceLast,
    daysUntilNext: Math.max(0, daysUntilNext),
    isEligibleNow,
    recoveryPercent,
    sortedDonations,
  };
}
