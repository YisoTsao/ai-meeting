import { NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { 
  unauthorizedResponse, 
  notFoundResponse,
  badRequestResponse,
  errorResponse,
} from '@/lib/api-utils'
import { MeetingFileType } from '@prisma/client'

interface RouteParams {
  params: Promise<{ meetingId: string }>
}

const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE || '104857600') // 100MB
const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads'

const ALLOWED_AUDIO_TYPES = ['audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/x-m4a']
const ALLOWED_TEXT_TYPES = [
  'text/plain',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]

function getFileType(mimeType: string): MeetingFileType | null {
  if (ALLOWED_AUDIO_TYPES.includes(mimeType)) return 'AUDIO'
  if (ALLOWED_TEXT_TYPES.includes(mimeType)) return 'TEXT'
  return null
}

// POST /api/meetings/[meetingId]/upload - Upload meeting file
export async function POST(request: Request, { params }: RouteParams) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return unauthorizedResponse()
    }

    const { meetingId } = await params

    // Check if meeting exists
    const meeting = await prisma.meeting.findUnique({
      where: { id: meetingId },
    })

    if (!meeting) {
      return notFoundResponse('Meeting')
    }

    // Parse form data
    const formData = await request.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return badRequestResponse('No file provided')
    }

    // Check file size
    if (file.size > MAX_FILE_SIZE) {
      return errorResponse('PAYLOAD_TOO_LARGE', 'File too large (max 100MB)', 413)
    }

    // Check file type
    const fileType = getFileType(file.type)
    if (!fileType) {
      return badRequestResponse('Invalid file type. Allowed: mp3, wav, m4a, txt, doc, pdf')
    }

    // Create upload directory if not exists
    const uploadPath = path.join(process.cwd(), UPLOAD_DIR, meetingId)
    await mkdir(uploadPath, { recursive: true })

    // Generate unique filename
    const ext = path.extname(file.name)
    const filename = `${Date.now()}${ext}`
    const filePath = path.join(uploadPath, filename)

    // Write file
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    await writeFile(filePath, buffer)

    // Relative URL for the file
    const fileUrl = `/uploads/${meetingId}/${filename}`

    // Update meeting
    const updatedMeeting = await prisma.meeting.update({
      where: { id: meetingId },
      data: {
        fileUrl,
        fileType,
        status: fileType === 'AUDIO' ? 'PENDING' : 'COMPLETED',
      },
    })

    // 如果是音訊檔案，觸發轉錄（背景執行）
    if (fileType === 'AUDIO') {
      // 在背景觸發轉錄 API
      const transcribeUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/meetings/${meetingId}/transcribe`
      
      // 使用 fetch 非同步呼叫，不等待回應
      fetch(transcribeUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // 傳遞認證資訊
          'Cookie': request.headers.get('cookie') || '',
        },
      }).catch(err => {
        console.error('背景轉錄觸發失敗:', err)
      })
    }

    return NextResponse.json({
      fileUrl,
      fileType,
      status: updatedMeeting.status,
      message: fileType === 'AUDIO' 
        ? '檔案已上傳，正在背景處理轉錄和摘要生成...' 
        : '檔案上傳成功',
    })
  } catch (error) {
    console.error('Upload file error:', error)
    return badRequestResponse('Failed to upload file')
  }
}
