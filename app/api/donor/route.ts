import { NextResponse } from "next/server";
import { computeDonorMetrics, loadBloodDonationData } from "@/lib/donor";

export async function GET() {
  const data = loadBloodDonationData();
  const metrics = computeDonorMetrics(data);
  const {
    dateOfBirth: _hiddenDob,
    heightCm: _hiddenHeight,
    weightKg: _hiddenWeight,
    ...publicDonor
  } = data.donor;

  return NextResponse.json({
    donor: publicDonor,
    eligibility: data.eligibility,
    contact: data.contact,
    computed: {
      ageYears: metrics.ageYears,
      ageMonths: metrics.ageMonths,
      ageFormatted: metrics.ageFormatted,
      bmi: metrics.bmi,
      bmiCategory: metrics.bmiCategory,
      totalDonations: metrics.totalDonations,
      totalVolumeMl: metrics.totalVolumeMl,
      lastDonationDate: metrics.lastDonationDateIso,
      nextDonationDate: metrics.nextDonationDateIso,
      daysSinceLast: metrics.daysSinceLast,
      daysUntilNext: metrics.daysUntilNext,
      isEligibleNow: metrics.isEligibleNow,
      recoveryPercent: metrics.recoveryPercent,
    },
    donations: metrics.sortedDonations,
  });
}
