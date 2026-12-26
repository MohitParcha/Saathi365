import type {
  ClinicSegment,
  DataImportReport,
  EngagementSegment,
  FollowUpStatus,
  PatientRecord,
} from '../types/saathi'
import { getStageForMonth } from '../data/seedData'

const REQUIRED_FIELDS = [
  'id',
  'name',
  'age',
  'currentMonth',
  'engagementSegment',
  'engagementScore',
  'activeDays',
  'lastActivityDate',
] as const

const VALID_SEGMENTS: EngagementSegment[] = ['Consistent', 'Improving', 'Declining', 'Inactive']
const VALID_CLINICS: ClinicSegment[] = ['Metro West', 'Metro East', 'South Hub', 'North Clinic']
const VALID_FOLLOWUP: FollowUpStatus[] = ['None', 'Pending', 'In Progress', 'Completed']

function isValidIsoDate(val: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) return false
  const d = new Date(`${val}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === val
}

function parseCsvRows(text: string): { headers: string[]; rows: Record<string, string>[] } {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
  if (lines.length === 0) return { headers: [], rows: [] }

  const splitLine = (line: string): string[] => {
    const out: string[] = []
    let cur = ''
    let inQuotes = false
    for (let i = 0; i < line.length; i++) {
      const ch = line[i]
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"'
          i++
        } else {
          inQuotes = !inQuotes
        }
      } else if (ch === ',' && !inQuotes) {
        out.push(cur.trim())
        cur = ''
      } else {
        cur += ch
      }
    }
    out.push(cur.trim())
    return out
  }

  const headers = splitLine(lines[0])
  const rows = lines.slice(1).map((line) => {
    const values = splitLine(line)
    const rec: Record<string, string> = {}
    headers.forEach((h, i) => {
      rec[h] = values[i] ?? ''
    })
    return rec
  })
  return { headers, rows }
}

function buildImportedPatient(raw: Record<string, unknown>, template: PatientRecord): PatientRecord {
  const id = String(raw.id).trim()
  const name = String(raw.name).trim()
  const age = Number(raw.age)
  const currentMonth = Number(raw.currentMonth)
  const engagementScore = Number(raw.engagementScore)
  const activeDays = Number(raw.activeDays)
  const lastActivityDate = String(raw.lastActivityDate).trim()
  const segment = String(raw.engagementSegment).trim() as EngagementSegment
  const clinicRaw = String(raw.clinicSegment ?? 'Metro West').trim()
  const clinicSegment = VALID_CLINICS.includes(clinicRaw as ClinicSegment)
    ? (clinicRaw as ClinicSegment)
    : 'Metro West'
  const followRaw = String(raw.followUpStatus ?? (segment === 'Inactive' || segment === 'Declining' ? 'Pending' : 'None')).trim()
  const followUpStatus = VALID_FOLLOWUP.includes(followRaw as FollowUpStatus)
    ? (followRaw as FollowUpStatus)
    : 'None'

  const refDate = new Date('2026-12-26T00:00:00').getTime()
  const actDate = new Date(`${lastActivityDate}T00:00:00`).getTime()
  const daysSince = Math.max(0, Math.round((refDate - actDate) / 86400000))

  const monthlyHistory = template.monthlyHistory.map((m, idx) => {
    const mo = idx + 1
    if (mo > currentMonth) {
      return { ...m, isUpcoming: true, activeDays: 0, engagementScore: 0 }
    }
    if (mo === currentMonth) {
      return {
        ...m,
        stage: getStageForMonth(mo),
        isUpcoming: false,
        activeDays,
        engagementScore,
      }
    }
    return { ...m, isUpcoming: false, stage: getStageForMonth(mo) }
  })

  return {
    ...template,
    id,
    name,
    age,
    currentMonth,
    clinicSegment,
    engagementSegment: segment,
    sensorStatus: 'Not currently wearing a sensor',
    hasActiveSensor: false,
    lastActivityDate,
    lastActivitySummary: `Imported record (${lastActivityDate})`,
    daysSinceMeaningfulActivity: daysSince,
    mealLoggingStatus: engagementScore >= 65 ? 'On Track' : engagementScore >= 40 ? 'Needs Attention' : 'Missed',
    followUpStatus,
    followUpEligible: followUpStatus !== 'None',
    followUpCompletedWithin48h: followUpStatus === 'Completed',
    monthlyHistory,
    mealLogs: [],
    interactions: [],
    requestedHelp: false,
    upcomingAppointmentDate: undefined,
  }
}

export function validateAndParseImport(
  fileName: string,
  content: string,
  existingIds: Set<string>,
  template: PatientRecord,
): { records: PatientRecord[]; report: DataImportReport } {
  const isJson = fileName.toLowerCase().endsWith('.json')
  const format: 'CSV' | 'JSON' = isJson ? 'JSON' : 'CSV'
  const errors: string[] = []
  let rawRows: Record<string, unknown>[] = []

  if (isJson) {
    try {
      const parsed: unknown = JSON.parse(content)
      if (!Array.isArray(parsed)) {
        return {
          records: [],
          report: {
            fileName,
            importedAt: new Date().toISOString(),
            format,
            totalRows: 0,
            acceptedRows: 0,
            errors: ['JSON root must be an array of patient objects.'],
          },
        }
      }
      rawRows = parsed.filter((item): item is Record<string, unknown> => !!item && typeof item === 'object')
      if (rawRows.length !== parsed.length) {
        errors.push('Some JSON entries are not valid objects and were skipped.')
      }
    } catch {
      return {
        records: [],
        report: {
          fileName,
          importedAt: new Date().toISOString(),
          format,
          totalRows: 0,
          acceptedRows: 0,
          errors: ['Invalid JSON syntax. Please verify brackets, quotes, and commas.'],
        },
      }
    }
  } else {
    const { headers, rows } = parseCsvRows(content)
    const missingHeaders = REQUIRED_FIELDS.filter((f) => !headers.includes(f))
    if (missingHeaders.length > 0) {
      return {
        records: [],
        report: {
          fileName,
          importedAt: new Date().toISOString(),
          format,
          totalRows: rows.length,
          acceptedRows: 0,
          errors: [`Missing required CSV columns: ${missingHeaders.join(', ')}.`],
        },
      }
    }
    rawRows = rows
  }

  const seenIds = new Set<string>(existingIds)
  const accepted: PatientRecord[] = []

  rawRows.forEach((row, idx) => {
    const rowLabel = `Row ${idx + 1}`
    const missing = REQUIRED_FIELDS.filter(
      (f) => row[f] === undefined || row[f] === null || String(row[f]).trim() === '',
    )
    if (missing.length > 0) {
      errors.push(`${rowLabel}: Missing required field(s): ${missing.join(', ')}.`)
      return
    }

    const id = String(row.id).trim()
    if (seenIds.has(id)) {
      errors.push(`${rowLabel}: Duplicate patient ID "${id}".`)
      return
    }

    const age = Number(row.age)
    const month = Number(row.currentMonth)
    const score = Number(row.engagementScore)
    const activeDays = Number(row.activeDays)
    const dateStr = String(row.lastActivityDate).trim()
    const seg = String(row.engagementSegment).trim() as EngagementSegment

    if (!Number.isFinite(age) || age < 18 || age > 110) {
      errors.push(`${rowLabel} (${id}): Invalid age "${String(row.age)}" (expected 18–110).`)
      return
    }
    if (!Number.isInteger(month) || month < 1 || month > 12) {
      errors.push(`${rowLabel} (${id}): Invalid currentMonth "${String(row.currentMonth)}" (expected integer 1–12).`)
      return
    }
    if (!Number.isFinite(score) || score < 0 || score > 100) {
      errors.push(`${rowLabel} (${id}): Invalid engagementScore "${String(row.engagementScore)}" (expected 0–100).`)
      return
    }
    if (!Number.isInteger(activeDays) || activeDays < 0 || activeDays > 31) {
      errors.push(`${rowLabel} (${id}): Invalid activeDays "${String(row.activeDays)}" (expected integer 0–31).`)
      return
    }
    if (!isValidIsoDate(dateStr)) {
      errors.push(`${rowLabel} (${id}): Malformed lastActivityDate "${dateStr}" (expected YYYY-MM-DD).`)
      return
    }
    if (!VALID_SEGMENTS.includes(seg)) {
      errors.push(
        `${rowLabel} (${id}): Invalid engagementSegment "${seg}" (expected ${VALID_SEGMENTS.join(', ')}).`,
      )
      return
    }

    seenIds.add(id)
    accepted.push(buildImportedPatient(row, template))
  })

  return {
    records: accepted,
    report: {
      fileName,
      importedAt: new Date().toISOString(),
      format,
      totalRows: rawRows.length,
      acceptedRows: accepted.length,
      errors,
    },
  }
}

export const SAMPLE_CSV = `id,name,age,currentMonth,engagementSegment,engagementScore,activeDays,lastActivityDate,clinicSegment,followUpStatus
P101,Meenakshi Iyer,54,5,Consistent,82,21,2026-12-25,South Hub,None
P102,Raghav Joshi,62,7,Declining,39,6,2026-12-19,Metro East,Pending`

export const SAMPLE_JSON = JSON.stringify(
  [
    {
      id: 'P103',
      name: 'Nandini Kulkarni',
      age: 49,
      currentMonth: 6,
      engagementSegment: 'Improving',
      engagementScore: 76,
      activeDays: 18,
      lastActivityDate: '2026-12-26',
      clinicSegment: 'North Clinic',
      followUpStatus: 'None',
    },
    {
      id: 'P104',
      name: 'Harish Rao',
      age: 57,
      currentMonth: 4,
      engagementSegment: 'Inactive',
      engagementScore: 24,
      activeDays: 2,
      lastActivityDate: '2026-12-14',
      clinicSegment: 'Metro West',
      followUpStatus: 'Pending',
    },
  ],
  null,
  2,
)
