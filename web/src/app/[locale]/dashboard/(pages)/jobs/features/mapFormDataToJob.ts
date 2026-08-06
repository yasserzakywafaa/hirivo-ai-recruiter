import { Job, JobStatus } from "@/src/lib/types/job";

export const mapFormDataToJob = (
  form: Job,
  userId: string,
  companyId: string,
  includedFields: Record<string, boolean>
): Job => {
  const jobParams: any = {
    interviewProcess: form.jobParams.interviewProcess,
  };

  // Only include fields that are checked
  if (includedFields.title) jobParams.title = form.jobParams.title;
  if (includedFields.description)
    jobParams.description = form.jobParams.description;
  if (includedFields.location) jobParams.location = form.jobParams.location;
  if (includedFields.timezone) jobParams.timezone = form.jobParams.timezone;
  if (includedFields.type) jobParams.type = form.jobParams.type;
  if (includedFields.salary) {
    jobParams.salary = Number(form.jobParams.salary);
    jobParams.currency = form.jobParams.currency || "USD";
  }
  if (includedFields.seniority) jobParams.seniority = form.jobParams.seniority;
  if (includedFields.urgency) jobParams.urgency = form.jobParams.urgency;

  return {
    slug: "",
    createdAt: new Date(),
    updatedAt: new Date(),
    status: JobStatus.ACTIVE,
    companyId: companyId,
    jobParams,
    candidates: [],
    interviews: [],
    applications: [],
    createdBy: userId,
    updatedBy: userId,
  };
};
