"use client";

import { ScoreGauge } from "@yasserzakywafaa/client-core/web/motion";

interface EvaluationGaugeProps {
  /** 0-100. */
  score: number;
  label: string;
}

const getScoreColor = (score: number): string => {
  if (score >= 70) return "success.main";
  if (score >= 40) return "warning.main";
  return "error.main";
};

/** The overall score of an interview: the one big number of its page. Lists use `OverallScore`. */
const EvaluationGauge = ({ score, label }: EvaluationGaugeProps) => (
  <ScoreGauge
    value={Math.round(score || 0)}
    label={label}
    color={getScoreColor(score)}
    size={200}
    thickness={12}
  />
);

export default EvaluationGauge;
