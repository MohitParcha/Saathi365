import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  INITIAL_ACHIEVEMENTS,
  INITIAL_DAILY_MISSIONS,
  INITIAL_ENCOURAGEMENT_MESSAGES,
  INITIAL_FAMILY_CHALLENGE,
  INITIAL_NOTIFICATION_PREFS,
  INITIAL_NUDGES,
  INITIAL_PRIVACY_SETTINGS,
  SCENARIO_TEMPLATES,
  WALKTHROUGH_STEPS,
  generateSeedPatients,
} from '../data/seedData'
import type {
  AchievementBadge,
  CompanionMessage,
  CoordinatorInteraction,
  DataImportReport,
  EncouragementMessage,
  FamilyChallenge,
  FollowUpStatus,
  MissionItem,
  NotificationPreferences,
  PatientRecord,
  PrivacySettings,
  SmartNudge,
  UserRole,
} from '../types/saathi'
import { generateCompanionReply } from '../utils/companionEngine'
import { validateAndParseImport } from '../utils/dataImport'
import { nowIso } from '../utils/format'

const STORAGE_KEY = 'saathi-365-demo-state-v1'

interface PersistedState {
  role: UserRole
  selectedPatientId: string
  patients: PatientRecord[]
  missions: MissionItem[]
  achievements: AchievementBadge[]
  points: number
  nudges: SmartNudge[]
  notificationPrefs: NotificationPreferences
  privacySettings: PrivacySettings
  familyChallenge: FamilyChallenge
  encouragementMessages: EncouragementMessage[]
  companionMessages: CompanionMessage[]
  lastImportReport: DataImportReport | null
}

interface ToastMessage {
  id: string
  title: string
  type: 'success' | 'info' | 'warning'
}

function getInitialCompanionMessages(): CompanionMessage[] {
  return [
    {
      id: 'comp-welcome',
      sender: 'saathi',
      text: 'Good morning, Rajesh! I am your Saathi Companion. I can help you understand your weekly habits, review today’s focus, or record a quick meal. Medical questions should always go to Dr. Mehta.',
      timestamp: '2026-12-26T09:00:00+05:30',
    },
  ]
}

function buildFreshState(): PersistedState {
  return {
    role: 'patient',
    selectedPatientId: 'P001',
    patients: generateSeedPatients(),
    missions: INITIAL_DAILY_MISSIONS,
    achievements: INITIAL_ACHIEVEMENTS,
    points: 1240,
    nudges: INITIAL_NUDGES,
    notificationPrefs: INITIAL_NOTIFICATION_PREFS,
    privacySettings: INITIAL_PRIVACY_SETTINGS,
    familyChallenge: INITIAL_FAMILY_CHALLENGE,
    encouragementMessages: INITIAL_ENCOURAGEMENT_MESSAGES,
    companionMessages: getInitialCompanionMessages(),
    lastImportReport: null,
  }
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return buildFreshState()
    const parsed = JSON.parse(raw) as Partial<PersistedState>
    if (!Array.isArray(parsed.patients) || parsed.patients.length === 0) {
      return buildFreshState()
    }
    return { ...buildFreshState(), ...parsed }
  } catch {
    return buildFreshState()
  }
}

interface SaathiContextValue extends PersistedState {
  primaryPatient: PatientRecord
  selectedPatient: PatientRecord
  unreadNudgeCount: number
  unreadEncouragementCount: number
  toast: ToastMessage | null
  dismissToast: () => void
  showToast: (title: string, type?: ToastMessage['type']) => void
  setRole: (role: UserRole) => void
  setSelectedPatientId: (id: string) => void
  completeMission: (missionId: string) => void
  joinMission: (missionId: string) => void
  logQuickBreakfast: (description?: string) => void
  addChallengeSteps: (steps: number) => void
  toggleFamilyChallengeJoin: () => void
  triggerScenarioNudge: (scenarioId: string) => void
  markNudgeRead: (nudgeId: string) => void
  markNudgeActed: (nudgeId: string) => void
  dismissNudge: (nudgeId: string) => void
  markAllNudgesRead: () => void
  updateNotificationPrefs: (patch: Partial<NotificationPreferences>) => void
  sendEncouragementMessage: (text: string, fromRole?: EncouragementMessage['fromRole']) => void
  markEncouragementRead: () => void
  updatePrivacySettings: (patch: Partial<PrivacySettings>) => void
  sendCompanionMessage: (text: string) => void
  clearCompanionHistory: () => void
  isCompanionTyping: boolean
  recordFollowUp: (
    patientId: string,
    note: string,
    status: FollowUpStatus,
    channel: CoordinatorInteraction['channel'],
  ) => void
  importPatientFile: (fileName: string, content: string) => DataImportReport
  resetDemoData: () => void
  // Walkthrough
  walkthroughActive: boolean
  walkthroughStepIndex: number
  startWalkthrough: () => void
  exitWalkthrough: () => void
  goToWalkthroughStep: (idx: number) => void
  nextWalkthroughStep: () => void
  prevWalkthroughStep: () => void
  // Drawer control for Care Team
  activeCareTeamPatientId: string | null
  setActiveCareTeamPatientId: (id: string | null) => void
}

const SaathiContext = createContext<SaathiContextValue | null>(null)

export function SaathiProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadState())
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const [isCompanionTyping, setIsCompanionTyping] = useState(false)
  const [walkthroughActive, setWalkthroughActive] = useState(false)
  const [walkthroughStepIndex, setWalkthroughStepIndex] = useState(0)
  const [activeCareTeamPatientId, setActiveCareTeamPatientId] = useState<string | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore quota errors in restricted browsing modes
    }
  }, [state])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 3200)
    return () => window.clearTimeout(timer)
  }, [toast])

  const showToast = useCallback((title: string, type: ToastMessage['type'] = 'success') => {
    setToast({ id: `${Date.now()}`, title, type })
  }, [])

  const dismissToast = useCallback(() => setToast(null), [])

  const setRole = useCallback(
    (role: UserRole) => {
      setState((prev) => ({ ...prev, role }))
      const labels: Record<UserRole, string> = {
        patient: 'Patient (Rajesh Kumar)',
        caregiver: 'Caregiver (Ananya Kumar)',
        coordinator: 'Care Coordinator',
        pm: 'Product Manager',
      }
      showToast(`Switched view to ${labels[role]}`, 'info')
    },
    [showToast],
  )

  const setSelectedPatientId = useCallback((id: string) => {
    setState((prev) => ({ ...prev, selectedPatientId: id }))
  }, [])

  const completeMission = useCallback(
    (missionId: string) => {
      let didComplete = false
      let missionPoints = 0
      let missionTitle = ''

      setState((prev) => {
        const target = prev.missions.find((m) => m.id === missionId)
        if (!target || target.completed) {
          return prev
        }
        didComplete = true
        missionPoints = target.points
        missionTitle = target.title

        const nextMissions = prev.missions.map((m) =>
          m.id === missionId
            ? {
                ...m,
                completed: true,
                completedAt: nowIso(),
                progressCurrent: m.progressTarget,
                joined: true,
              }
            : m,
        )

        // Update Rajesh (P001) live so Overview, Journey, Care Team & Analytics stay in sync
        const nextPatients = prev.patients.map((p) => {
          if (p.id !== 'P001') return p
          const days = p.recentDays.map((d, i) => {
            if (i !== p.recentDays.length - 1) return d
            const nextSteps =
              missionId === 'dm-activity' ? Math.max(d.steps, d.stepGoal) : d.steps
            const nextMeals =
              missionId === 'dm-breakfast' ? Math.min(d.mealsTarget, d.mealsLogged + 1) : d.mealsLogged
            const nextMissionsDone =
              target.scope === 'daily'
                ? Math.min(d.missionsTotal, d.missionsCompleted + 1)
                : d.missionsCompleted
            return {
              ...d,
              steps: nextSteps,
              mealsLogged: nextMeals,
              missionsCompleted: nextMissionsDone,
              carePlanCompleted: Math.min(d.carePlanTotal, d.carePlanCompleted + 1),
              meaningfulActive: true,
            }
          })

          const monthlyHistory = p.monthlyHistory.map((m, idx) => {
            if (idx !== p.currentMonth - 1) return m
            return {
              ...m,
              missionsCompleted: Math.min(m.missionsTotal, m.missionsCompleted + 1),
              mealsRecorded: missionId === 'dm-breakfast' ? m.mealsRecorded + 1 : m.mealsRecorded,
              activeDays: Math.min(30, Math.max(m.activeDays, 20)),
            }
          })

          const mealLogs =
            missionId === 'dm-breakfast'
              ? [
                  {
                    id: `meal-${Date.now()}`,
                    date: '2026-12-26',
                    mealType: 'Breakfast' as const,
                    description: 'Moong dal chilla with mint chutney & unsweetened tea',
                    patternTag: 'High-protein option',
                    nutritionistAligned: true,
                    timestamp: 'Just now',
                  },
                  ...p.mealLogs,
                ]
              : p.mealLogs

          return {
            ...p,
            lastActivityDate: '2026-12-26',
            lastActivitySummary: `Completed "${target.title}"`,
            daysSinceMeaningfulActivity: 0,
            recentDays: days,
            monthlyHistory,
            mealLogs,
          }
        })

        // Keep Sustain badge unlocked when Month 8 reaches 20 active days
        const nextAchievements = prev.achievements.map((a) =>
          a.id === 'ach-sustain' && !a.earned
            ? { ...a, earned: true, earnedMonth: 8, earnedDate: '2026-12-26' }
            : a,
        )

        const nextChallenge =
          missionId === 'dm-activity'
            ? {
                ...prev.familyChallenge,
                patientSteps: prev.familyChallenge.patientSteps + 2360,
              }
            : prev.familyChallenge

        return {
          ...prev,
          missions: nextMissions,
          patients: nextPatients,
          achievements: nextAchievements,
          familyChallenge: nextChallenge,
          points: prev.points + target.points,
        }
      })

      if (didComplete) {
        showToast(`Completed "${missionTitle}" · +${missionPoints} points`, 'success')
      } else {
        showToast('Reward already claimed for this mission.', 'info')
      }
    },
    [showToast],
  )

  const joinMission = useCallback(
    (missionId: string) => {
      setState((prev) => ({
        ...prev,
        missions: prev.missions.map((m) => (m.id === missionId ? { ...m, joined: true } : m)),
      }))
      showToast('Joined challenge — progress is now tracked.', 'success')
    },
    [showToast],
  )

  const logQuickBreakfast = useCallback(
    (description = 'Vegetable oats upma with flaxseeds & unsweetened chai') => {
      setState((prev) => {
        const breakfastMission = prev.missions.find((m) => m.id === 'dm-breakfast')
        const alreadyDone = breakfastMission?.completed ?? false

        const nextPatients = prev.patients.map((p) => {
          if (p.id !== 'P001') return p
          const mealLogs = [
            {
              id: `meal-${Date.now()}`,
              date: '2026-12-26',
              mealType: 'Breakfast' as const,
              description,
              patternTag: 'Nutritionist-aligned',
              nutritionistAligned: true,
              timestamp: 'Just now',
            },
            ...p.mealLogs,
          ]
          const recentDays = p.recentDays.map((d, i) =>
            i === p.recentDays.length - 1
              ? {
                  ...d,
                  mealsLogged: Math.min(d.mealsTarget, d.mealsLogged + 1),
                  carePlanCompleted: alreadyDone
                    ? d.carePlanCompleted
                    : Math.min(d.carePlanTotal, d.carePlanCompleted + 1),
                  missionsCompleted: alreadyDone
                    ? d.missionsCompleted
                    : Math.min(d.missionsTotal, d.missionsCompleted + 1),
                }
              : d,
          )
          const monthlyHistory = p.monthlyHistory.map((m, idx) =>
            idx === p.currentMonth - 1
              ? {
                  ...m,
                  mealsRecorded: m.mealsRecorded + 1,
                  missionsCompleted: alreadyDone ? m.missionsCompleted : m.missionsCompleted + 1,
                }
              : m,
          )
          return { ...p, mealLogs, recentDays, monthlyHistory, lastActivitySummary: `Logged breakfast: ${description}` }
        })

        const nextMissions = prev.missions.map((m) => {
          if (m.id === 'dm-breakfast' && !m.completed) {
            return { ...m, completed: true, completedAt: nowIso(), progressCurrent: 1 }
          }
          if (m.id === 'wc-protein-breakfast' && !m.completed) {
            const nextProg = Math.min(m.progressTarget, m.progressCurrent + 1)
            return { ...m, progressCurrent: nextProg }
          }
          return m
        })

        return {
          ...prev,
          patients: nextPatients,
          missions: nextMissions,
          points: alreadyDone ? prev.points : prev.points + 25,
        }
      })
      showToast('Breakfast logged and aligned with Priya Sharma’s plan.', 'success')
    },
    [showToast],
  )

  const addChallengeSteps = useCallback(
    (steps: number) => {
      setState((prev) => ({
        ...prev,
        familyChallenge: {
          ...prev.familyChallenge,
          patientSteps: Math.min(prev.familyChallenge.targetSteps + 15000, prev.familyChallenge.patientSteps + steps),
        },
        patients: prev.patients.map((p) => {
          if (p.id !== 'P001') return p
          const recentDays = p.recentDays.map((d, i) =>
            i === p.recentDays.length - 1 ? { ...d, steps: d.steps + steps } : d,
          )
          return { ...p, recentDays }
        }),
        missions: prev.missions.map((m) =>
          m.id === 'dm-activity' && !m.completed
            ? { ...m, progressCurrent: Math.min(m.progressTarget, m.progressCurrent + steps) }
            : m,
        ),
      }))
      showToast(`Added +${steps.toLocaleString('en-IN')} comfortable steps to your challenge.`, 'success')
    },
    [showToast],
  )

  const toggleFamilyChallengeJoin = useCallback(() => {
    setState((prev) => ({
      ...prev,
      familyChallenge: { ...prev.familyChallenge, joined: !prev.familyChallenge.joined },
    }))
  }, [])

  const triggerScenarioNudge = useCallback(
    (scenarioId: string) => {
      const tpl = SCENARIO_TEMPLATES.find((s) => s.id === scenarioId)
      if (!tpl) return

      const newNudge: SmartNudge = {
        id: `nudge-${Date.now()}`,
        category: tpl.category,
        title: tpl.title,
        message: tpl.message,
        ruleName: tpl.ruleName,
        ruleCondition: tpl.ruleCondition,
        timestamp: nowIso(),
        read: false,
        dismissed: false,
        acted: false,
        actionLabel: tpl.actionLabel,
        actionRoute: tpl.actionRoute,
      }

      setState((prev) => ({
        ...prev,
        nudges: [newNudge, ...prev.nudges],
        patients: prev.patients.map((p) =>
          p.id === 'P001'
            ? { ...p, notificationsDelivered: p.notificationsDelivered + 1 }
            : p,
        ),
      }))
      showToast(`Simulated: ${tpl.label}`, 'info')
    },
    [showToast],
  )

  const markNudgeRead = useCallback((nudgeId: string) => {
    setState((prev) => ({
      ...prev,
      nudges: prev.nudges.map((n) => (n.id === nudgeId ? { ...n, read: true } : n)),
    }))
  }, [])

  const markNudgeActed = useCallback((nudgeId: string) => {
    setState((prev) => {
      const target = prev.nudges.find((n) => n.id === nudgeId)
      if (!target) return prev
      const firstAct = !target.acted
      return {
        ...prev,
        nudges: prev.nudges.map((n) => (n.id === nudgeId ? { ...n, read: true, acted: true } : n)),
        patients: firstAct
          ? prev.patients.map((p) =>
              p.id === 'P001' ? { ...p, notificationsActed: p.notificationsActed + 1 } : p,
            )
          : prev.patients,
      }
    })
  }, [])

  const dismissNudge = useCallback(
    (nudgeId: string) => {
      setState((prev) => ({
        ...prev,
        nudges: prev.nudges.map((n) => (n.id === nudgeId ? { ...n, dismissed: true, read: true } : n)),
      }))
      showToast('Notification dismissed.', 'info')
    },
    [showToast],
  )

  const markAllNudgesRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      nudges: prev.nudges.map((n) => ({ ...n, read: true })),
    }))
    showToast('All notifications marked as read.', 'info')
  }, [showToast])

  const updateNotificationPrefs = useCallback(
    (patch: Partial<NotificationPreferences>) => {
      setState((prev) => ({
        ...prev,
        notificationPrefs: { ...prev.notificationPrefs, ...patch },
      }))
      showToast('Notification preferences saved.', 'success')
    },
    [showToast],
  )

  const sendEncouragementMessage = useCallback(
    (text: string, fromRole: EncouragementMessage['fromRole'] = 'Caregiver') => {
      const cleaned = text.trim()
      if (!cleaned) return
      const msg: EncouragementMessage = {
        id: `enc-${Date.now()}`,
        fromName: fromRole === 'Caregiver' ? 'Ananya Kumar' : 'Rajesh Kumar',
        fromRole,
        toName: fromRole === 'Caregiver' ? 'Rajesh Kumar' : 'Ananya Kumar',
        text: cleaned,
        timestamp: nowIso(),
        readByPatient: fromRole !== 'Caregiver',
      }
      setState((prev) => ({
        ...prev,
        encouragementMessages: [msg, ...prev.encouragementMessages],
        patients: prev.patients.map((p) =>
          p.id === 'P001'
            ? { ...p, caregiverInteractionsCount: p.caregiverInteractionsCount + 1 }
            : p,
        ),
        missions: prev.missions.map((m) =>
          m.id === 'wc-family-steps' && !m.completed
            ? { ...m, progressCurrent: 1 }
            : m,
        ),
      }))
      showToast(
        fromRole === 'Caregiver'
          ? 'Encouragement sent — Rajesh will see it on his dashboard.'
          : 'Note shared with Ananya in Family Circle.',
        'success',
      )
    },
    [showToast],
  )

  const markEncouragementRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      encouragementMessages: prev.encouragementMessages.map((m) => ({ ...m, readByPatient: true })),
    }))
  }, [])

  const updatePrivacySettings = useCallback(
    (patch: Partial<PrivacySettings>) => {
      setState((prev) => ({
        ...prev,
        privacySettings: { ...prev.privacySettings, ...patch },
      }))
      showToast('Caregiver privacy preference updated.', 'info')
    },
    [showToast],
  )

  const sendCompanionMessage = useCallback((text: string) => {
    const cleaned = text.trim()
    if (!cleaned) return
    const userMsg: CompanionMessage = {
      id: `cu-${Date.now()}`,
      sender: 'user',
      text: cleaned,
      timestamp: nowIso(),
    }

    setState((prev) => ({
      ...prev,
      companionMessages: [...prev.companionMessages, userMsg],
    }))
    setIsCompanionTyping(true)

    window.setTimeout(() => {
      setState((prev) => {
        const patient = prev.patients.find((p) => p.id === 'P001') ?? prev.patients[0]
        const reply = generateCompanionReply(cleaned, patient, prev.missions)
        const botMsg: CompanionMessage = {
          id: `cs-${Date.now()}`,
          sender: 'saathi',
          timestamp: nowIso(),
          ...reply,
        }
        return {
          ...prev,
          companionMessages: [...prev.companionMessages, botMsg],
        }
      })
      setIsCompanionTyping(false)
    }, 620)
  }, [])

  const clearCompanionHistory = useCallback(() => {
    setState((prev) => ({
      ...prev,
      companionMessages: getInitialCompanionMessages(),
    }))
    showToast('Conversation cleared.', 'info')
  }, [showToast])

  const recordFollowUp = useCallback(
    (
      patientId: string,
      note: string,
      status: FollowUpStatus,
      channel: CoordinatorInteraction['channel'],
    ) => {
      const cleaned = note.trim()
      if (!cleaned) return
      const interaction: CoordinatorInteraction = {
        id: `int-${Date.now()}`,
        date: '2026-12-26',
        author: 'Care Coordinator',
        role: 'Care Coordinator',
        channel,
        note: cleaned,
        statusAfter: status,
      }

      setState((prev) => ({
        ...prev,
        patients: prev.patients.map((p) =>
          p.id === patientId
            ? {
                ...p,
                followUpStatus: status,
                followUpEligible: p.followUpEligible || status !== 'None',
                followUpCompletedWithin48h:
                  status === 'Completed' ? true : p.followUpCompletedWithin48h,
                interactions: [interaction, ...p.interactions],
              }
            : p,
        ),
      }))
      showToast(`Follow-up updated to "${status}" for ${patientId}.`, 'success')
    },
    [showToast],
  )

  const importPatientFile = useCallback(
    (fileName: string, content: string): DataImportReport => {
      const existingIds = new Set(state.patients.map((p) => p.id))
      const template = state.patients[0]
      const { records, report } = validateAndParseImport(fileName, content, existingIds, template)

      setState((prev) => ({
        ...prev,
        patients: records.length > 0 ? [...records, ...prev.patients] : prev.patients,
        lastImportReport: report,
      }))

      if (records.length > 0) {
        showToast(
          `Imported ${records.length} of ${report.totalRows} patient record(s) from ${fileName}.`,
          report.errors.length > 0 ? 'warning' : 'success',
        )
      } else {
        showToast('Import failed validation — see errors below.', 'warning')
      }
      return report
    },
    [state.patients, showToast],
  )

  const resetDemoData = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
    setState(buildFreshState())
    setWalkthroughActive(false)
    setWalkthroughStepIndex(0)
    setActiveCareTeamPatientId(null)
    showToast('Demo data reset to clean initial state.', 'info')
  }, [showToast])

  const startWalkthrough = useCallback(() => {
    setWalkthroughActive(true)
    setWalkthroughStepIndex(0)
    const first = WALKTHROUGH_STEPS[0]
    setState((prev) => ({
      ...prev,
      role: first.role,
      selectedPatientId: first.focusPatientId ?? prev.selectedPatientId,
    }))
    setActiveCareTeamPatientId(null)
  }, [])

  const exitWalkthrough = useCallback(() => {
    setWalkthroughActive(false)
  }, [])

  const goToWalkthroughStep = useCallback((idx: number) => {
    const safeIdx = Math.max(0, Math.min(WALKTHROUGH_STEPS.length - 1, idx))
    const step = WALKTHROUGH_STEPS[safeIdx]
    setWalkthroughStepIndex(safeIdx)
    setState((prev) => ({
      ...prev,
      role: step.role,
      selectedPatientId: step.focusPatientId ?? prev.selectedPatientId,
    }))
    if (step.route === '/care-team' && step.focusPatientId && step.focusPatientId !== 'P001') {
      setActiveCareTeamPatientId(step.focusPatientId)
    } else if (step.id === 6) {
      setActiveCareTeamPatientId(null)
    }
  }, [])

  const nextWalkthroughStep = useCallback(() => {
    if (walkthroughStepIndex >= WALKTHROUGH_STEPS.length - 1) {
      setWalkthroughActive(false)
      showToast('Product walkthrough completed!', 'success')
      return
    }
    goToWalkthroughStep(walkthroughStepIndex + 1)
  }, [walkthroughStepIndex, goToWalkthroughStep, showToast])

  const prevWalkthroughStep = useCallback(() => {
    goToWalkthroughStep(walkthroughStepIndex - 1)
  }, [walkthroughStepIndex, goToWalkthroughStep])

  const primaryPatient = useMemo(
    () => state.patients.find((p) => p.id === 'P001') ?? state.patients[0],
    [state.patients],
  )

  const selectedPatient = useMemo(
    () => state.patients.find((p) => p.id === state.selectedPatientId) ?? primaryPatient,
    [state.patients, state.selectedPatientId, primaryPatient],
  )

  const unreadNudgeCount = useMemo(
    () => state.nudges.filter((n) => !n.read && !n.dismissed).length,
    [state.nudges],
  )

  const unreadEncouragementCount = useMemo(
    () =>
      state.encouragementMessages.filter((m) => m.fromRole === 'Caregiver' && !m.readByPatient)
        .length,
    [state.encouragementMessages],
  )

  const value: SaathiContextValue = {
    ...state,
    primaryPatient,
    selectedPatient,
    unreadNudgeCount,
    unreadEncouragementCount,
    toast,
    dismissToast,
    showToast,
    setRole,
    setSelectedPatientId,
    completeMission,
    joinMission,
    logQuickBreakfast,
    addChallengeSteps,
    toggleFamilyChallengeJoin,
    triggerScenarioNudge,
    markNudgeRead,
    markNudgeActed,
    dismissNudge,
    markAllNudgesRead,
    updateNotificationPrefs,
    sendEncouragementMessage,
    markEncouragementRead,
    updatePrivacySettings,
    sendCompanionMessage,
    clearCompanionHistory,
    isCompanionTyping,
    recordFollowUp,
    importPatientFile,
    resetDemoData,
    walkthroughActive,
    walkthroughStepIndex,
    startWalkthrough,
    exitWalkthrough,
    goToWalkthroughStep,
    nextWalkthroughStep,
    prevWalkthroughStep,
    activeCareTeamPatientId,
    setActiveCareTeamPatientId,
  }

  return <SaathiContext.Provider value={value}>{children}</SaathiContext.Provider>
}

export function useSaathi() {
  const ctx = useContext(SaathiContext)
  if (!ctx) throw new Error('useSaathi must be used inside SaathiProvider')
  return ctx
}
