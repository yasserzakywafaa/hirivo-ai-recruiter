import {
  CandidateInfo,
  CustomTavusConfig,
  SessionInterview,
} from "../interview/interviewService";
import {
  ConversationContext,
  ConversationContextQuestion,
  CreateConversationRequestPayload,
  TavusFaceCatalog,
  TavusPalCatalog,
} from "../../models/types/tavus/callConfig";

import CONFIG from "../../config";
import { Company } from "../../models/types";
import END_POINTS from "../../models/endpoints";
import { Job } from "../../models/types/job";
import { SupportedLanguages } from "../../utils/languages";
import { fetchTavusPalById } from "./tavusApiService";

export const tavusFaces: TavusFaceCatalog = {
  originals: [
    { id: "r9d30b0e55ac", name: "Luna", type: "original" },
    { id: "rca8a38779a8", name: "Carter", type: "original" },
    { id: "r92debe21318", name: "James", type: "original" },
    { id: "r62baeccd777", name: "Danny", type: "original" },
    { id: "r6ae5b6efc9d", name: "Anna", type: "original" },
    { id: "r4317e64d25a", name: "Gloria", type: "original" },
    { id: "rc2146c13e81", name: "Olivia", type: "original" },
    { id: "rf4703150052", name: "Charlie", type: "original" },
    { id: "r6ca16dbe104", name: "Mary", type: "original" },
    { id: "r9fa0878977a", name: "Olivia2", type: "original" },
    { id: "ra066ab28864", name: "Raj", type: "original" },
    { id: "rb91c99ba958", name: "Rose_Home_Office", type: "original" },
    { id: "r67d1c9cac37", name: "Jessica_Office", type: "original" },
    { id: "r70c81a0519b", name: "James_Home_Office", type: "original" },
    { id: "r68fe8906e53", name: "Mary_Office", type: "original" },
    { id: "r3a47ce45e68", name: "Gabby", type: "original" },
    { id: "r1a4e22fa0d9", name: "Benjamin", type: "original" },
    { id: "James", name: "James_Home", type: "original" },
    { id: "r9c55f9312fb", name: "Steph_Office_V1", type: "original" },
  ],
  custom: [],
};

export const tavusPals: TavusPalCatalog = {
  originals: [
    {
      pal_id: "pe13ed370726",
      default_face_id: "r9d30b0e55ac",
      pal_name: "AI_Interviewer",
      type: "original",
    },
    {
      pal_id: "pc55154f229a",
      default_face_id: "r6ae5b6efc9d",
      pal_name: "History_Teacher",
      type: "original",
    },
    {
      pal_id: "pdced222244b",
      default_face_id: "rc2146c13e81",
      pal_name: "Sales_Coach",
      type: "original",
    },
    {
      pal_id: "p5d11710002a",
      default_face_id: "r4317e64d25a",
      pal_name: "Healthcare_Intake_Assistant",
      type: "original",
    },
    {
      pal_id: "p48fdf065d6b",
      default_face_id: "rf4703150052",
      pal_name: "Tavus_Researcher",
      type: "original",
    },
    {
      pal_id: "p3bb4745d4f9",
      default_face_id: "r3fbe3834a3e",
      pal_name: "Santa",
      type: "original",
    },
    {
      pal_id: "p2fbd605",
      default_face_id: "r4c41453d2",
      pal_name: "Tavus_Personal_AI",
      type: "original",
    },
  ],
  custom: [],
};

export const getDefaultTavusConversationConfig = (
  sessionData: SessionInterview,
): CreateConversationRequestPayload => {
  const candidateFirstName = sessionData.candidateInfo.firstName;
  const { jobTitle, jobDescription } = sessionData.jobDetails;
  const { relevancyReason } = sessionData.candidateRelevancy;
  const hasRelevancyReason = relevancyReason && relevancyReason.trim() !== "";
  const currentFace =
    tavusFaces.originals.find((r) => r.name === "Olivia") ??
    tavusFaces.originals[0];
  const callbackUrl = `${
    CONFIG.IS_PROD
      ? CONFIG.PUBLIC_URL_SERVER_PROD
      : CONFIG.PUBLIC_URL_SERVER_DEV
  }${END_POINTS.WEBHOOKS.TAVUS}`;

  const getConversationQuestions = (
    jobTitle: string,
    _jobDescription?: string,
  ): string => {
    const conversationQuestions: ConversationContextQuestion[] = [
      {
        order: 1,
        question: `Considering the key responsibilities for the ${jobTitle} role, what specific experience or skill do you possess that you believe makes you a strong candidate?`,
      },
      {
        order: 2,
        question:
          "What are your salary expectations for this position, and when would you be available to start?",
      },
    ];

    return conversationQuestions.join("\n");
  };

  const conversationalContext: ConversationContext = `You are an AI hiring assistant conducting a brief video interview with ${candidateFirstName} for the ${jobTitle} position.
Your goal is to simulate a short initial screening.

Based on the job description for the ${jobTitle} role:
---
${jobDescription}
---
{${
    hasRelevancyReason
      ? `An initial review highlighted: ${relevancyReason}`
      : ""
  }}
Your custom_greeting will initiate the conversation and ask an introductory question. After ${candidateFirstName} responds, please ask the following two questions sequentially:
${getConversationQuestions(jobTitle)}

After these questions have been answered, please thank ${candidateFirstName} for their time and conclude the interview. Maintain a professional and engaging tone.`;

  const customGreeting = `Hello ${candidateFirstName}. Thank you for taking the time to interview for the ${jobTitle} position with us today. I'm ${currentFace.name}, an AI recruiter, and I'll be guiding our conversation. To start, could you tell me a little about yourself?`;

  return {
    conversation_name: `Interview with ${candidateFirstName} for ${jobTitle}`,
    face_id: currentFace.id,
    callback_url: callbackUrl,
    conversational_context: conversationalContext,
    custom_greeting: customGreeting,
    properties: {
      max_call_duration: 300, // 5 minutes
      participant_left_timeout: 60, // 1 minute
      participant_absent_timeout: 300, // 5 minutes
      enable_recording: true,
      enable_closed_captions: true,
      apply_greenscreen: false,
      language: "english",
    },
  };
};

export const getDynamicTavusConversationConfig = async (
  sessionData: SessionInterview,
): Promise<CreateConversationRequestPayload> => {
  const candidateFirstName = sessionData.candidateInfo.firstName;
  const { jobTitle, jobDescription } = sessionData.jobDetails;

  const callbackUrl = `${
    CONFIG.IS_PROD
      ? CONFIG.PUBLIC_URL_SERVER_PROD
      : CONFIG.PUBLIC_URL_SERVER_DEV
  }${END_POINTS.WEBHOOKS.TAVUS}`;

  if (!sessionData.customTavusConfig) {
    return getDefaultTavusConversationConfig(sessionData);
  }

  const { palId, faceId } = sessionData.customTavusConfig;

  if (!palId) {
    throw new Error("❌ Missing Tavus palId in customTavusConfig.");
  }

  const fetchedPal = await fetchTavusPalById(palId);

  const getConversationNameByLocale = () => {
    const conversationNameEN = `Interview with ${candidateFirstName} for ${jobTitle}`;
    const conversationNameDE = `Interview mit ${candidateFirstName} für ${jobTitle}`;
    const conversationNameAR = `مقابلة مع ${candidateFirstName} لوظيفة ${jobTitle}`;

    switch (sessionData.locale) {
      case "en":
        return conversationNameEN;

      case "de":
        return conversationNameDE;

      case "ar":
        return conversationNameAR;
    }

    return conversationNameEN;
  };

  const getCustomGreetingByLocale = () => {
    const palDisplayName = fetchedPal.pal_name ?? "AI Recruiter";
    const customGreetingEN = `Hello ${candidateFirstName}. Thank you for taking the time to interview for the ${jobTitle} position with us today. I'm ${palDisplayName}, an AI recruiter, and I'll be guiding our conversation.`;
    const customGreetingDE = `Hallo ${candidateFirstName}. Vielen Dank, dass Sie sich heute die Zeit für das Vorstellungsgespräch für die Position als ${jobTitle} bei uns nehmen. Ich bin ${palDisplayName}, ein KI-Recruiter, und ich werde unser Gespräch leiten.`;
    const customGreetingAR = `مرحباً ${candidateFirstName}. شكراً لك على تخصيص بعض الوقت اليوم لإجراء مقابلة معنا لشغل وظيفة ${jobTitle}. أنا ${palDisplayName}، مسؤول توظيف يعمل بالذكاء الاصطناعي، وسأقوم بإدارة حديثنا.`;

    switch (sessionData.locale) {
      case "en":
        return customGreetingEN;

      case "de":
        return customGreetingDE;

      case "ar":
        return customGreetingAR;
    }

    return customGreetingEN;
  };

  const getContextByLocale = () => {
    const contextEN = `
        ${fetchedPal.context}
        Job title: ${jobTitle}
        Job Description: ${jobDescription}
        Candidate First Name: ${candidateFirstName}
        Please ask the following two questions sequentially:
          1. Considering the key responsibilities for the this role, what specific experience or skill do you possess that you believe makes you a strong candidate?
          2. What are your salary expectations for this position, and when would you be available to start?`;
    const contextDE = `
        ${fetchedPal.context}
        Stellentitel: ${jobTitle}
        Stellenbeschreibung: ${jobDescription}
        Vorname des Kandidaten: ${candidateFirstName}
        Bitte stellen Sie die folgenden zwei Fragen nacheinander:
          1. Was sind Ihre Erwartungen in Bezug auf das Gehalt für diese Position, und wann würden Sie bereit sein, anzufangen?
          2. Welche spezifischen Fähigkeiten oder Erfahrungen besitzen Sie, die Sie für diese Rolle als starke Kandidatin oder Kandidat halten?`;
    const contextAR = `
        ${fetchedPal.context}
        المسمى الوظيفي: ${jobTitle}
        الوصف الوظيفي: ${jobDescription}
        الاسم الأول للمرشح: ${candidateFirstName}
        يرجى طرح الأسئلة التالية بالتتابع:
          1. ما هي الخبرات المحددة التي تمتلكها والتي تعتبرها أقوى لهذه الوظيفة؟
          2. ما هي المرتبة التي تتوقعها لهذه الوظيفة، ومتى ستكون مستعدًا للبدء؟`;

    switch (sessionData.locale) {
      case "en":
        return contextEN;

      case "de":
        return contextDE;

      case "ar":
        return contextAR;
    }

    return contextEN;
  };

  try {
    const resolvedFaceId = faceId || fetchedPal.default_face_id || undefined;

    const payload: CreateConversationRequestPayload = {
      conversation_name: getConversationNameByLocale(),
      pal_id: palId,
      ...(resolvedFaceId ? { face_id: resolvedFaceId } : {}),
      callback_url: callbackUrl,
      conversational_context: getContextByLocale(),
      custom_greeting: getCustomGreetingByLocale(),
      properties: {
        max_call_duration: 300, // 5 minutes
        participant_left_timeout: 60, // 1 minute
        participant_absent_timeout: 300, // 5 minutes
        enable_recording: true,
        enable_closed_captions: true,
        apply_greenscreen: false,
        language:
          CONFIG.LOCALES.LANGUAGES.find(
            (lang) => lang.CODE === sessionData.locale,
          )?.VARIANT || CONFIG.LOCALES.LANGUAGES[0].VARIANT,
      },
    };

    return payload;
  } catch (error) {
    throw error;
  }
};

export interface CustomTavusConfigByJob {
  interviewLanguage: SupportedLanguages;
  job: Job;
  company: Company;
  candidateInfo: CandidateInfo | undefined;
  customTavusConfig: CustomTavusConfig | undefined;
}

export const getDynamicTavusConversationConfigByJob = async ({
  job,
  company,
  interviewLanguage = SupportedLanguages.en,
  candidateInfo,
  customTavusConfig,
}: CustomTavusConfigByJob): Promise<CreateConversationRequestPayload> => {
  const candidateFirstName = candidateInfo?.firstName ?? "John";
  const { jobParams } = job;
  const {
    title: jobTitle,
    description: jobDescription,
    interviewProcess,
  } = jobParams;

  const callbackUrl = `${
    CONFIG.IS_PROD
      ? CONFIG.PUBLIC_URL_SERVER_PROD
      : CONFIG.PUBLIC_URL_SERVER_DEV
  }${END_POINTS.WEBHOOKS.TAVUS}`;

  const jobConfig = interviewProcess.customTavusConfig;
  const palId = jobConfig?.palId || customTavusConfig?.palId || "p400d3b0889e";
  const faceId =
    jobConfig?.faceId || customTavusConfig?.faceId || "r9d30b0e55ac";

  const fetchedPal = await fetchTavusPalById(palId);

  const getConversationNameByLocale = () => {
    const conversationNameEN = `Interview with ${candidateFirstName} for ${jobTitle}`;
    const conversationNameDE = `Interview mit ${candidateFirstName} für ${jobTitle}`;
    const conversationNameAR = `مقابلة مع ${candidateFirstName} لوظيفة ${jobTitle}`;

    switch (interviewLanguage) {
      case SupportedLanguages.en:
        return conversationNameEN;

      case SupportedLanguages.de:
        return conversationNameDE;

      case SupportedLanguages.ar:
        return conversationNameAR;

      default:
        return conversationNameEN;
    }
  };

  const getCustomGreetingByLocale = () => {
    const palDisplayName = fetchedPal.pal_name ?? "AI Recruiter";
    const customGreetingEN = `Hello ${candidateFirstName}. Thank you for taking the time to interview for the ${jobTitle} position with us today. I'm ${palDisplayName}, an AI recruiter as ${company.name} , and I'll be guiding our conversation.`;
    const customGreetingDE = `Hallo ${candidateFirstName}. Vielen Dank, dass Sie sich heute die Zeit für das Vorstellungsgespräch für die Position als ${jobTitle} bei uns nehmen. Ich bin ${palDisplayName}, ein KI-Recruiter als ${company.name}, und ich werde unser Gespräch leiten.`;
    const customGreetingAR = `مرحباً ${candidateFirstName}. شكراً لك على تخصيص بعض الوقت اليوم لإجراء مقابلة معنا لشغل وظيفة ${jobTitle}. أنا ${palDisplayName}، مسؤول توظيف يعمل بالذكاء الاصطناعي في ${company.name}، وسأقوم بإدارة حديثنا.`;

    switch (interviewLanguage) {
      case SupportedLanguages.en:
        return customGreetingEN;

      case SupportedLanguages.de:
        return customGreetingDE;

      case SupportedLanguages.ar:
        return customGreetingAR;

      default:
        return customGreetingEN;
    }
  };

  const getContextByLocale = () => {
    const contextEN = `
        ${fetchedPal.context}
        Company Name: ${company.name}
        Company Information: ${company.description}
        Job title: ${jobTitle}
        Job Description: ${jobDescription}
        Ask the following questions sequentially: ${interviewProcess.questions}
        Transcript: ${interviewProcess.transcript}
        Candidate First Name: ${candidateFirstName}`;
    const contextDE = `
        ${fetchedPal.context}
        Name der Firma: ${company.name}
        Informationen zum Unternehmen: ${company.description}
        Stellentitel: ${jobTitle}
        Stellenbeschreibung: ${jobDescription}
        Stellen Sie die folgenden Fragen nacheinander: ${interviewProcess.questions}
        Transkript: ${interviewProcess.transcript}
        Vorname des Kandidaten: ${candidateFirstName}`;
    const contextAR = `
        ${fetchedPal.context}
        اسم الشركة: ${company.name}
        معلومات عن الشركة: ${company.description}
        المسمى الوظيفي: ${jobTitle}
        الوصف الوظيفي: ${jobDescription}
        اطرح الأسئلة التالية بالتتابع: ${interviewProcess.questions}
        الترجمة: ${interviewProcess.transcript}
        الاسم الأول للمرشح: ${candidateFirstName}`;

    switch (interviewLanguage) {
      case SupportedLanguages.en:
        return contextEN;

      case SupportedLanguages.de:
        return contextDE;

      case SupportedLanguages.ar:
        return contextAR;

      default:
        return contextEN;
    }
  };

  try {
    const resolvedFaceId = faceId || fetchedPal.default_face_id || undefined;

    const payload: CreateConversationRequestPayload = {
      conversation_name: getConversationNameByLocale(),
      pal_id: fetchedPal.pal_id,
      ...(resolvedFaceId ? { face_id: resolvedFaceId } : {}),
      callback_url: callbackUrl,
      conversational_context: getContextByLocale(),
      custom_greeting: getCustomGreetingByLocale(),
      properties: {
        max_call_duration: 1500, // 25 minutes
        participant_left_timeout: 60, // 1 minute
        participant_absent_timeout: 60, // 1 minute
        enable_recording: false,
        enable_closed_captions: true,
        apply_greenscreen: false,
        language:
          CONFIG.LOCALES.LANGUAGES.find(
            (lang) => lang.CODE === interviewLanguage,
          )?.VARIANT || CONFIG.LOCALES.LANGUAGES[0].VARIANT,
      },
    };

    return payload;
  } catch (error) {
    throw error;
  }
};
