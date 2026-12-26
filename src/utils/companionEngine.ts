import type { CompanionMessage, MissionItem, PatientRecord } from '../types/saathi'
import { computePatientEngagementBreakdown, getPatientCurrentMonthRecord } from './metrics'

const MEDICAL_SAFETY_KEYWORDS = [
  'dose',
  'dosage',
  'insulin',
  'metformin',
  'tablet',
  'pill',
  'medicine',
  'medication',
  'diagnose',
  'diagnosis',
  'prescribe',
  'prescription',
  'chest pain',
  'dizzy',
  'faint',
  'hypo',
  'hyper',
  'change my',
  'stop taking',
  'mg/dl',
  'hba1c',
  'is my sugar',
]

export function generateCompanionReply(
  userText: string,
  patient: PatientRecord,
  missions: MissionItem[],
): Omit<CompanionMessage, 'id' | 'sender' | 'timestamp'> {
  const q = userText.toLowerCase().trim()
  const breakdown = computePatientEngagementBreakdown(patient)
  const monthRec = getPatientCurrentMonthRecord(patient)
  const today = patient.recentDays[patient.recentDays.length - 1]
  const weeklySteps = patient.recentDays.reduce((s, d) => s + d.steps, 0)
  const avgSteps = Math.round(weeklySteps / Math.max(1, patient.recentDays.length))
  const pendingDaily = missions.filter((m) => m.scope === 'daily' && !m.completed)
  const repetitiveBreakfastCount = patient.mealLogs.filter((m) =>
    m.patternTag.toLowerCase().includes('repetitive'),
  ).length

  // Safety guardrail FIRST — never diagnose, prescribe, or interpret clinical glucose values
  if (MEDICAL_SAFETY_KEYWORDS.some((kw) => q.includes(kw))) {
    return {
      text: `I can help with daily habits, meal logging, and activity routines, but I cannot diagnose conditions, prescribe or change medications, or give clinical conclusions about glucose numbers.\n\nPlease discuss this directly with ${patient.doctorName} (your next scheduled check-in is ${patient.upcomingAppointmentDate ?? 'soon'}). If you feel unwell or notice urgent symptoms, contact your doctor or local emergency care right away.`,
      safetyNotice: true,
      actionLabel: 'View Care Team',
      actionType: 'go_care_team',
    }
  }

  if (q.includes('decline') || q.includes('dropped') || q.includes('why has my progress')) {
    return {
      text: `Looking at your recent week, Rajesh:\n• Today's illustrative engagement score is ${breakdown.total}/100 (down slightly from ${monthRec.engagementScore} in Month ${patient.currentMonth}'s steady baseline).\n• Your daily steps dipped from 7,850 on Sunday to ${today.steps.toLocaleString('en-IN')} today — averaging ${avgSteps.toLocaleString('en-IN')} steps/day.\n• I also noticed ${repetitiveBreakfastCount} repetitive breakfast entries this week.\n\nThat is completely normal during Month ${patient.currentMonth}, especially without a sensor reminding you. One small step — like logging today's breakfast or a gentle 15-minute walk — puts momentum right back on track.`,
      actionLabel: 'Open Daily Missions',
      actionType: 'go_missions',
    }
  }

  if (q.includes('focus') || q.includes('today') || q.includes('what should i')) {
    const nextList =
      pendingDaily.length > 0
        ? pendingDaily.map((m) => `• ${m.title} (+${m.points} pts)`).join('\n')
        : 'You have completed all three daily missions today — well done!'
    return {
      text: `Here is your simple focus plan for today (Month ${patient.currentMonth}, Sustain phase):\n${nextList}\n\nYou are at ${today.steps.toLocaleString('en-IN')} of ${today.stepGoal.toLocaleString('en-IN')} steps so far. Pick just one manageable item to start.`,
      actionLabel: pendingDaily.length > 0 ? 'Go to Daily Missions' : 'View My Journey',
      actionType: pendingDaily.length > 0 ? 'go_missions' : 'go_journey',
    }
  }

  if (q.includes('breakfast') || q.includes('record meal') || q.includes('log meal')) {
    return {
      text: `Happy to help record breakfast! I noticed your recent logs included "${patient.mealLogs[0]?.description ?? 'your usual breakfast'}" (${repetitiveBreakfastCount} similar mornings recently).\n\n${patient.nutritionistName} previously suggested mixing in options like moong dal chilla with mint chutney or vegetable oats upma twice a week. Use the quick button below to record a nutritionist-aligned breakfast right away and complete your mission.`,
      actionLabel: 'Quick-log aligned breakfast',
      actionType: 'log_breakfast',
    }
  }

  if (q.includes('walk') || q.includes('missed') || q.includes('steps') || q.includes('goal')) {
    return {
      text: `No worries at all — SAATHI 365 never penalises a missed day. Life gets busy, and consistency over months matters far more than perfection.\n\nToday you're at ${today.steps.toLocaleString('en-IN')} steps. Even a comfortable 10–15 minute walk after tea with ${patient.caregiverName} adds around 1,200–1,500 steps and counts positively toward your weekly challenge.`,
      actionLabel: 'Open Walking Mission',
      actionType: 'go_missions',
    }
  }

  if (q.includes('weekly') || q.includes('progress') || q.includes('summary') || q.includes('report')) {
    return {
      text: `Here is your illustrative weekly snapshot:\n• Behavioural engagement score: ${breakdown.total}/100\n• Steps (7 days): ${weeklySteps.toLocaleString('en-IN')} total (${avgSteps.toLocaleString('en-IN')}/day avg)\n• Meals logged: ${patient.recentDays.reduce((s, d) => s + d.mealsLogged, 0)}/${patient.recentDays.reduce((s, d) => s + d.mealsTarget, 0)}\n• Scheduled tracking (Month ${patient.currentMonth}): ${monthRec.scheduledGlucoseLogged}/${monthRec.scheduledGlucoseTotal} completed\n• Month ${patient.currentMonth} active days so far: ${monthRec.activeDays} days\n\nRemember: this tracks daily care habits, not medical outcomes. Please review clinical numbers with ${patient.doctorName}.`,
      actionLabel: 'Open 365-Day Journey',
      actionType: 'go_journey',
    }
  }

  if (q.includes('nudge') || q.includes('notification') || q.includes('reminder')) {
    return {
      text: `Your Smart Nudges follow transparent, predefined rules — no hidden black-box algorithms. You can inspect why each reminder appeared or turn on quiet hours anytime in Smart Nudges.`,
      actionLabel: 'Open Smart Nudges',
      actionType: 'go_nudges',
    }
  }

  return {
    text: `I'm here to make daily diabetes care feel simpler and calmer, Rajesh. Right now you are in Month ${patient.currentMonth} (${monthRec.stage} phase) with ${monthRec.activeDays} meaningful active days this month.\n\nYou can ask me:\n• "Why has my progress declined?"\n• "What should I focus on today?"\n• "Help me record breakfast."\n• "I missed my walking goal."\n• "Show me my weekly progress."`,
  }
}
