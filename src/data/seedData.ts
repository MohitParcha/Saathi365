import type {
  AchievementBadge,
  ClinicSegment,
  DailyHealthPoint,
  EncouragementMessage,
  EngagementSegment,
  FamilyChallenge,
  FollowUpStatus,
  JourneyStage,
  MealLogEntry,
  MissionItem,
  MonthlyMetricRecord,
  NotificationPreferences,
  PatientRecord,
  PrivacySettings,
  SmartNudge,
  WalkthroughStep,
} from '../types/saathi'

// Deterministic Mulberry32 PRNG so every reload/reset produces coherent identical data
function createRng(seed: number) {
  let state = seed >>> 0
  return () => {
    state += 0x6d2b79f5
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const DEMO_TODAY = '2026-12-26'

const CALENDAR_LABELS = [
  'May 2026',
  'Jun 2026',
  'Jul 2026',
  'Aug 2026',
  'Sep 2026',
  'Oct 2026',
  'Nov 2026',
  'Dec 2026',
  'Jan 2027',
  'Feb 2027',
  'Mar 2027',
  'Apr 2027',
]

export function getStageForMonth(month: number): JourneyStage {
  if (month <= 2) return 'Discover'
  if (month <= 4) return 'Build'
  if (month <= 8) return 'Sustain'
  return 'Own'
}

const FIRST_NAMES_M = [
  'Vikram', 'Arjun', 'Sanjay', 'Ramesh', 'Deepak', 'Manoj', 'Suresh', 'Ashok', 'Prakash', 'Nikhil',
  'Karan', 'Rahul', 'Vivek', 'Harish', 'Rohan', 'Ajay', 'Gaurav', 'Pankaj', 'Dinesh', 'Naveen',
  'Mahesh', 'Tarun', 'Siddharth', 'Vinod', 'Anil',
]

const FIRST_NAMES_F = [
  'Meera', 'Kavita', 'Neha', 'Anita', 'Rekha', 'Geeta', 'Shalini', 'Pooja', 'Nandini', 'Swati',
  'Ritu', 'Asha', 'Lakshmi', 'Divya', 'Seema', 'Bhavna', 'Kiran', 'Jyoti', 'Vandana', 'Preeti',
  'Madhu', 'Archana', 'Sudha', 'Radha', 'Smita',
]

const LAST_NAMES = [
  'Patel', 'Verma', 'Nair', 'Reddy', 'Joshi', 'Gupta', 'Iyer', 'Malhotra', 'Mehta', 'Desai',
  'Kulkarni', 'Chatterjee', 'Banerjee', 'Rao', 'Menon', 'Bose', 'Kapoor', 'Trivedi', 'Mishra', 'Chopra',
]

const CLINIC_SEGMENTS: ClinicSegment[] = ['Metro West', 'Metro East', 'South Hub', 'North Clinic']

const CAREGIVER_NAMES = [
  'Ritu Verma', 'Aarti Patel', 'Nitin Nair', 'Kavya Reddy', 'Sonal Joshi',
  'Dev Gupta', 'Anjali Iyer', 'Sameer Desai', 'Rhea Kapoor', 'Maya Rao',
]

function makeMonthAchievements(month: number, segment: EngagementSegment): string[] {
  const out: string[] = []
  if (month === 1) out.push('First 7-day streak')
  if (month === 2 && segment !== 'Inactive') out.push('First monthly milestone')
  if (month === 3 && (segment === 'Consistent' || segment === 'Improving')) out.push('30-day consistency')
  if (month === 5 && segment !== 'Inactive') out.push('Family challenge completion')
  if (month === 6 && segment !== 'Inactive') out.push('Six-month milestone')
  if (month === 7 && segment === 'Consistent') out.push('Second sensor check-in completed')
  return out
}

function buildRajeshMonthlyHistory(): MonthlyMetricRecord[] {
  const plan: Array<{
    month: number
    activeDays: number
    mealsRecorded: number
    mealsExpected: number
    glucoseLogged: number
    glucoseTotal: number
    activityPct: number
    avgSteps: number
    missionsDone: number
    missionsTotal: number
    score: number
    delivered: number
    acted: number
    note: string
    achievements: string[]
  }> = [
    {
      month: 1,
      activeDays: 19,
      mealsRecorded: 48,
      mealsExpected: 60,
      glucoseLogged: 14,
      glucoseTotal: 14,
      activityPct: 68,
      avgSteps: 5400,
      missionsDone: 18,
      missionsTotal: 25,
      score: 69,
      delivered: 16,
      acted: 9,
      note: 'Onboarding and initial 14-day sensor baseline completed with Dr. Mehta and Priya Sharma.',
      achievements: ['First 7-day streak'],
    },
    {
      month: 2,
      activeDays: 22,
      mealsRecorded: 55,
      mealsExpected: 60,
      glucoseLogged: 6,
      glucoseTotal: 8,
      activityPct: 74,
      avgSteps: 6150,
      missionsDone: 21,
      missionsTotal: 25,
      score: 74,
      delivered: 14,
      acted: 8,
      note: 'Shifted to self-guided routines after initial sensor removal; established morning walk habit.',
      achievements: ['First monthly milestone'],
    },
    {
      month: 3,
      activeDays: 24,
      mealsRecorded: 58,
      mealsExpected: 62,
      glucoseLogged: 7,
      glucoseTotal: 8,
      activityPct: 81,
      avgSteps: 6800,
      missionsDone: 23,
      missionsTotal: 26,
      score: 79,
      delivered: 13,
      acted: 9,
      note: 'Consistent meal logging; Ananya joined Family Circle encouragement updates.',
      achievements: ['30-day consistency'],
    },
    {
      month: 4,
      activeDays: 23,
      mealsRecorded: 54,
      mealsExpected: 60,
      glucoseLogged: 8,
      glucoseTotal: 8,
      activityPct: 78,
      avgSteps: 6500,
      missionsDone: 21,
      missionsTotal: 25,
      score: 77,
      delivered: 14,
      acted: 8,
      note: 'Nutritionist review adjusted lunch portion planning; steady hydration routine.',
      achievements: [],
    },
    {
      month: 5,
      activeDays: 25,
      mealsRecorded: 60,
      mealsExpected: 62,
      glucoseLogged: 7,
      glucoseTotal: 8,
      activityPct: 86,
      avgSteps: 7420,
      missionsDone: 24,
      missionsTotal: 26,
      score: 83,
      delivered: 12,
      acted: 9,
      note: 'Strong Sustain phase start; completed first Rajesh vs Ananya walking challenge.',
      achievements: ['Family challenge completion'],
    },
    {
      month: 6,
      activeDays: 24,
      mealsRecorded: 56,
      mealsExpected: 60,
      glucoseLogged: 7,
      glucoseTotal: 8,
      activityPct: 82,
      avgSteps: 7100,
      missionsDone: 22,
      missionsTotal: 25,
      score: 81,
      delivered: 13,
      acted: 9,
      note: 'Half-year milestone reached. Breakfast patterns remained mostly consistent.',
      achievements: ['Six-month milestone'],
    },
    {
      month: 7,
      activeDays: 26,
      mealsRecorded: 59,
      mealsExpected: 60,
      glucoseLogged: 14,
      glucoseTotal: 14,
      activityPct: 88,
      avgSteps: 7680,
      missionsDone: 25,
      missionsTotal: 26,
      score: 86,
      delivered: 15,
      acted: 12,
      note: 'Second 14-day sensor experience (Days 1–14) completed to review meal responses with Dr. Mehta.',
      achievements: ['Second sensor check-in completed'],
    },
    {
      month: 8,
      activeDays: 19,
      mealsRecorded: 42,
      mealsExpected: 52,
      glucoseLogged: 5,
      glucoseTotal: 6,
      activityPct: 75,
      avgSteps: 6420,
      missionsDone: 16,
      missionsTotal: 22,
      score: 78,
      delivered: 10,
      acted: 6,
      note: 'Current month (no sensor worn). Maintaining habits with contextual nudges and family support.',
      achievements: [],
    },
    {
      month: 9,
      activeDays: 0,
      mealsRecorded: 0,
      mealsExpected: 0,
      glucoseLogged: 0,
      glucoseTotal: 8,
      activityPct: 0,
      avgSteps: 0,
      missionsDone: 0,
      missionsTotal: 25,
      score: 0,
      delivered: 0,
      acted: 0,
      note: 'Upcoming Own phase: build independent meal variety and prepare quarterly review.',
      achievements: [],
    },
    {
      month: 10,
      activeDays: 0,
      mealsRecorded: 0,
      mealsExpected: 0,
      glucoseLogged: 0,
      glucoseTotal: 8,
      activityPct: 0,
      avgSteps: 0,
      missionsDone: 0,
      missionsTotal: 25,
      score: 0,
      delivered: 0,
      acted: 0,
      note: 'Upcoming Own phase: sustain weekly family walking challenge.',
      achievements: [],
    },
    {
      month: 11,
      activeDays: 0,
      mealsRecorded: 0,
      mealsExpected: 0,
      glucoseLogged: 0,
      glucoseTotal: 8,
      activityPct: 0,
      avgSteps: 0,
      missionsDone: 0,
      missionsTotal: 25,
      score: 0,
      delivered: 0,
      acted: 0,
      note: 'Upcoming Own phase: pre-graduation lifestyle check-in with Priya Sharma.',
      achievements: [],
    },
    {
      month: 12,
      activeDays: 0,
      mealsRecorded: 0,
      mealsExpected: 0,
      glucoseLogged: 0,
      glucoseTotal: 14,
      activityPct: 0,
      avgSteps: 0,
      missionsDone: 0,
      missionsTotal: 25,
      score: 0,
      delivered: 0,
      acted: 0,
      note: 'Upcoming annual review and Year-2 renewal planning with Dr. Mehta.',
      achievements: [],
    },
  ]

  return plan.map((p) => ({
    month: p.month,
    calendarLabel: CALENDAR_LABELS[p.month - 1],
    stage: getStageForMonth(p.month),
    isSensorWindow: p.month === 7,
    isUpcoming: p.month > 8,
    activeDays: p.activeDays,
    mealsRecorded: p.mealsRecorded,
    mealsExpected: p.mealsExpected,
    scheduledGlucoseLogged: p.glucoseLogged,
    scheduledGlucoseTotal: p.glucoseTotal,
    activityProgressPct: p.activityPct,
    avgDailySteps: p.avgSteps,
    missionsCompleted: p.missionsDone,
    missionsTotal: p.missionsTotal,
    engagementScore: p.score,
    notificationsDelivered: p.delivered,
    notificationsActed: p.acted,
    achievements: p.achievements,
    note: p.note,
  }))
}

function buildRajeshRecentDays(): DailyHealthPoint[] {
  return [
    {
      date: '2026-12-20',
      dayLabel: 'Sun',
      steps: 7850,
      stepGoal: 7500,
      sleepHours: 7.4,
      mealsLogged: 3,
      mealsTarget: 3,
      scheduledGlucoseLogged: 1,
      scheduledGlucoseTotal: 1,
      glucoseValueMgDl: 118,
      carePlanCompleted: 4,
      carePlanTotal: 4,
      missionsCompleted: 3,
      missionsTotal: 3,
      meaningfulActive: true,
    },
    {
      date: '2026-12-21',
      dayLabel: 'Mon',
      steps: 7240,
      stepGoal: 7500,
      sleepHours: 7.1,
      mealsLogged: 3,
      mealsTarget: 3,
      scheduledGlucoseLogged: 0,
      scheduledGlucoseTotal: 0,
      carePlanCompleted: 3,
      carePlanTotal: 4,
      missionsCompleted: 3,
      missionsTotal: 3,
      meaningfulActive: true,
    },
    {
      date: '2026-12-22',
      dayLabel: 'Tue',
      steps: 6890,
      stepGoal: 7500,
      sleepHours: 6.8,
      mealsLogged: 2,
      mealsTarget: 3,
      scheduledGlucoseLogged: 1,
      scheduledGlucoseTotal: 1,
      glucoseValueMgDl: 126,
      carePlanCompleted: 3,
      carePlanTotal: 4,
      missionsCompleted: 2,
      missionsTotal: 3,
      meaningfulActive: true,
    },
    {
      date: '2026-12-23',
      dayLabel: 'Wed',
      steps: 5920,
      stepGoal: 7500,
      sleepHours: 6.6,
      mealsLogged: 2,
      mealsTarget: 3,
      scheduledGlucoseLogged: 0,
      scheduledGlucoseTotal: 0,
      carePlanCompleted: 3,
      carePlanTotal: 4,
      missionsCompleted: 2,
      missionsTotal: 3,
      meaningfulActive: true,
    },
    {
      date: '2026-12-24',
      dayLabel: 'Thu',
      steps: 6410,
      stepGoal: 7500,
      sleepHours: 7.0,
      mealsLogged: 3,
      mealsTarget: 3,
      scheduledGlucoseLogged: 1,
      scheduledGlucoseTotal: 1,
      glucoseValueMgDl: 121,
      carePlanCompleted: 4,
      carePlanTotal: 4,
      missionsCompleted: 2,
      missionsTotal: 3,
      meaningfulActive: true,
    },
    {
      date: '2026-12-25',
      dayLabel: 'Fri',
      steps: 5480,
      stepGoal: 7500,
      sleepHours: 7.2,
      mealsLogged: 2,
      mealsTarget: 3,
      scheduledGlucoseLogged: 0,
      scheduledGlucoseTotal: 0,
      carePlanCompleted: 3,
      carePlanTotal: 4,
      missionsCompleted: 2,
      missionsTotal: 3,
      meaningfulActive: true,
    },
    {
      date: '2026-12-26',
      dayLabel: 'Sat',
      steps: 5140,
      stepGoal: 7500,
      sleepHours: 7.3,
      mealsLogged: 1,
      mealsTarget: 3,
      scheduledGlucoseLogged: 1,
      scheduledGlucoseTotal: 1,
      glucoseValueMgDl: 116,
      carePlanCompleted: 2,
      carePlanTotal: 4,
      missionsCompleted: 0,
      missionsTotal: 3,
      meaningfulActive: true,
    },
  ]
}

function buildRajeshMeals(): MealLogEntry[] {
  return [
    {
      id: 'm-1',
      date: '2026-12-25',
      mealType: 'Breakfast',
      description: '2 plain parathas with curd and sweet chai',
      patternTag: 'Repetitive breakfast',
      nutritionistAligned: false,
      timestamp: '08:30 AM',
    },
    {
      id: 'm-2',
      date: '2026-12-25',
      mealType: 'Lunch',
      description: 'Dal, 2 phulkas, bhindi sabzi and cucumber salad',
      patternTag: 'Balanced plate',
      nutritionistAligned: true,
      timestamp: '01:15 PM',
    },
    {
      id: 'm-3',
      date: '2026-12-24',
      mealType: 'Breakfast',
      description: '2 plain parathas with pickle and sweet chai',
      patternTag: 'Repetitive breakfast',
      nutritionistAligned: false,
      timestamp: '08:20 AM',
    },
    {
      id: 'm-4',
      date: '2026-12-24',
      mealType: 'Dinner',
      description: 'Vegetable khichdi with roasted papad and curd',
      patternTag: 'Light dinner',
      nutritionistAligned: true,
      timestamp: '08:05 PM',
    },
    {
      id: 'm-5',
      date: '2026-12-23',
      mealType: 'Breakfast',
      description: '2 plain parathas with tea',
      patternTag: 'Repetitive breakfast',
      nutritionistAligned: false,
      timestamp: '08:35 AM',
    },
    {
      id: 'm-6',
      date: '2026-12-22',
      mealType: 'Breakfast',
      description: 'Moong dal chilla with mint chutney',
      patternTag: 'High-protein option',
      nutritionistAligned: true,
      timestamp: '08:10 AM',
    },
    {
      id: 'm-7',
      date: '2026-12-21',
      mealType: 'Lunch',
      description: 'Rajma, small bowl brown rice, kachumber salad',
      patternTag: 'Balanced plate',
      nutritionistAligned: true,
      timestamp: '01:30 PM',
    },
  ]
}

function generateRecentDaysForPatient(
  rng: () => number,
  segment: EngagementSegment,
  daysSinceActive: number,
): DailyHealthPoint[] {
  const labels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const dates = [
    '2026-12-20',
    '2026-12-21',
    '2026-12-22',
    '2026-12-23',
    '2026-12-24',
    '2026-12-25',
    '2026-12-26',
  ]

  return dates.map((date, idx) => {
    const daysAgo = 6 - idx
    const isActive =
      daysAgo >= daysSinceActive &&
      (segment === 'Consistent'
        ? true
        : segment === 'Improving'
          ? rng() < 0.85
          : segment === 'Declining'
            ? idx < 4 || rng() < 0.28
            : false)

    const baseSteps =
      segment === 'Consistent'
        ? 6800 + Math.round(rng() * 2400)
        : segment === 'Improving'
          ? 5200 + idx * 350 + Math.round(rng() * 900)
          : segment === 'Declining'
            ? Math.max(1600, 6200 - idx * 720 + Math.round(rng() * 600))
            : 1200 + Math.round(rng() * 1400)

    const mealsLogged = !isActive
      ? 0
      : segment === 'Consistent'
        ? rng() < 0.72 ? 3 : 2
        : segment === 'Improving'
          ? rng() < 0.5 ? 3 : 2
          : rng() < 0.5 ? 1 : 0

    const schedTotal = idx % 2 === 0 ? 1 : 0
    const schedLogged = schedTotal === 1 && isActive && (segment === 'Consistent' || rng() < 0.6) ? 1 : 0

    const careTotal = 4
    const careDone = !isActive
      ? 0
      : segment === 'Consistent'
        ? rng() < 0.65 ? 4 : 3
        : segment === 'Improving'
          ? Math.min(4, 2 + Math.floor(idx / 3))
          : 1

    const mDone = !isActive
      ? 0
      : segment === 'Consistent'
        ? rng() < 0.6 ? 3 : 2
        : segment === 'Improving'
          ? rng() < 0.55 ? 2 : 1
          : rng() < 0.4 ? 1 : 0

    return {
      date,
      dayLabel: labels[idx],
      steps: baseSteps,
      stepGoal: 7500,
      sleepHours: Number((6.1 + rng() * 1.6).toFixed(1)),
      mealsLogged,
      mealsTarget: 3,
      scheduledGlucoseLogged: schedLogged,
      scheduledGlucoseTotal: schedTotal,
      glucoseValueMgDl: schedLogged ? 108 + Math.round(rng() * 48) : undefined,
      carePlanCompleted: careDone,
      carePlanTotal: careTotal,
      missionsCompleted: mDone,
      missionsTotal: 3,
      meaningfulActive: isActive,
    }
  })
}

function generateMonthlyHistoryForPatient(
  rng: () => number,
  currentMonth: number,
  segment: EngagementSegment,
): MonthlyMetricRecord[] {
  return Array.from({ length: 12 }, (_, idx) => {
    const month = idx + 1
    const isUpcoming = month > currentMonth
    const isSensorWindow = month === 7 || month === 1
    if (isUpcoming) {
      return {
        month,
        calendarLabel: CALENDAR_LABELS[idx],
        stage: getStageForMonth(month),
        isSensorWindow: month === 7,
        isUpcoming: true,
        activeDays: 0,
        mealsRecorded: 0,
        mealsExpected: 0,
        scheduledGlucoseLogged: 0,
        scheduledGlucoseTotal: month === 7 ? 14 : 8,
        activityProgressPct: 0,
        avgDailySteps: 0,
        missionsCompleted: 0,
        missionsTotal: 25,
        engagementScore: 0,
        notificationsDelivered: 0,
        notificationsActed: 0,
        achievements: [],
        note: `Planned ${getStageForMonth(month)} phase.`,
      }
    }

    const drift = month / Math.max(1, currentMonth)
    let activeDays = 14
    let score = 65
    let mealRate = 0.65
    let glucoseRate = 0.72
    let activityPct = 65
    let avgSteps = 5400

    if (segment === 'Consistent') {
      activeDays = 19 + Math.floor(rng() * 7)
      score = 72 + Math.floor(rng() * 16)
      mealRate = 0.76 + rng() * 0.18
      glucoseRate = 0.8 + rng() * 0.18
      activityPct = 72 + Math.floor(rng() * 20)
      avgSteps = 6400 + Math.floor(rng() * 2100)
    } else if (segment === 'Improving') {
      activeDays = Math.min(25, Math.round(7 + drift * 14 + rng() * 3))
      score = Math.min(84, Math.round(44 + drift * 30 + rng() * 6))
      mealRate = Math.min(0.9, 0.36 + drift * 0.42)
      glucoseRate = Math.min(0.95, 0.48 + drift * 0.38)
      activityPct = Math.min(88, Math.round(38 + drift * 40))
      avgSteps = Math.round(3800 + drift * 3200)
    } else if (segment === 'Declining') {
      activeDays = Math.max(3, Math.round(18 - drift * 12 + rng() * 3))
      score = Math.max(31, Math.round(74 - drift * 34 + rng() * 6))
      mealRate = Math.max(0.2, 0.78 - drift * 0.48)
      glucoseRate = Math.max(0.32, 0.8 - drift * 0.36)
      activityPct = Math.max(24, Math.round(72 - drift * 38))
      avgSteps = Math.max(2100, Math.round(6200 - drift * 3200))
    } else {
      activeDays = Math.max(0, Math.round(10 - drift * 9 + rng() * 2))
      score = Math.max(14, Math.round(48 - drift * 30 + rng() * 5))
      mealRate = Math.max(0.05, 0.38 - drift * 0.3)
      glucoseRate = Math.max(0.12, 0.42 - drift * 0.28)
      activityPct = Math.max(10, Math.round(38 - drift * 24))
      avgSteps = Math.max(1200, Math.round(3200 - drift * 1600))
    }

    // Month 7 sensor slightly boosts engagement
    if (month === 7) {
      activeDays = Math.min(28, activeDays + 3)
      score = Math.min(95, score + 6)
      glucoseRate = Math.min(1, glucoseRate + 0.1)
    }

    const mealsExpected = month === currentMonth ? 52 : 60
    const glucoseTotal = isSensorWindow ? 14 : 8
    const delivered = 10 + Math.floor(rng() * 7)
    const conversionBias =
      segment === 'Consistent' ? 0.62 : segment === 'Improving' ? 0.5 : segment === 'Declining' ? 0.26 : 0.12
    const acted = Math.min(delivered, Math.round(delivered * (conversionBias + (rng() - 0.5) * 0.15)))

    return {
      month,
      calendarLabel: CALENDAR_LABELS[idx],
      stage: getStageForMonth(month),
      isSensorWindow: month === 7,
      isUpcoming: false,
      activeDays: Math.min(30, activeDays),
      mealsRecorded: Math.round(mealsExpected * mealRate),
      mealsExpected,
      scheduledGlucoseLogged: Math.round(glucoseTotal * glucoseRate),
      scheduledGlucoseTotal: glucoseTotal,
      activityProgressPct: activityPct,
      avgDailySteps: avgSteps,
      missionsCompleted: Math.round(25 * Math.min(0.95, Math.max(0.08, score / 100))),
      missionsTotal: 25,
      engagementScore: score,
      notificationsDelivered: delivered,
      notificationsActed: Math.max(0, acted),
      achievements: makeMonthAchievements(month, segment),
      note:
        month === 7
          ? 'Second 14-day sensor check-in completed.'
          : `${getStageForMonth(month)} phase progress snapshot.`,
    }
  })
}

export function generateSeedPatients(): PatientRecord[] {
  const rng = createRng(3652026)

  // Hand-crafted showcase patients P001 - P004
  const rajesh: PatientRecord = {
    id: 'P001',
    name: 'Rajesh Kumar',
    age: 52,
    gender: 'M',
    programme: '12-month diabetes care programme',
    currentMonth: 8,
    clinicSegment: 'Metro West',
    engagementSegment: 'Consistent',
    sensorStatus: 'Not currently wearing a sensor',
    hasActiveSensor: false,
    caregiverName: 'Ananya Kumar',
    caregiverParticipating: true,
    doctorName: 'Dr. Mehta',
    nutritionistName: 'Priya Sharma',
    lastActivityDate: '2026-12-26',
    lastActivitySummary: 'Logged scheduled morning reading and walked 5,140 steps',
    daysSinceMeaningfulActivity: 0,
    requestedHelp: false,
    upcomingAppointmentDate: '2026-12-30',
    mealLoggingStatus: 'On Track',
    followUpStatus: 'None',
    followUpEligible: false,
    followUpCompletedWithin48h: false,
    renewedProgramme: true,
    retained30d: true,
    recentDays: buildRajeshRecentDays(),
    monthlyHistory: buildRajeshMonthlyHistory(),
    mealLogs: buildRajeshMeals(),
    interactions: [
      {
        id: 'int-r1',
        date: '2026-12-12',
        author: 'Priya Sharma',
        role: 'Nutritionist',
        channel: 'Video Review',
        note: 'Reviewed post-Month 7 breakfast patterns; suggested swapping sweet chai twice a week.',
        statusAfter: 'Completed',
      },
      {
        id: 'int-r2',
        date: '2026-11-28',
        author: 'Dr. Mehta',
        role: 'Doctor',
        channel: 'Clinic Visit',
        note: 'Completed Month 7 second 14-day sensor review. Care plan set for Sustain phase.',
        statusAfter: 'Completed',
      },
    ],
    notificationsDelivered: 10,
    notificationsActed: 6,
    caregiverInteractionsCount: 9,
    currentStreakDays: 14,
  }

  const amit: PatientRecord = {
    id: 'P002',
    name: 'Amit Sharma',
    age: 58,
    gender: 'M',
    programme: '12-month diabetes care programme',
    currentMonth: 6,
    clinicSegment: 'Metro West',
    engagementSegment: 'Declining',
    sensorStatus: 'Not currently wearing a sensor',
    hasActiveSensor: false,
    caregiverName: 'Neha Sharma',
    caregiverParticipating: true,
    doctorName: 'Dr. Mehta',
    nutritionistName: 'Priya Sharma',
    lastActivityDate: '2026-12-23',
    lastActivitySummary: 'Brief step sync; no meal logged for 4 consecutive days',
    daysSinceMeaningfulActivity: 3,
    requestedHelp: false,
    upcomingAppointmentDate: '2026-12-29',
    mealLoggingStatus: 'Needs Attention',
    followUpStatus: 'Pending',
    followUpEligible: true,
    followUpCompletedWithin48h: false,
    renewedProgramme: false,
    retained30d: true,
    recentDays: [
      { date: '2026-12-20', dayLabel: 'Sun', steps: 5800, stepGoal: 7500, sleepHours: 6.4, mealsLogged: 2, mealsTarget: 3, scheduledGlucoseLogged: 1, scheduledGlucoseTotal: 1, glucoseValueMgDl: 146, carePlanCompleted: 2, carePlanTotal: 4, missionsCompleted: 1, missionsTotal: 3, meaningfulActive: true },
      { date: '2026-12-21', dayLabel: 'Mon', steps: 4900, stepGoal: 7500, sleepHours: 6.1, mealsLogged: 1, mealsTarget: 3, scheduledGlucoseLogged: 0, scheduledGlucoseTotal: 0, carePlanCompleted: 1, carePlanTotal: 4, missionsCompleted: 1, missionsTotal: 3, meaningfulActive: true },
      { date: '2026-12-22', dayLabel: 'Tue', steps: 3400, stepGoal: 7500, sleepHours: 5.9, mealsLogged: 0, mealsTarget: 3, scheduledGlucoseLogged: 0, scheduledGlucoseTotal: 1, carePlanCompleted: 1, carePlanTotal: 4, missionsCompleted: 0, missionsTotal: 3, meaningfulActive: true },
      { date: '2026-12-23', dayLabel: 'Wed', steps: 2650, stepGoal: 7500, sleepHours: 5.8, mealsLogged: 0, mealsTarget: 3, scheduledGlucoseLogged: 0, scheduledGlucoseTotal: 0, carePlanCompleted: 0, carePlanTotal: 4, missionsCompleted: 0, missionsTotal: 3, meaningfulActive: false },
      { date: '2026-12-24', dayLabel: 'Thu', steps: 2100, stepGoal: 7500, sleepHours: 6.0, mealsLogged: 0, mealsTarget: 3, scheduledGlucoseLogged: 0, scheduledGlucoseTotal: 1, carePlanCompleted: 0, carePlanTotal: 4, missionsCompleted: 0, missionsTotal: 3, meaningfulActive: false },
      { date: '2026-12-25', dayLabel: 'Fri', steps: 1900, stepGoal: 7500, sleepHours: 6.2, mealsLogged: 0, mealsTarget: 3, scheduledGlucoseLogged: 0, scheduledGlucoseTotal: 0, carePlanCompleted: 0, carePlanTotal: 4, missionsCompleted: 0, missionsTotal: 3, meaningfulActive: false },
      { date: '2026-12-26', dayLabel: 'Sat', steps: 1750, stepGoal: 7500, sleepHours: 6.1, mealsLogged: 0, mealsTarget: 3, scheduledGlucoseLogged: 0, scheduledGlucoseTotal: 1, carePlanCompleted: 0, carePlanTotal: 4, missionsCompleted: 0, missionsTotal: 3, meaningfulActive: false },
    ],
    monthlyHistory: generateMonthlyHistoryForPatient(rng, 6, 'Declining'),
    mealLogs: [
      { id: 'ma-1', date: '2026-12-21', mealType: 'Lunch', description: 'Restaurant thali', patternTag: 'Travel meal', nutritionistAligned: false, timestamp: '02:10 PM' },
    ],
    interactions: [
      {
        id: 'int-a1',
        date: '2026-12-18',
        author: 'Care Coordinator',
        role: 'Care Coordinator',
        channel: 'In-app',
        note: 'Sent supportive check-in regarding travel schedule and missed meal logs.',
        statusAfter: 'Pending',
      },
    ],
    notificationsDelivered: 12,
    notificationsActed: 3,
    caregiverInteractionsCount: 2,
    currentStreakDays: 0,
  }
  // Ensure Month 6 snapshot reflects Amit's clear declining trend
  amit.monthlyHistory[5] = {
    ...amit.monthlyHistory[5],
    activeDays: 7,
    mealsRecorded: 16,
    mealsExpected: 52,
    scheduledGlucoseLogged: 3,
    scheduledGlucoseTotal: 8,
    activityProgressPct: 38,
    avgDailySteps: 3214,
    missionsCompleted: 7,
    missionsTotal: 25,
    engagementScore: 41,
    notificationsDelivered: 12,
    notificationsActed: 3,
  }
  amit.monthlyHistory[4] = {
    ...amit.monthlyHistory[4],
    activeDays: 16,
    engagementScore: 67,
  }

  const sunita: PatientRecord = {
    id: 'P003',
    name: 'Sunita Das',
    age: 61,
    gender: 'F',
    programme: '12-month diabetes care programme',
    currentMonth: 4,
    clinicSegment: 'South Hub',
    engagementSegment: 'Inactive',
    sensorStatus: 'Not currently wearing a sensor',
    hasActiveSensor: false,
    caregiverName: 'Rohan Das',
    caregiverParticipating: false,
    doctorName: 'Dr. Mehta',
    nutritionistName: 'Priya Sharma',
    lastActivityDate: '2026-12-17',
    lastActivitySummary: 'No meaningful care-plan activity for 9 days',
    daysSinceMeaningfulActivity: 9,
    requestedHelp: true,
    upcomingAppointmentDate: '2026-12-28',
    mealLoggingStatus: 'Missed',
    followUpStatus: 'Pending',
    followUpEligible: true,
    followUpCompletedWithin48h: false,
    renewedProgramme: false,
    retained30d: false,
    recentDays: generateRecentDaysForPatient(rng, 'Inactive', 9),
    monthlyHistory: generateMonthlyHistoryForPatient(rng, 4, 'Inactive'),
    mealLogs: [],
    interactions: [
      {
        id: 'int-s1',
        date: '2026-12-22',
        author: 'Sunita Das',
        role: 'Patient',
        channel: 'In-app',
        note: 'Requested a callback — finding evening reminders hard to follow.',
        statusAfter: 'Pending',
      },
    ],
    notificationsDelivered: 11,
    notificationsActed: 1,
    caregiverInteractionsCount: 0,
    currentStreakDays: 0,
  }
  sunita.monthlyHistory[3] = {
    ...sunita.monthlyHistory[3],
    activeDays: 3,
    mealsRecorded: 6,
    mealsExpected: 52,
    scheduledGlucoseLogged: 1,
    scheduledGlucoseTotal: 8,
    activityProgressPct: 18,
    avgDailySteps: 1620,
    missionsCompleted: 2,
    missionsTotal: 25,
    engagementScore: 22,
    notificationsDelivered: 11,
    notificationsActed: 1,
  }

  const priya: PatientRecord = {
    id: 'P004',
    name: 'Priya Singh',
    age: 46,
    gender: 'F',
    programme: '12-month diabetes care programme',
    currentMonth: 9,
    clinicSegment: 'North Clinic',
    engagementSegment: 'Improving',
    sensorStatus: 'Not currently wearing a sensor',
    hasActiveSensor: false,
    caregiverName: 'Arjun Singh',
    caregiverParticipating: true,
    doctorName: 'Dr. Mehta',
    nutritionistName: 'Priya Sharma',
    lastActivityDate: '2026-12-26',
    lastActivitySummary: 'Completed evening walk and logged 3 balanced meals',
    daysSinceMeaningfulActivity: 0,
    requestedHelp: false,
    upcomingAppointmentDate: '2027-01-06',
    mealLoggingStatus: 'On Track',
    followUpStatus: 'Completed',
    followUpEligible: true,
    followUpCompletedWithin48h: true,
    renewedProgramme: true,
    retained30d: true,
    recentDays: generateRecentDaysForPatient(rng, 'Improving', 0),
    monthlyHistory: generateMonthlyHistoryForPatient(rng, 9, 'Improving'),
    mealLogs: [
      { id: 'mp-1', date: '2026-12-26', mealType: 'Breakfast', description: 'Oats upma with flaxseeds', patternTag: 'High-fibre', nutritionistAligned: true, timestamp: '08:05 AM' },
    ],
    interactions: [
      {
        id: 'int-p1',
        date: '2026-12-19',
        author: 'Priya Sharma',
        role: 'Nutritionist',
        channel: 'Phone',
        note: 'Great improvement over last 4 weeks; encouraged continuing evening walk streak.',
        statusAfter: 'Completed',
      },
    ],
    notificationsDelivered: 12,
    notificationsActed: 8,
    caregiverInteractionsCount: 6,
    currentStreakDays: 9,
  }
  priya.monthlyHistory[8] = {
    ...priya.monthlyHistory[8],
    activeDays: 20,
    mealsRecorded: 44,
    mealsExpected: 52,
    scheduledGlucoseLogged: 7,
    scheduledGlucoseTotal: 8,
    activityProgressPct: 82,
    avgDailySteps: 7180,
    missionsCompleted: 20,
    missionsTotal: 25,
    engagementScore: 81,
    notificationsDelivered: 12,
    notificationsActed: 8,
  }

  const patients: PatientRecord[] = [rajesh, amit, sunita, priya]

  for (let i = 5; i <= 100; i++) {
    const id = `P${String(i).padStart(3, '0')}`
    const isFemale = rng() > 0.48
    const first = isFemale
      ? FIRST_NAMES_F[Math.floor(rng() * FIRST_NAMES_F.length)]
      : FIRST_NAMES_M[Math.floor(rng() * FIRST_NAMES_M.length)]
    const last = LAST_NAMES[Math.floor(rng() * LAST_NAMES.length)]
    const name = `${first} ${last}`

    // Realistic distribution across 100 patients:
    // ~42% Consistent, ~24% Improving, ~21% Declining, ~13% Inactive
    const segRoll = rng()
    const segment: EngagementSegment =
      segRoll < 0.42
        ? 'Consistent'
        : segRoll < 0.66
          ? 'Improving'
          : segRoll < 0.87
            ? 'Declining'
            : 'Inactive'

    const currentMonth = 1 + Math.floor(rng() * 12)
    const clinicSegment = CLINIC_SEGMENTS[Math.floor(rng() * CLINIC_SEGMENTS.length)]
    const age = 38 + Math.floor(rng() * 31)

    const daysSince =
      segment === 'Consistent'
        ? Math.floor(rng() * 2)
        : segment === 'Improving'
          ? Math.floor(rng() * 3)
          : segment === 'Declining'
            ? 2 + Math.floor(rng() * 5)
            : 7 + Math.floor(rng() * 12)

    const lastDay = Math.max(1, 26 - daysSince)
    const lastActivityDate = `2026-12-${String(lastDay).padStart(2, '0')}`

    const monthlyHistory = generateMonthlyHistoryForPatient(rng, currentMonth, segment)
    const latestMonth = monthlyHistory[currentMonth - 1]
    const mealRatio = latestMonth.mealsExpected > 0 ? latestMonth.mealsRecorded / latestMonth.mealsExpected : 0
    const mealLoggingStatus =
      mealRatio >= 0.65 ? 'On Track' : mealRatio >= 0.35 ? 'Needs Attention' : 'Missed'

    const requestedHelp = segment === 'Inactive' ? rng() < 0.35 : segment === 'Declining' ? rng() < 0.16 : false
    const needsFollowUp =
      segment === 'Inactive' || segment === 'Declining' || requestedHelp || rng() < 0.08

    let followUpStatus: FollowUpStatus = 'None'
    let completed48h = false
    if (needsFollowUp) {
      const fRoll = rng()
      if (fRoll < 0.42) followUpStatus = 'Pending'
      else if (fRoll < 0.62) followUpStatus = 'In Progress'
      else {
        followUpStatus = 'Completed'
        completed48h = rng() < 0.78
      }
    }

    const caregiverParticipating =
      segment === 'Consistent'
        ? rng() < 0.72
        : segment === 'Improving'
          ? rng() < 0.58
          : segment === 'Declining'
            ? rng() < 0.32
            : rng() < 0.18

    const renewedProgramme =
      currentMonth >= 9 ? rng() < (segment === 'Consistent' ? 0.88 : segment === 'Improving' ? 0.74 : 0.32) : rng() < (segment === 'Consistent' ? 0.8 : 0.45)

    const retained30d =
      segment === 'Consistent' ? true : segment === 'Improving' ? rng() < 0.9 : segment === 'Declining' ? rng() < 0.68 : rng() < 0.25

    const recentDays = generateRecentDaysForPatient(rng, segment, daysSince)
    const hasSensor = currentMonth === 7 && rng() < 0.5

    patients.push({
      id,
      name,
      age,
      gender: isFemale ? 'F' : 'M',
      programme: '12-month diabetes care programme',
      currentMonth,
      clinicSegment,
      engagementSegment: segment,
      sensorStatus: hasSensor ? 'Second 14-day sensor check-in active' : 'Not currently wearing a sensor',
      hasActiveSensor: hasSensor,
      caregiverName: CAREGIVER_NAMES[Math.floor(rng() * CAREGIVER_NAMES.length)],
      caregiverParticipating,
      doctorName: 'Dr. Mehta',
      nutritionistName: 'Priya Sharma',
      lastActivityDate,
      lastActivitySummary:
        daysSince === 0
          ? 'Completed daily check-in and step sync'
          : `Last meaningful activity ${daysSince} day${daysSince === 1 ? '' : 's'} ago`,
      daysSinceMeaningfulActivity: daysSince,
      requestedHelp,
      upcomingAppointmentDate: rng() < 0.22 ? `2026-12-${27 + Math.floor(rng() * 4)}` : undefined,
      mealLoggingStatus,
      followUpStatus,
      followUpEligible: needsFollowUp,
      followUpCompletedWithin48h: completed48h,
      renewedProgramme,
      retained30d,
      recentDays,
      monthlyHistory,
      mealLogs: [],
      interactions: needsFollowUp
        ? [
            {
              id: `int-${id}-1`,
              date: '2026-12-21',
              author: 'Care Coordinator',
              role: 'Care Coordinator',
              channel: followUpStatus === 'Completed' ? 'Phone' : 'In-app',
              note:
                followUpStatus === 'Completed'
                  ? 'Completed follow-up check-in and refreshed weekly mission target.'
                  : 'Queued for supportive outreach regarding recent activity dip.',
              statusAfter: followUpStatus,
            },
          ]
        : [],
      notificationsDelivered: latestMonth.notificationsDelivered,
      notificationsActed: latestMonth.notificationsActed,
      caregiverInteractionsCount: caregiverParticipating ? 2 + Math.floor(rng() * 8) : 0,
      currentStreakDays:
        segment === 'Consistent'
          ? 5 + Math.floor(rng() * 18)
          : segment === 'Improving'
            ? 2 + Math.floor(rng() * 8)
            : 0,
    })
  }

  return patients
}

export const INITIAL_DAILY_MISSIONS: MissionItem[] = [
  {
    id: 'dm-breakfast',
    title: 'Record breakfast',
    description: 'Log what you had for breakfast today to keep your nutrition pattern clear.',
    scope: 'daily',
    category: 'nutrition',
    points: 25,
    completed: false,
    progressCurrent: 0,
    progressTarget: 1,
    unit: 'meal',
    joined: true,
    rewardNote: 'Builds mindful breakfast awareness',
  },
  {
    id: 'dm-activity',
    title: "Complete today's activity goal",
    description: 'Reach 7,500 comfortable steps or take a relaxed 20-minute evening walk.',
    scope: 'daily',
    category: 'activity',
    points: 35,
    completed: false,
    progressCurrent: 5140,
    progressTarget: 7500,
    unit: 'steps',
    joined: true,
    rewardNote: 'Supports steady daily movement',
  },
  {
    id: 'dm-progress',
    title: 'Review weekly progress',
    description: 'Take 1 minute to review this week’s steps, sleep, and meal consistency.',
    scope: 'daily',
    category: 'reflection',
    points: 20,
    completed: false,
    progressCurrent: 0,
    progressTarget: 1,
    unit: 'review',
    joined: true,
    rewardNote: 'Helps you stay connected to your journey',
  },
  {
    id: 'wc-protein-breakfast',
    title: 'Try 2 nutritionist-aligned breakfasts',
    description: 'Pick options like moong chilla, vegetable upma, or poha with sprouts this week.',
    scope: 'weekly',
    category: 'nutrition',
    points: 80,
    completed: false,
    progressCurrent: 1,
    progressTarget: 2,
    unit: 'meals',
    joined: true,
    rewardNote: 'Gentle nutrition variety',
  },
  {
    id: 'wc-evening-walks',
    title: 'Walk after dinner 4 times this week',
    description: 'A gentle 15-minute stroll with Ananya or solo counts toward your goal.',
    scope: 'weekly',
    category: 'activity',
    points: 100,
    completed: false,
    progressCurrent: 3,
    progressTarget: 4,
    unit: 'walks',
    joined: false,
    rewardNote: 'No penalty if a day is missed',
  },
  {
    id: 'wc-family-steps',
    title: 'Family step check-in',
    description: 'Share one encouragement note with Ananya during the weekly walking challenge.',
    scope: 'weekly',
    category: 'family',
    points: 60,
    completed: false,
    progressCurrent: 0,
    progressTarget: 1,
    unit: 'note',
    joined: true,
    rewardNote: 'Connected care feels lighter',
  },
  {
    id: 'mm-month8-consistent',
    title: 'Month 8: 20 meaningful active days',
    description: 'Complete at least one care-plan activity on 20 days during December.',
    scope: 'monthly',
    category: 'care_plan',
    points: 250,
    completed: false,
    progressCurrent: 19,
    progressTarget: 20,
    unit: 'days',
    joined: true,
    rewardNote: 'Unlocks Sustain Consistency badge',
  },
  {
    id: 'mm-prep-review',
    title: 'Prepare Month 8 care-plan summary',
    description: 'Review your December logs before your Dec 30 appointment with Dr. Mehta.',
    scope: 'monthly',
    category: 'care_plan',
    points: 150,
    completed: false,
    progressCurrent: 0,
    progressTarget: 1,
    unit: 'check-in',
    joined: true,
    rewardNote: 'Makes clinic visits more productive',
  },
]

export const INITIAL_ACHIEVEMENTS: AchievementBadge[] = [
  {
    id: 'ach-7day',
    title: 'First 7-day streak',
    description: 'Completed care-plan activities for 7 consecutive days in Month 1.',
    earned: true,
    earnedMonth: 1,
    earnedDate: '2026-05-19',
    category: 'streak',
  },
  {
    id: 'ach-m1',
    title: 'First monthly milestone',
    description: 'Finished Month 2 with 22 meaningful active days after sensor removal.',
    earned: true,
    earnedMonth: 2,
    earnedDate: '2026-06-30',
    category: 'milestone',
  },
  {
    id: 'ach-30day',
    title: '30-day consistency',
    description: 'Maintained steady meal logging and walks across 30 days in Month 3.',
    earned: true,
    earnedMonth: 3,
    earnedDate: '2026-07-29',
    category: 'consistency',
  },
  {
    id: 'ach-family',
    title: 'Family challenge completion',
    description: 'Completed the first Rajesh vs Ananya weekly walking challenge.',
    earned: true,
    earnedMonth: 5,
    earnedDate: '2026-09-21',
    category: 'family',
  },
  {
    id: 'ach-6mo',
    title: 'Six-month milestone',
    description: 'Reached the midpoint of the 12-month SAATHI 365 journey.',
    earned: true,
    earnedMonth: 6,
    earnedDate: '2026-10-31',
    category: 'milestone',
  },
  {
    id: 'ach-sustain',
    title: 'Sustain phase finisher',
    description: 'Complete Month 8 with 20+ meaningful active days to enter the Own stage.',
    earned: false,
    category: 'consistency',
  },
]

export const INITIAL_NUDGES: SmartNudge[] = [
  {
    id: 'nudge-1',
    category: 'meal_pattern',
    title: 'Morning breakfast check-in',
    message:
      'Planning your usual breakfast today? Take a moment to review your nutritionist-approved meal plan.',
    ruleName: 'Rule M-01 · Repetitive Breakfast Pattern',
    ruleCondition: 'Triggered when the same breakfast pattern appears 3+ times in 5 logged mornings.',
    timestamp: '2026-12-26T08:15:00+05:30',
    read: false,
    dismissed: false,
    acted: false,
    actionLabel: 'Log breakfast',
    actionRoute: '/missions',
  },
  {
    id: 'nudge-2',
    category: 'inactivity',
    title: 'Gentle afternoon movement suggestion',
    message:
      'Your activity has been lower this week. Would you like to try a manageable walk today?',
    ruleName: 'Rule A-02 · Weekly Step Trend Dip',
    ruleCondition: 'Triggered when 3-day average steps fall more than 15% below the previous 4-day average.',
    timestamp: '2026-12-25T16:40:00+05:30',
    read: false,
    dismissed: false,
    acted: false,
    actionLabel: 'Open daily missions',
    actionRoute: '/missions',
  },
  {
    id: 'nudge-3',
    category: 'care_plan',
    title: 'Upcoming care-plan review',
    message:
      'Your check-in with Dr. Mehta is scheduled for Dec 30. Reviewing your Month 8 summary takes about a minute.',
    ruleName: 'Rule C-04 · Appointment Prep Reminder',
    ruleCondition: 'Triggered 4 days before a scheduled doctor or nutritionist review.',
    timestamp: '2026-12-24T10:00:00+05:30',
    read: true,
    dismissed: false,
    acted: true,
    actionLabel: 'View my journey',
    actionRoute: '/journey',
  },
]

export const INITIAL_NOTIFICATION_PREFS: NotificationPreferences = {
  mealPattern: true,
  inactivity: true,
  mealLogging: true,
  carePlan: true,
  quietHoursEnabled: true,
  quietStart: '22:00',
  quietEnd: '07:00',
}

export const INITIAL_PRIVACY_SETTINGS: PrivacySettings = {
  shareProgress: true,
  shareMissions: true,
  shareSteps: true,
  shareMeals: true,
  shareGlucose: false, // Default strictly false (consent-based)
}

export const INITIAL_FAMILY_CHALLENGE: FamilyChallenge = {
  id: 'fc-rajesh-ananya',
  title: 'Rajesh vs Ananya – Weekly walking challenge',
  subtitle: 'A friendly week of evening walks — every comfortable step counts.',
  timeframe: 'Mon Dec 21 – Sun Dec 27',
  patientName: 'Rajesh Kumar',
  patientSteps: 37080,
  caregiverName: 'Ananya Kumar',
  caregiverSteps: 35620,
  targetSteps: 45000,
  joined: true,
}

export const INITIAL_ENCOURAGEMENT_MESSAGES: EncouragementMessage[] = [
  {
    id: 'enc-1',
    fromName: 'Ananya Kumar',
    fromRole: 'Caregiver',
    toName: 'Rajesh Kumar',
    text: 'Proud of how steady you have been since Month 7! Shall we do a relaxed 20-minute park walk after tea today?',
    timestamp: '2026-12-26T09:10:00+05:30',
    readByPatient: false,
  },
  {
    id: 'enc-2',
    fromName: 'Ananya Kumar',
    fromRole: 'Caregiver',
    toName: 'Rajesh Kumar',
    text: 'That moong dal chilla breakfast earlier this week was delicious — happy to make it again tomorrow.',
    timestamp: '2026-12-23T08:45:00+05:30',
    readByPatient: true,
  },
]

export const SCENARIO_TEMPLATES = [
  {
    id: 'repetitive_breakfast',
    label: 'Repetitive breakfast pattern',
    category: 'meal_pattern' as const,
    title: 'Breakfast variety suggestion',
    message:
      'Planning your usual breakfast today? Take a moment to review your nutritionist-approved meal plan.',
    ruleName: 'Rule M-01 · Repetitive Breakfast Pattern',
    ruleCondition: 'Triggered when the same breakfast appears 3+ times across the last 5 logged mornings.',
    actionLabel: 'Log breakfast',
    actionRoute: '/missions',
  },
  {
    id: 'four_days_no_meal',
    label: 'Four days without meal logging',
    category: 'meal_logging' as const,
    title: 'Quick meal logging check-in',
    message:
      "We haven't seen a meal logged for four days. Even a one-line breakfast note helps Priya Sharma support you better.",
    ruleName: 'Rule M-03 · 4-Day Logging Gap',
    ruleCondition: 'Triggered when zero meal logs are recorded for 4 consecutive calendar days.',
    actionLabel: 'Open Saathi Companion',
    actionRoute: '/companion',
  },
  {
    id: 'declining_walking',
    label: 'Declining walking activity',
    category: 'inactivity' as const,
    title: 'Manageable movement prompt',
    message:
      'Your activity has been lower this week. Would you like to try a manageable walk today?',
    ruleName: 'Rule A-02 · Weekly Step Trend Dip',
    ruleCondition: 'Triggered when daily step average declines by ≥ 15% over 3 consecutive days.',
    actionLabel: 'View walking goal',
    actionRoute: '/missions',
  },
  {
    id: 'upcoming_care_plan',
    label: 'Upcoming care-plan review',
    category: 'care_plan' as const,
    title: 'Prepare for Dr. Mehta check-in',
    message:
      'Your Month 8 care-plan review is coming up on Dec 30. Review your weekly progress and note any questions to ask.',
    ruleName: 'Rule C-04 · Upcoming Care-Plan Review',
    ruleCondition: 'Triggered 4 days before a scheduled doctor or nutritionist appointment.',
    actionLabel: 'Open 365-Day Journey',
    actionRoute: '/journey',
  },
]

export const WALKTHROUGH_STEPS: WalkthroughStep[] = [
  {
    id: 1,
    title: "Rajesh's patient dashboard",
    subtitle: 'Step 1 of 9 · Understand',
    description:
      'Start in Rajesh Kumar’s Month 8 view — no active sensor is worn. Notice the illustrative 78/100 behavioural engagement score and its transparent component breakdown.',
    route: '/',
    role: 'patient',
    focusPatientId: 'P001',
    actionHint: 'Review the score breakdown and health overview cards.',
  },
  {
    id: 2,
    title: 'Meal pattern & breakfast nudge',
    subtitle: 'Step 2 of 9 · Smart Nudges',
    description:
      'Explore the transparent rule-based Smart Nudges engine. Try firing the "Repetitive breakfast pattern" scenario to see a contextual notification appear in real time.',
    route: '/nudges',
    role: 'patient',
    focusPatientId: 'P001',
    actionHint: 'Click "Repetitive breakfast pattern" in the Scenario Simulator.',
  },
  {
    id: 3,
    title: 'Complete a daily mission',
    subtitle: 'Step 3 of 9 · Act',
    description:
      'Complete one of Rajesh’s daily missions (for example, "Record breakfast"). Points, progress bars, and his engagement score update immediately with duplicate-reward protection.',
    route: '/missions',
    role: 'patient',
    focusPatientId: 'P001',
    actionHint: 'Click "Mark Complete" on any daily mission.',
  },
  {
    id: 4,
    title: 'Explore the 365-Day Journey',
    subtitle: 'Step 4 of 9 · Longitudinal View',
    description:
      'See all four programme stages (Discover, Build, Sustain, Own). Month 8 is highlighted, and Month 7 clearly marks the second 14-day sensor check-in — not continuous sensor data.',
    route: '/journey',
    role: 'patient',
    focusPatientId: 'P001',
    actionHint: 'Select Month 7 or Month 8, or open Year-in-Review.',
  },
  {
    id: 5,
    title: 'Encouragement from Ananya',
    subtitle: 'Step 5 of 9 · Connect (Family Circle)',
    description:
      'Now switched to the Caregiver view for Ananya Kumar. Sensitive glucose readings remain hidden by default through consent-based privacy controls. Send an encouragement note to Rajesh.',
    route: '/family',
    role: 'caregiver',
    focusPatientId: 'P001',
    actionHint: 'Send a note to Rajesh — it appears live on his dashboard too.',
  },
  {
    id: 6,
    title: 'Switch to the Care Team dashboard',
    subtitle: 'Step 6 of 9 · Connect (Care Operations)',
    description:
      'Now switched to the Care Coordinator view managing 100 fictional patients. All KPIs and follow-up queues calculate live from the unified dataset.',
    route: '/care-team',
    role: 'coordinator',
    focusPatientId: 'P001',
    actionHint: 'Scan the engagement KPIs and filter controls.',
  },
  {
    id: 7,
    title: "Identify Amit's declining engagement",
    subtitle: 'Step 7 of 9 · Follow-up Prioritisation',
    description:
      'Amit Sharma (P002) is open in the detail drawer. Transparent engagement indicators (not clinical risk scores) highlight his sharp weekly decline and missed meal logs.',
    route: '/care-team',
    role: 'coordinator',
    focusPatientId: 'P002',
    actionHint: 'Review Amit’s 6-month trend and follow-up indicators.',
  },
  {
    id: 8,
    title: 'Record a coordinator follow-up',
    subtitle: 'Step 8 of 9 · Closed-Loop Workflow',
    description:
      'Use Amit’s follow-up panel to log a note and update status to In Progress or Completed. Care Team and Analytics completion metrics update immediately.',
    route: '/care-team',
    role: 'coordinator',
    focusPatientId: 'P002',
    actionHint: 'Add a follow-up note and click "Mark Completed".',
  },
  {
    id: 9,
    title: 'Review Product Analytics',
    subtitle: 'Step 9 of 9 · North Star & Cohorts',
    description:
      'Switch to the Product Manager view tracking Monthly Meaningful Engagement Rate (≥ 8 distinct meaningful activity days/month, excluding simple app opens) with exact denominators.',
    route: '/analytics',
    role: 'pm',
    actionHint: 'Adjust cohort or segment filters and inspect CSV/JSON Data Import.',
  },
]
