import { useRef, useState, type ChangeEvent } from 'react'
import { AlertCircle, CheckCircle2, Download, FileJson, FileSpreadsheet, RotateCcw, Upload } from 'lucide-react'
import { useSaathi } from '../../context/SaathiContext'
import { SAMPLE_CSV, SAMPLE_JSON } from '../../utils/dataImport'
import type { DataImportReport } from '../../types/saathi'
import { Modal } from '../common/Modal'

interface DataImportModalProps {
  open: boolean
  onClose: () => void
}

function downloadSample(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function DataImportModal({ open, onClose }: DataImportModalProps) {
  const { importPatientFile, lastImportReport, resetDemoData } = useSaathi()
  const [report, setReport] = useState<DataImportReport | null>(lastImportReport)
  const fileRef = useRef<HTMLInputElement | null>(null)

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const content = String(reader.result ?? '')
      const result = importPatientFile(file.name, content)
      setReport(result)
      if (fileRef.current) fileRef.current.value = ''
    }
    reader.readAsText(file)
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      maxWidth="2xl"
      title="Data Management &amp; Import"
      subtitle="Upload fictional CSV or JSON patient records with built-in schema, date, duplicate, and range validation."
    >
      <div className="space-y-5">
        <div className="rounded-xl border border-dashed border-saathi-secondary/45 bg-saathi-accent/25 p-6 text-center">
          <Upload className="mx-auto h-8 w-8 text-saathi-secondary" />
          <h3 className="mt-2 font-display text-sm font-bold text-saathi-primary">
            Select a CSV or JSON file
          </h3>
          <p className="mt-1 text-xs text-saathi-ink-muted">
            Required fields: <code>id</code>, <code>name</code>, <code>age</code>,{' '}
            <code>currentMonth</code>, <code>engagementSegment</code>,{' '}
            <code>engagementScore</code>, <code>activeDays</code>, <code>lastActivityDate</code>.
          </p>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.json,text/csv,application/json"
            onChange={handleFileChange}
            className="hidden"
          />
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-saathi-secondary px-4 py-2 text-xs font-semibold text-white hover:bg-saathi-secondary/90"
            >
              <Upload className="h-3.5 w-3.5" />
              Choose File
            </button>
            <button
              type="button"
              onClick={() => downloadSample('saathi-sample.csv', SAMPLE_CSV, 'text/csv')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-saathi-border bg-saathi-white px-3 py-2 text-xs font-semibold text-saathi-primary hover:bg-saathi-background"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-saathi-secondary" />
              Sample CSV
              <Download className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => downloadSample('saathi-sample.json', SAMPLE_JSON, 'application/json')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-saathi-border bg-saathi-white px-3 py-2 text-xs font-semibold text-saathi-primary hover:bg-saathi-background"
            >
              <FileJson className="h-3.5 w-3.5 text-saathi-secondary" />
              Sample JSON
              <Download className="h-3 w-3" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-saathi-background px-4 py-3 text-xs">
          <span className="text-saathi-ink-muted">
            Validation rejects missing columns, invalid data types, malformed dates, duplicates, and out-of-range values.
          </span>
          <button
            type="button"
            onClick={() => {
              const badCsv = `id,name,age,currentMonth,engagementSegment,engagementScore,activeDays,lastActivityDate\nP001,Duplicate Demo,50,5,Consistent,80,12,2026-12-20\nP999,Bad Date,15,15,Unknown,140,40,not-a-date`
              setReport(importPatientFile('validation-test.csv', badCsv))
            }}
            className="font-semibold text-saathi-secondary hover:underline"
          >
            Test validation errors
          </button>
        </div>

        {report && (
          <div className="rounded-xl border border-saathi-border bg-saathi-white p-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-saathi-primary">
                {report.errors.length === 0 ? (
                  <CheckCircle2 className="h-4 w-4 text-saathi-secondary" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-amber-600" />
                )}
                <span>
                  {report.fileName} ({report.format})
                </span>
              </div>
              <span className="text-saathi-ink-subtle">
                Accepted {report.acceptedRows} / {report.totalRows} row(s)
              </span>
            </div>

            {report.errors.length > 0 && (
              <ul className="mt-3 max-h-40 space-y-1 overflow-y-auto rounded-lg bg-saathi-rose-bg/50 p-3 text-saathi-rose-text">
                {report.errors.map((err, i) => (
                  <li key={`${i}-${err}`}>• {err}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="flex items-center justify-between border-t border-saathi-border pt-4">
          <span className="text-[11px] text-saathi-ink-subtle">
            If no file is uploaded, SAATHI 365 uses the bundled 100-patient synthetic dataset.
          </span>
          <button
            type="button"
            onClick={() => {
              resetDemoData()
              setReport(null)
              onClose()
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-saathi-border bg-saathi-white px-3 py-1.5 text-xs font-semibold text-saathi-ink-muted hover:text-saathi-primary"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Data
          </button>
        </div>
      </div>
    </Modal>
  )
}
