import { NextResponse } from "next/server";
import path from "path";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import {
  transcribeAudio,
  generateMeetingSummary,
  extractTasksFromSummary,
} from "@/lib/openai";
import {
  unauthorizedResponse,
  notFoundResponse,
  badRequestResponse,
} from "@/lib/api-utils";

interface RouteParams {
  params: Promise<{ meetingId: string }>;
}

/**
 * POST /api/meetings/[meetingId]/transcribe
 * 轉錄音訊檔案並生成摘要
 */
export async function POST(request: Request, { params }: RouteParams) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return unauthorizedResponse();
    }

    const { meetingId } = await params;

    // 檢查會議是否存在
    const meeting = await prisma.meeting.findUnique({
      where: { id: meetingId },
      select: {
        id: true,
        fileUrl: true,
        fileType: true,
        status: true,
        createdById: true,
      },
    });

    if (!meeting) {
      return notFoundResponse("Meeting");
    }

    // 檢查權限
    if (meeting.createdById !== user.id && user.role !== "ADMIN") {
      return unauthorizedResponse("您沒有權限處理此會議");
    }

    // 檢查是否有音訊檔案
    if (!meeting.fileUrl || meeting.fileType !== "AUDIO") {
      return badRequestResponse("此會議沒有音訊檔案");
    }

    // 更新狀態為處理中
    await prisma.meeting.update({
      where: { id: meetingId },
      data: { status: "PROCESSING" },
    });

    try {
      // 1. 轉錄音訊
      const filePath = path.join(process.cwd(), meeting.fileUrl);
      console.log("開始轉錄音訊:", filePath);

      const transcript = await transcribeAudio(filePath);

      if (!transcript || transcript.trim().length === 0) {
        throw new Error("音訊轉錄結果為空");
      }

      console.log("轉錄完成，長度:", transcript.length);

      // 2. 儲存逐字稿
      await prisma.meeting.update({
        where: { id: meetingId },
        data: { transcript },
      });

      // 3. 生成會議摘要
      console.log("開始生成摘要...");
      const summaryData = await generateMeetingSummary(transcript);

      // 4. 儲存摘要
      const summary = await prisma.summary.upsert({
        where: { meetingId },
        create: {
          meetingId,
          content: summaryData.content,
          decisions: summaryData.decisions,
          topics: summaryData.topics,
          actionItems: summaryData.actionItems || [],
          participants: summaryData.participants || [],
          keyQuotes: summaryData.keyQuotes || [],
          nextSteps: summaryData.nextSteps || [],
        },
        update: {
          content: summaryData.content,
          decisions: summaryData.decisions,
          topics: summaryData.topics,
          actionItems: summaryData.actionItems || [],
          participants: summaryData.participants || [],
          keyQuotes: summaryData.keyQuotes || [],
          nextSteps: summaryData.nextSteps || [],
        },
      });

      console.log("摘要已生成");

      // 5. 提取任務並自動分配
      try {
        const tasks = await extractTasksFromSummary(
          transcript,
          summaryData.content
        );

        if (tasks.length > 0) {
          // 獲取所有使用者（按優先級排序）
          const users = await prisma.user.findMany({
            orderBy: [{ priority: "desc" }, { createdAt: "asc" }],
            select: {
              id: true,
              jobTitle: true,
              priority: true,
            },
          });

          // 為每個任務分配適合的成員
          const tasksToCreate = tasks.map((task) => {
            let assigneeId: string | undefined;

            // 如果 AI 建議了職位，優先分配給該職位的成員
            if (task.suggestedJobTitle) {
              const matchingUsers = users.filter((u) =>
                u.jobTitle
                  ?.toLowerCase()
                  .includes(task.suggestedJobTitle!.toLowerCase())
              );
              if (matchingUsers.length > 0) {
                // 選擇優先級最高的
                assigneeId = matchingUsers[0].id;
              }
            }

            // 如果沒有找到匹配的職位，分配給優先級最高的成員
            if (!assigneeId && users.length > 0) {
              assigneeId = users[0].id;
            }

            return {
              meetingId,
              title: task.title,
              description: task.description,
              priority: task.priority,
              status: "TODO" as const,
              assigneeId,
            };
          });

          await prisma.task.createMany({
            data: tasksToCreate,
          });

          // 為被分配任務的成員創建通知
          const assignedUserIds = new Set(
            tasksToCreate.filter((t) => t.assigneeId).map((t) => t.assigneeId!)
          );

          if (assignedUserIds.size > 0) {
            await prisma.notification.createMany({
              data: Array.from(assignedUserIds).map((userId) => ({
                userId,
                type: "TASK_ASSIGNED" as const,
                title: "新任務已自動分配",
                message: `會議 ID「${meetingId}」已自動生成並分配任務給您`,
                referenceId: meetingId,
                referenceType: "MEETING" as const,
              })),
            });
          }

          console.log(`已自動建立並分配 ${tasks.length} 個任務`);
        }
      } catch (taskError) {
        console.error("任務提取失敗（非關鍵錯誤）:", taskError);
      }

      // 6. 更新會議狀態為完成
      await prisma.meeting.update({
        where: { id: meetingId },
        data: { status: "COMPLETED" },
      });

      // 7. 建立通知
      await prisma.notification.create({
        data: {
          userId: meeting.createdById,
          type: "MEETING_SUMMARY_READY",
          title: "會議摘要已準備好",
          message: `會議「${meeting.id}」的摘要已生成完成`,
          referenceId: meetingId,
          referenceType: "MEETING",
        },
      });

      return NextResponse.json({
        success: true,
        message: "音訊轉錄和摘要生成完成",
        data: {
          transcript: transcript.slice(0, 500) + "...", // 只回傳前 500 字
          summary: summary,
        },
      });
    } catch (processingError) {
      console.error("處理失敗:", processingError);

      // 更新狀態為失敗
      await prisma.meeting.update({
        where: { id: meetingId },
        data: { status: "FAILED" },
      });

      throw processingError;
    }
  } catch (error) {
    console.error("Transcribe error:", error);

    const errorMessage = error instanceof Error ? error.message : "轉錄失敗";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
