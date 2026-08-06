import { DBCollectionsEnum, getDocumentFromDb } from "../../models/mongoDb";

import { ObjectId } from "mongodb";
import { SessionInterview } from "./interviewService";
import { updateDocument } from "../../models/mongoDb/crudOperations";

export interface CallDurationData {
  startTime?: Date;
  endTime?: Date;
  durationSeconds?: number;
  durationMinutes?: number;
  isCompleted: boolean;
}

export interface CallDurationUpdate {
  startTime?: Date;
  endTime?: Date;
  durationSeconds?: number;
  durationMinutes?: number;
  isCompleted?: boolean;
}

export const handleCalculateDuration = (
  startTime: Date,
  endTime: Date
): {
  durationSeconds: number;
  durationMinutes: number;
} => {
  const durationMs = endTime.getTime() - startTime.getTime();
  const durationSeconds = Math.floor(durationMs / 1000);
  const durationMinutes = Math.ceil(durationSeconds / 60);

  return { durationSeconds, durationMinutes };
};

export const handleCallStart = async (
  interviewId: string,
  timestamp: string,
  jobApplicationId?: string
): Promise<void> => {
  try {
    const startTime = new Date(timestamp);

    await updateDocument(
      interviewId,
      {
        "videoInterview.conversation.startTime": startTime,
        "videoInterview.conversation.isCompleted": false,
      },
      DBCollectionsEnum.interviews
    );

    if (jobApplicationId) {
      await updateDocument(
        jobApplicationId,
        {
          interviewId,
        },
        DBCollectionsEnum.jobs_applications
      );
    }

    console.log(
      `⏱️ Call started for interview ${interviewId} at ${startTime.toISOString()}`
    );
  } catch (error) {
    console.error(
      `❌ Error updating call start time for interview ${interviewId}:`,
      error
    );
    throw error;
  }
};

export const handleCallEnd = async (
  interviewId: string,
  timestamp: string
): Promise<CallDurationData | null> => {
  try {
    const endTime = new Date(timestamp);

    // Get the current session to access start time
    const session = (await getDocumentFromDb(
      new ObjectId(interviewId),
      DBCollectionsEnum.interviews
    )) as SessionInterview | null;

    if (!session) {
      console.error(`❌ Session not found for interview ${interviewId}`);
      return null;
    }

    const startTime = session.videoInterview.conversation.startTime;

    if (!startTime) {
      console.warn(
        `⚠️ No start time found for interview ${interviewId}, cannot calculate duration`
      );

      // Still update the end time and mark as completed
      await updateDocument(
        interviewId,
        {
          "videoInterview.conversation.endTime": endTime,
          "videoInterview.conversation.isCompleted": true,
          "videoInterview.isCompleted": true,
          "videoInterview.conversation.status": "ended",
        },
        DBCollectionsEnum.interviews
      );

      return {
        endTime,
        isCompleted: true,
      };
    }

    const { durationSeconds, durationMinutes } = handleCalculateDuration(
      startTime,
      endTime
    );

    const updateData = {
      "videoInterview.conversation.endTime": endTime,
      "videoInterview.conversation.durationSeconds": durationSeconds,
      "videoInterview.conversation.durationMinutes": durationMinutes,
      "videoInterview.conversation.isCompleted": true,
      "videoInterview.isCompleted": true,
      "videoInterview.conversation.status": "ended",
    };

    await updateDocument(interviewId, updateData, DBCollectionsEnum.interviews);

    console.log(
      `⏱️ Call ended for interview ${interviewId} at ${endTime.toISOString()}. Duration: ${durationMinutes} minutes (${durationSeconds} seconds)`
    );

    return {
      startTime,
      endTime,
      durationSeconds,
      durationMinutes,
      isCompleted: true,
    };
  } catch (error) {
    console.error(
      `❌ Error updating call end time for interview ${interviewId}:`,
      error
    );
    throw error;
  }
};

export const handleGetCallDuration = async (
  interviewId: string
): Promise<CallDurationData | null> => {
  try {
    const session = (await getDocumentFromDb(
      new ObjectId(interviewId),
      DBCollectionsEnum.interviews
    )) as SessionInterview | null;

    if (!session) {
      return null;
    }

    const conversation = session.videoInterview.conversation;

    return {
      startTime: conversation.startTime,
      endTime: conversation.endTime,
      durationSeconds: conversation.durationSeconds,
      durationMinutes: conversation.durationMinutes,
      isCompleted: conversation.isCompleted || false,
    };
  } catch (error) {
    console.error(
      `❌ Error getting call duration for interview ${interviewId}:`,
      error
    );
    throw error;
  }
};

export const handleUpdateCallDuration = async (
  interviewId: string
): Promise<CallDurationData | null> => {
  try {
    const session = (await getDocumentFromDb(
      new ObjectId(interviewId),
      DBCollectionsEnum.interviews
    )) as SessionInterview | null;

    if (!session) {
      return null;
    }

    const conversation = session.videoInterview.conversation;
    const startTime = conversation.startTime;

    if (!startTime) {
      console.warn(`⚠️ No start time found for interview ${interviewId}`);
      return null;
    }

    const endTime = new Date();
    const { durationSeconds, durationMinutes } = handleCalculateDuration(
      startTime,
      endTime
    );

    // Update the duration without marking as completed
    await updateDocument(
      interviewId,
      {
        "videoInterview.conversation.durationSeconds": durationSeconds,
        "videoInterview.conversation.durationMinutes": durationMinutes,
      },
      DBCollectionsEnum.interviews
    );

    return {
      startTime,
      endTime,
      durationSeconds,
      durationMinutes,
      isCompleted: false,
    };
  } catch (error) {
    console.error(
      `❌ Error updating call duration for interview ${interviewId}:`,
      error
    );
    throw error;
  }
};
