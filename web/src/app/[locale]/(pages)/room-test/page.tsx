"use client";

import { Box } from "@mui/material";
import VideoInterviewDialog from "../demo/features/VideoInterviewDialog";

export default function RoomTestPage() {
  return (
    <Box sx={{ mt: { xs: "0", sm: "5rem", md: "5rem" } }}>
      <VideoInterviewDialog
        isOpen={true}
        isCompleted={false}
        interviewId="68c0272421f0cd7f66f8fc94"
        conversation={{
          conversationId: "68c0272421f0cd7f66f8fc94",
          conversationUrl: "https://tavus.daily.co/c74f669bbcb3b4ec",
          status: "active",
          callbackUrl: "https://tavus.daily.co/c74f669bbcb3b4ec",
          createdAt: new Date().toISOString(),
          conversationName: "Test Conversation",
        }}
        candidateInfo={{
          firstName: "John",
          lastName: "Doe",
          resumeParsedText: "Test Resume",
          resume: "https://tavus.daily.co/c74f669bbcb3b4ec",
        }}
        handleEndConversation={async (conversationId: string) => {}}
        setIsVideoDialogOpen={() => {}}
      />
    </Box>
  );
}
