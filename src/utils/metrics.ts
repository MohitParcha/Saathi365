import type {
  EngagementScoreBreakdown,
  FollowUpIndicator,
  MonthlyMetricRecord,
  PatientRecord,
} from '../types/saathi'

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val))
}

export function pct(numerator: number, denominator: number): number {
  if (denominator <= 0) return 0
  return Math.round((numerator / denominator) * 100)
}

/**
 * Transparent illustrative behavioural engagement score (0–100).
 * NOT a clinical or medical score.
 * Weights:
 *  - Care-plan activities: 25 pts
 *  - Activity progress:    20 pts
 *  - Meal logging:         20 pts
 *  - Scheduled tracking:   15 pts
 *  - Mission completion:   20 pts
 */
export function computePatientEngagementBreakdown(patient: PatientRecord): EngagementScoreBreakdown {
  const days = patient.recentDays
  const monthIdx = clamp(patient.currentMonth - 1, 0, 11)
  const monthRec = patient.monthlyHistory[monthIdx]

  const careDone = days.reduce((s, d) => s + d.carePlanCompleted, 0)
  const careTotal = days.reduce((s, d) => s + d.carePlanTotal, 0)
  const careScore = careTotal > 0 ? Math.round((careDone / careTotal) * 25) : 0

  const totalSteps = days.reduce((s, d) => s + d.steps, 0)
  const stepGoals = days.reduce((s, d) => s + d.stepGoal, 0)
  const activityRatio = stepGoals > 0 ? clamp(totalSteps / stepGoals, 0, 1) : 0
  const activityScore = Math.round(activityRatio * 20)

  const mealsDone = days.reduce((s, d) => s + d.mealsLogged, 0)
  const mealsTarget = days.reduce((s, d) => s + d.mealsTarget, 0)
  const mealScore = mealsTarget > 0 ? Math.round(clamp(mealsDone / mealsTarget, 0, 1) * 20) : 0

  const glucoseLogged = monthRec?.scheduledGlucoseLogged ?? 0
  const glucoseTotal = monthRec?.scheduledGlucoseTotal ?? 0
  const trackingScore =
    glucoseTotal > 0 ? Math.round(clamp(glucoseLogged / glucoseTotal, 0, 1) * 15) : 0

  const missionsDone = days.reduce((s, d) => s + d.missionsCompleted, 0)
  const missionsTotal = days.reduce((s, d) => s + d.missionsTotal, 0)
  const missionScore =
    missionsTotal > 0 ? Math.round(clamp(missionsDone / missionsTotal, 0, 1) * 20) : 0

  const total = clamp(careScore + activityScore + mealScore + trackingScore + missionScore, 0, 100)

  return {
    total,
    carePlan: {
      score: careScore,
      max: 25,
      detail: `${careDone}/${careTotal} activities this week`,
    },
    activity: {
      score: activityScore,
      max: 20,
      detail: `${totalSteps.toLocaleString('en-IN')}/${stepGoals.toLocaleString('en-IN')} weekly steps`,
    },
    mealLogging: {
      score: mealScore,
      max: 20,
      detail: `${mealsDone}/${mealsTarget} meals logged (7d)`,
    },
    scheduledTracking: {
      score: trackingScore,
      max: 15,
      detail: `${glucoseLogged}/${glucoseTotal} scheduled readings (Month ${patient.currentMonth})`,
    },
    missionCompletion: {
      score: missionScore,
      max: 20,
      detail: `${missionsDone}/${missionsTotal} daily missions (7d)`,
    },
  }
}

export function getPatientCurrentMonthRecord(patient: PatientRecord): MonthlyMetricRecord {
  const idx = clamp(patient.currentMonth - 1, 0, 11)
  return patient.monthlyHistory[idx]
}

export function getPatientEngagementScore(patient: PatientRecord): number {
  if (patient.id === 'P001') {
    return computePatientEngagementBreakdown(patient).total
  }
  return getPatientCurrentMonthRecord(patient).engagementScore
}

/**
 * Transparent engagement follow-up indicators (NOT clinical risk scores).
 */
export function getFollowUpIndicators(patient: PatientRecord): FollowUpIndicator[] {
  const indicators: FollowUpIndicator[] = []
  const curr = getPatientCurrentMonthRecord(patient)
  const prev = patient.currentMonth > 1 ? patient.monthlyHistory[patient.currentMonth - 2] : undefined

  if (patient.daysSinceMeaningfulActivity >= 7) {
    indicators.push({
      id: 'ind-inactive-7d',
      label: 'No meaningful activity for 7+ days',
      reason: `Last meaningful care-plan activity was ${patient.daysSinceMeaningfulActivity} days ago.`,
      severity: 'priority',
    })
  }

  const first3 = patient.recentDays.slice(0, 3).reduce((s, d) => s + d.steps, 0) / 3
  const last3 = patient.recentDays.slice(4, 7).reduce((s, d) => s + d.steps, 0) / 3
  const weeklyStepDrop = first3 > 0 && (first3 - last3) / first3 >= 0.3
  const monthlyScoreDrop = prev && !prev.isUpcoming && prev.engagementScore - curr.engagementScore >= 18

  if (weeklyStepDrop || monthlyScoreDrop) {
    indicators.push({
      id: 'ind-weekly-decline',
      label: 'Sharp weekly engagement decline',
      reason: monthlyScoreDrop
        ? `Engagement score dropped from ${prev!.engagementScore} to ${curr.engagementScore} (-${prev!.engagementScore - curr.engagementScore} pts).`
        : 'Recent 3-day average steps dropped by over 30% compared with earlier this week.',
      severity: 'priority',
    })
  }

  const recentMissedCare = patient.recentDays.filter((d) => d.carePlanCompleted === 0).length
  if (recentMissedCare >= 3 || patient.mealLoggingStatus === 'Missed') {
    indicators.push({
      id: 'ind-missed-plan',
      label: 'Repeated missed care-plan activities',
      reason: `${recentMissedCare} day${recentMissedCare === 1 ? '' : 's'} with zero completed care-plan tasks in the past week.`,
      severity: 'watch',
    })
  }

  if (patient.requestedHelp) {
    indicators.push({
      id: 'ind-requested-help',
      label: 'Patient requested help',
      reason: 'Patient submitted an in-app request asking for coordinator support.',
      severity: 'priority',
    })
  }

  if (patient.upcomingAppointmentDate) {
    indicators.push({
      id: 'ind-appointment',
      label: 'Upcoming appointment',
      reason: `Scheduled review on ${patient.upcomingAppointmentDate} with ${patient.doctorName}.`,
      severity: 'info',
    })
  }

  return indicators
}

export interface PopulationMetrics {
  totalEnrolled: number
  monthlyMeaningfullyEngaged: number
  meaningfulEngagementRate: number // North Star: % with >= 8 distinct meaningful days
  mauCount: number
  avgMeaningfulActiveDays: number
  decliningCount: number
  requiringFollowUp: number
  completedFollowUps: number
  eligibleFollowUps: number
  followUpCompletedWithin48h: number
  followUp48hRate: number
  mealLoggedTotal: number
  mealExpectedTotal: number
  mealLoggingAdherence: number
  glucoseLoggedTotal: number
  glucoseScheduledTotal: number
  glucoseLoggingAdherence: number
  missionsCompletedTotal: number
  missionsTotal: number
  missionCompletionRate: number
  notificationsDelivered: number
  notificationsActed: number
  nudgeConversionRate: number
  retained30dCount: number
  retention30dRate: number
  familyParticipatingCount: number
  familyParticipationRate: number
  renewedCount: number
  renewalEligibleCount: number
  programmeRenewalRate: number
}

export function computePopulationMetrics(patients: PatientRecord[]): PopulationMetrics {
  const totalEnrolled = patients.length
  let monthlyMeaningfullyEngaged = 0
  let sumActiveDays = 0
  let decliningCount = 0
  let requiringFollowUp = 0
  let completedFollowUps = 0
  let eligibleFollowUps = 0
  let followUpCompletedWithin48h = 0
  let mealLoggedTotal = 0
  let mealExpectedTotal = 0
  let glucoseLoggedTotal = 0
  let glucoseScheduledTotal = 0
  let missionsCompletedTotal = 0
  let missionsTotal = 0
  let notificationsDelivered = 0
  let notificationsActed = 0
  let retained30dCount = 0
  let familyParticipatingCount = 0
  let renewedCount = 0
  let mauCount = 0

  for (const p of patients) {
    const m = getPatientCurrentMonthRecord(p)
    sumActiveDays += m.activeDays
    if (m.activeDays >= 8) monthlyMeaningfullyEngaged += 1
    if (m.activeDays >= 1 || p.daysSinceMeaningfulActivity <= 28) mauCount += 1

    if (p.engagementSegment === 'Declining' || p.engagementSegment === 'Inactive') {
      decliningCount += 1
    }

    if (p.followUpStatus === 'Pending' || p.followUpStatus === 'In Progress') {
      requiringFollowUp += 1
    }
    if (p.followUpEligible) {
      eligibleFollowUps += 1
      if (p.followUpStatus === 'Completed') {
        completedFollowUps += 1
        if (p.followUpCompletedWithin48h) followUpCompletedWithin48h += 1
      }
    }

    mealLoggedTotal += m.mealsRecorded
    mealExpectedTotal += m.mealsExpected
    glucoseLoggedTotal += m.scheduledGlucoseLogged
    glucoseScheduledTotal += m.scheduledGlucoseTotal
    missionsCompletedTotal += m.missionsCompleted
    missionsTotal += m.missionsTotal
    notificationsDelivered += p.notificationsDelivered
    notificationsActed += p.notificationsActed
    if (p.retained30d) retained30dCount += 1
    if (p.caregiverParticipating) familyParticipatingCount += 1
    if (p.renewedProgramme) renewedCount += 1
  }

  return {
    totalEnrolled,
    monthlyMeaningfullyEngaged,
    meaningfulEngagementRate: pct(monthlyMeaningfullyEngaged, totalEnrolled),
    mauCount,
    avgMeaningfulActiveDays: totalEnrolled > 0 ? Number((sumActiveDays / totalEnrolled).toFixed(1)) : 0,
    decliningCount,
    requiringFollowUp,
    completedFollowUps,
    eligibleFollowUps,
    followUpCompletedWithin48h,
    followUp48hRate: pct(followUpCompletedWithin48h, eligibleFollowUps),
    mealLoggedTotal,
    mealExpectedTotal,
    mealLoggingAdherence: pct(mealLoggedTotal, mealExpectedTotal),
    glucoseLoggedTotal,
    glucoseScheduledTotal,
    glucoseLoggingAdherence: pct(glucoseLoggedTotal, glucoseScheduledTotal),
    missionsCompletedTotal,
    missionsTotal,
    missionCompletionRate: pct(missionsCompletedTotal, missionsTotal),
    notificationsDelivered,
    notificationsActed,
    nudgeConversionRate: pct(notificationsActed, notificationsDelivered),
    retained30dCount,
    retention30dRate: pct(retained30dCount, totalEnrolled),
    familyParticipatingCount,
    familyParticipationRate: pct(familyParticipatingCount, totalEnrolled),
    renewedCount,
    renewalEligibleCount: totalEnrolled,
    programmeRenewalRate: pct(renewedCount, totalEnrolled),
  }
}

export interface MonthlyCohortTrendPoint {
  month: number
  label: string
  enrolledCount: number
  meaningfulEngagementRate: number
  mealAdherence: number
  glucoseAdherence: number
  nudgeConversion: number
  avgActiveDays: number
  isSensorWindow: boolean
}

export function computeMonthlyTrends(patients: PatientRecord[]): MonthlyCohortTrendPoint[] {
  return Array.from({ length: 12 }, (_, idx) => {
    const month = idx + 1
    let enrolledCount = 0
    let engaged = 0
    let activeDaysSum = 0
    let mealL = 0
    let mealE = 0
    let gL = 0
    let gT = 0
    let nD = 0
    let nA = 0

    for (const p of patients) {
      const m = p.monthlyHistory[idx]
      if (!m || m.isUpcoming) continue
      enrolledCount += 1
      if (m.activeDays >= 8) engaged += 1
      activeDaysSum += m.activeDays
      mealL += m.mealsRecorded
      mealE += m.mealsExpected
      gL += m.scheduledGlucoseLogged
      gT += m.scheduledGlucoseTotal
      nD += m.notificationsDelivered
      nA += m.notificationsActed
    }

    return {
      month,
      label: `M${month}`,
      enrolledCount,
      meaningfulEngagementRate: pct(engaged, enrolledCount),
      mealAdherence: pct(mealL, mealE),
      glucoseAdherence: pct(gL, gT),
      nudgeConversion: pct(nA, nD),
      avgActiveDays: enrolledCount > 0 ? Number((activeDaysSum / enrolledCount).toFixed(1)) : 0,
      isSensorWindow: month === 7,
    }
  })
}
