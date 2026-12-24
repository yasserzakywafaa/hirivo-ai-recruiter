"use client";

import {
  Add as AddIcon,
  Delete as DeleteIcon,
  DragIndicator as DragIcon,
} from "@mui/icons-material";
import { Box, Button, IconButton, TextField } from "@mui/material";
import {
  SortableList,
  type SortableListProps,
} from "@yasserzakywafaa/client-core/web/sortable";

import { closeRowGap } from "@yasserzakywafaa/client-core/web/motion";
import { useState } from "react";
import { useTranslations } from "next-intl";

interface Question {
  id: string;
  text: string;
}

interface InterviewQuestionsProps {
  /** In the order they are asked. */
  questions: string[];
  error?: string;
  onChange: (questions: string[]) => void;
}

const createId = () => `question-${crypto.randomUUID()}`;

/** The questions of an interview: edit, add, remove, and drag them into order. */
const InterviewQuestions = ({
  questions,
  error,
  onChange,
}: InterviewQuestionsProps) => {
  const t = useTranslations(
    "DASHBOARD.PAGES.JOBS.CREATE_JOB.FORM.INTERVIEW_PROCESS.QUESTIONS"
  );
  // The server stores plain texts. An id per question keeps focus and motion with the right one.
  const [ids, setIds] = useState<string[]>(() => questions.map(createId));
  if (ids.length !== questions.length) {
    setIds(questions.map((_, index) => ids[index] ?? createId()));
  }

  const items: Question[] = questions.map((text, index) => ({
    id: ids[index] ?? String(index),
    text,
  }));

  const update = (next: Question[]) => {
    setIds(next.map(({ id }) => id));
    onChange(next.map(({ text }) => text));
  };

  const position = (id: unknown) =>
    items.findIndex((item) => item.id === id) + 1;
  const total = items.length;

  const moveTexts: SortableListProps<Question>["accessibility"] = {
    screenReaderInstructions: { draggable: t("MOVE.INSTRUCTIONS") },
    announcements: {
      onDragStart: ({ active }) =>
        t("MOVE.LIFTED", { from: position(active.id), total }),
      onDragOver: ({ over }) =>
        over ? t("MOVE.OVER", { to: position(over.id), total }) : undefined,
      onDragEnd: ({ active, over }) =>
        t("MOVE.DROPPED", { to: position((over ?? active).id), total }),
      onDragCancel: ({ active }) =>
        t("MOVE.CANCELLED", { from: position(active.id) }),
    },
  };

  return (
    <>
      <SortableList
        items={items}
        getId={({ id }) => id}
        onReorder={update}
        dragBy="handle"
        accessibility={moveTexts}
        sx={{ display: "flex", flexDirection: "column", gap: 2 }}
        renderItem={(question, { handleProps, isLifted }) => {
          const number = position(question.id);

          return (
            <Box
              data-question
              sx={{
                display: "flex",
                gap: 0.5,
                alignItems: "flex-start",
                borderRadius: 1,
                bgcolor: isLifted ? "background.paper" : undefined,
              }}
            >
              <IconButton
                {...handleProps}
                aria-label={t("MOVE.HANDLE", { number })}
                sx={{ mt: 2, cursor: isLifted ? "grabbing" : "grab" }}
              >
                <DragIcon />
              </IconButton>
              <TextField
                required
                fullWidth
                name={`interviewProcess.questions-${number - 1}`}
                value={question.text}
                error={!!error}
                sx={{ my: 1 }}
                helperText={error ?? ""}
                label={`${t("QUESTION.LABEL")} ${number}`}
                placeholder={t("QUESTION.PLACEHOLDER")}
                slotProps={{
                  inputLabel: {
                    shrink: true,
                  },
                }}
                onChange={(event) =>
                  update(
                    items.map((item) =>
                      item.id === question.id
                        ? { ...item, text: event.target.value }
                        : item
                    )
                  )
                }
              />
              <IconButton
                color="error"
                aria-label={t("REMOVE_QUESTION", { number })}
                sx={{ mt: 2 }}
                disabled={total === 1}
                onClick={(event) =>
                  closeRowGap(
                    event.currentTarget,
                    () => update(items.filter(({ id }) => id !== question.id)),
                    ":has(> [data-question])"
                  )
                }
              >
                <DeleteIcon />
              </IconButton>
            </Box>
          );
        }}
      />

      <Button
        startIcon={<AddIcon />}
        onClick={() => update([...items, { id: createId(), text: "" }])}
        variant="outlined"
        sx={{ alignSelf: "flex-start" }}
      >
        {t("ADD_QUESTION")}
      </Button>
    </>
  );
};

export default InterviewQuestions;
