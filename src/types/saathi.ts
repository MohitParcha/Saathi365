export type UserRole = 'patient' | 'caregiver' | 'coordinator' | 'pm'

export type EngagementSegment = 'Consistent' | 'Improving' | 'Declining' | 'Inactive'

export type ClinicSegment = 'Metro West' | 'Metro East' | 'South Hub' | 'North Clinic'

export type FollowUpStatus = 'None' | 'Pending' | 'In Progress' | 'Completed'

export type JourneyStage = 'Discover' | 'Build' | 'Sustain' | 'Own'

export interface MonthlyMetricRecord {
  month: number // 1..12
  calendarLabel: string // e.g. 'Jan 2026'
  stage: JourneyStage
  isSensorWindow: boolean
  isUpcoming: boolean
  activeDays: number // distinct meaningful activity days
  mealsRecorded: number
  mealsExpected: number
  scheduledGlucoseLogged: number
  scheduledGlucoseTotal: number
  activityProgressPct: number
  avgDailySteps: number
  missionsCompleted: number
  missionsTotal: number
  engagementScore: number
  notificationsDelivered: number
  notificationsActed: number
  achievements: string[]
  note: string
}

export interface DailyHealthPoint {
  date: string // ISO YYYY-MM-DD
  dayLabel: string // Mon..Sun
  steps: number
  stepGoal: number
  sleepHours: number
  mealsLogged: number
  mealsTarget: number
  scheduledGlucoseLogged: number
  scheduledGlucoseTotal: number
  glucoseValueMgDl?: number // Only present when scheduled & logged
  carePlanCompleted: number
  carePlanTotal: number
  missionsCompleted: number
  missionsTotal: number
  meaningfulActive: boolean
}

export interface MealLogEntry {
  id: string
  date: string
  mealType: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack'
  description: string
  patternTag: string
  nutritionistAligned: boolean
  timestamp: string
}

export interface FollowUpIndicator {
  id: string
  label: string
  reason: string
  severity: 'info' | 'watch' | 'priority'
}

export interface CoordinatorInteraction {
  id: string
  date: string
  author: string
  role: string
  channel: 'Phone' | 'In-app' | 'Clinic Visit' | 'Video Review'
  note: string
  statusAfter: FollowUpStatus
}

export interface PatientRecord {
  id: string
  name: string
  age: number
  gender: 'M' | 'F'
  programme: string
  currentMonth: number
  clinicSegment: ClinicSegment
  engagementSegment: EngagementSegment
  sensorStatus: string
  hasActiveSensor: boolean
  caregiverName: string
  caregiverParticipating: boolean
  doctorName: string
  nutritionistName: string
  lastActivityDate: string // ISO
  lastActivitySummary: string
  daysSinceMeaningfulActivity: number
  requestedHelp: boolean
  upcomingAppointmentDate?: string
  mealLoggingStatus: 'On Track' | 'Needs Attention' | 'Missed'
  followUpStatus: FollowUpStatus
  followUpEligible: boolean
  followUpCompletedWithin48h: boolean
  renewedProgramme: boolean
  retained30d: boolean
  // Latest 7 days for primary trend
  recentDays: DailyHealthPoint[]
  // Current month engagement breakdown inputs
  monthlyHistory: MonthlyMetricRecord[]
  // Meals history (especially populated for Rajesh P001)
  mealLogs: MealLogEntry[]
  // Interactions
  interactions: CoordinatorInteraction[]
  // Indicators computed or seeded
  notificationsDelivered: number
  notificationsActed: number
  caregiverInteractionsCount: number
  currentStreakDays: number
}

export interface EngagementScoreBreakdown {
  total: number
  carePlan: { score: number; max: number; detail: string }
  activity: { score: number; max: number; detail: string }
  mealLogging: { score: number; max: number; detail: string }
  scheduledTracking: { score: number; max: number; detail: string }
  missionCompletion: { score: number; max: number; detail: string }
}

export type NudgeCategory = 'meal_pattern' | 'inactivity' | 'meal_logging' | 'care_plan'

export interface SmartNudge {
  id: string
  category: NudgeCategory
  title: string
  message: string
  ruleName: string
  ruleCondition: string
  timestamp: string
  read: boolean
  dismissed: boolean
  acted: boolean
  actionLabel: string
  actionRoute: string
}

export interface NotificationPreferences {
  mealPattern: boolean
  inactivity: boolean
  mealLogging: boolean
  carePlan: boolean
  quietHoursEnabled: boolean
  quietStart: string // "22:00"
  quietEnd: string // "07:00"
}

export interface MissionItem {
  id: string
  title: string
  description: string
  scope: 'daily' | 'weekly' | 'monthly'
  category: 'nutrition' | 'activity' | 'reflection' | 'care_plan' | 'family'
  points: number
  completed: boolean
  completedAt?: string
  progressCurrent: number
  progressTarget: number
  unit: string
  joined: boolean
  rewardNote: string
}

export interface AchievementBadge {
  id: string
  title: string
  description: string
  earned: boolean
  earnedMonth?: number
  earnedDate?: string
  category: 'streak' | 'milestone' | 'family' | 'consistency'
}

export interface EncouragementMessage {
  id: string
  fromName: string
  fromRole: 'Caregiver' | 'Patient' | 'Care Team'
  toName: string
  text: string
  timestamp: string
  readByPatient: boolean
}

export interface PrivacySettings {
  shareProgress: boolean
  shareMissions: boolean
  shareSteps: boolean
  shareMeals: boolean
  shareGlucose: boolean // MUST default to false
}

export interface FamilyChallenge {
  id: string
  title: string
  subtitle: string
  timeframe: string
  patientName: string
  patientSteps: number
  caregiverName: string
  caregiverSteps: number
  targetSteps: number
  joined: boolean
}

export interface CompanionMessage {
  id: string
  sender: 'user' | 'saathi'
  text: string
  timestamp: string
  actionLabel?: string
  actionType?: 'log_breakfast' | 'go_missions' | 'go_journey' | 'go_nudges' | 'go_care_team'
  safetyNotice?: boolean
}

export interface DataImportReport {
  fileName: string
  importedAt: string
  format: 'CSV' | 'JSON'
  totalRows: number
  acceptedRows: number
  errors: string[]
}

export interface WalkthroughStep {
  id: number
  title: string
  subtitle: string
  description: string
  route: string
  role: UserRole
  focusPatientId?: string
  actionHint?: string
}
