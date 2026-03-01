"use client"

import { useCallback, useState } from "react"
import { Upload, FileSpreadsheet, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import * as XLSX from "xlsx"
import type { RawTransaction } from "@/lib/types"
import { parseRawRows, processTransactions } from "@/lib/data-processing"
import { sampleTransactions } from "@/lib/sample-data"
import type { ProcessedTransaction } from "@/lib/types"

interface FileUploadProps {
  onDataLoaded: (data: ProcessedTransaction[]) => void
  hasData: boolean
}

export function FileUpload({ onDataLoaded, hasData }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [fileName, setFileName] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)

  const processFile = useCallback(
    async (file: File) => {
      setIsProcessing(true)
      setFileName(file.name)

      try {
        const buffer = await file.arrayBuffer()
        const workbook = XLSX.read(buffer, { type: "array", cellDates: true })
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]]
        const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet)
        const rawTransactions = parseRawRows(rawRows)
        const processed = processTransactions(rawTransactions)
        onDataLoaded(processed)
      } catch {
        setFileName(null)
      } finally {
        setIsProcessing(false)
      }
    },
    [onDataLoaded]
  )

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      const file = e.dataTransfer.files[0]
      if (file) processFile(file)
    },
    [processFile]
  )

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) processFile(file)
    },
    [processFile]
  )

  const handleUseSampleData = useCallback(() => {
    setFileName("sample-data.xlsx (Demo)")
    const processed = processTransactions(sampleTransactions)
    onDataLoaded(processed)
  }, [onDataLoaded])

  const handleClear = useCallback(() => {
    setFileName(null)
    onDataLoaded([])
  }, [onDataLoaded])

  if (hasData && fileName) {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-2">
        <FileSpreadsheet className="h-4 w-4 text-chart-2" />
        <span className="text-sm font-medium text-foreground">{fileName}</span>
        <Button variant="ghost" size="sm" onClick={handleClear} className="ml-auto h-7 w-7 p-0">
          <X className="h-3.5 w-3.5" />
          <span className="sr-only">Clear data</span>
        </Button>
      </div>
    )
  }

  return (
    <Card className="border-dashed">
      <CardContent className="py-10">
        <div
          className={`flex flex-col items-center gap-4 rounded-lg border-2 border-dashed p-8 transition-colors ${
            isDragging ? "border-chart-1 bg-chart-1/5" : "border-border"
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
            <Upload className="h-6 w-6 text-muted-foreground" />
          </div>
          <div className="text-center">
            <p className="text-base font-semibold text-foreground">
              {isProcessing ? "Processing file..." : "Upload Transaction Data"}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Drag and drop your .xlsx, .xls, or .csv file here
            </p>
          </div>
          <div className="flex items-center gap-3">
            <label>
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileInput}
                className="hidden"
                aria-label="Upload Excel or CSV file"
              />
              <span className="inline-flex h-9 cursor-pointer items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                Choose File
              </span>
            </label>
            <span className="text-sm text-muted-foreground">or</span>
            <Button variant="outline" onClick={handleUseSampleData}>
              Use Sample Data
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
