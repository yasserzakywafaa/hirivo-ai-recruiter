/**
 * The interview link email a candidate asks for on their application page.
 * Everything in it (sender, recipient, link) comes from the stored
 * application, never from the request.
 */
import { ObjectId } from "mongodb";

import CONFIG from "../../config";
import { DBCollectionsEnum, getDocumentFromDb } from "../../models/mongoDb";
import { Candidate, Company, Job, JobApplication, User } from "../../models/types";
import { SupportedLanguages } from "../../utils/languages";
import { findCompanyAdminUser } from "./billingService";

const load = async <T>(id: unknown, collection: DBCollectionsEnum): Promise<T | null> =>
  id && ObjectId.isValid(String(id))
    ? ((await getDocumentFromDb(new ObjectId(String(id)), collection)) as unknown as T | null)
    : null;

export const buildCandidateInterviewEmail = (
  applicationId: string,
  { job, company, candidate }: { job: Job; company: Company; candidate: Candidate },
) => {
  const interviewLanguage = job.jobParams.interviewProcess?.interviewLanguage || SupportedLanguages.en;
  return {
    candidateName: `${candidate.firstName} ${candidate.lastName}`,
    candidateEmail: candidate.email,
    jobTitle: job.jobParams.title,
    companyName: company.name,
    companyWebsite: company.website,
    interviewLanguage: interviewLanguage as SupportedLanguages,
    interviewLink: `${CONFIG.URL}/${interviewLanguage}/jobs/${company.slug}/${job.slug}/${applicationId}/interview`,
  };
};

/** Null when the application, or anything it points to, does not exist. */
export const getCandidateInterviewEmail = async (applicationId: string) => {
  const application = await load<JobApplication>(applicationId, DBCollectionsEnum.jobs_applications);
  const job = await load<Job>(application?.jobId, DBCollectionsEnum.jobs);
  const [company, candidate] = await Promise.all([
    load<Company>(job?.companyId, DBCollectionsEnum.companies),
    load<Candidate>(application?.candidateId, DBCollectionsEnum.candidates),
  ]);
  if (!job || !company || !candidate?.email) return null;
  const sender = (await findCompanyAdminUser(String(job.companyId))) as User | null;
  return sender && { sender, email: buildCandidateInterviewEmail(applicationId, { job, company, candidate }) };
};
