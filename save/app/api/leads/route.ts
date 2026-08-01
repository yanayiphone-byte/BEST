import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import { promisify } from 'util'
import XLSX from 'xlsx'

const writeFile = promisify(fs.writeFile)

export async function POST(request: Request) {
  try {
    const data = await request.json()
    const root = process.cwd()
    const dataDir = path.join(root, 'data')
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir)
    const filePath = process.env.LEADS_EXCEL_FILE
      ? path.isAbsolute(process.env.LEADS_EXCEL_FILE)
        ? process.env.LEADS_EXCEL_FILE
        : path.join(root, process.env.LEADS_EXCEL_FILE)
      : path.join(dataDir, 'Book 5.xlsx')

    let workbook: XLSX.WorkBook
    let sheetName = 'Leads'
    if (fs.existsSync(filePath)) {
      workbook = XLSX.readFile(filePath)
      if (!workbook.SheetNames.includes(sheetName)) {
        workbook.SheetNames.push(sheetName)
        workbook.Sheets[sheetName] = XLSX.utils.aoa_to_sheet([['timestamp','firstName','phone','services','monthlyCost']])
      }
    } else {
      workbook = XLSX.utils.book_new()
      const ws = XLSX.utils.aoa_to_sheet([['timestamp','firstName','phone','services','monthlyCost']])
      XLSX.utils.book_append_sheet(workbook, ws, sheetName)
      // write initial file
      const wbout = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' })
      await writeFile(filePath, wbout)
    }

    const ws = workbook.Sheets[sheetName]
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1 }) as any[][]
    const newRow = [new Date().toISOString(), data.firstName || '', data.phone || '', (data.services || []).join(','), data.monthlyCost || '']
    rows.push(newRow)
    const newWs = XLSX.utils.aoa_to_sheet(rows)
    workbook.Sheets[sheetName] = newWs
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' })
    await writeFile(filePath, buffer)

    return NextResponse.json({ status: 'ok' })
  } catch (err) {
    console.error('Leads API error', err)
    return NextResponse.json({ status: 'error', message: String(err) }, { status: 500 })
  }
}
