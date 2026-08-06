import { NextFunction, Request, Response } from "express";
import {
  handleDeleteCandidate,
  handleFetchAllCandidates,
  handleFetchCandidateJobApplications,
  handleFetchCandidatesByCompanyId,
  handleFetchCandidatesByCompanyIdWithJobDetails,
  handleGetCandidateById,
} from "../services/candidates/candidateService";

const getAllCandidates = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  console.log(`ℹ️  Fetching all candidates from database.`);

  try {
    const pageNumber = parseInt(request.query.pageNumber as string) || 1;
    const pageSize = parseInt(request.query.pageSize as string) || 20;

    const candidates = await handleFetchAllCandidates(pageNumber, pageSize);

    if (candidates && candidates.results.length > 0) {
      response.status(200).json(candidates);
    } else {
      response.status(200).json({
        results: [],
        paging: { pageNumber, pageSize, totalCount: 0, totalPagesCount: 0 },
      });
    }
  } catch (error: any) {
    next({
      message: `❌ Failed to get all candidates:>>> ${error.message}`,
      name: error.name,
    });
  }
};

const getCandidatesByCompanyId = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  console.log(`ℹ️  Fetching candidates by company ID from database.`);

  try {
    const { companyId } = request.params;

    const pageNumber = parseInt(request.query.pageNumber as string) || 1;
    const pageSize = parseInt(request.query.pageSize as string) || 20;
    const hasActiveFilters: boolean = request.query.hasActiveFilters === "true";
    const filters = JSON.parse((request.query.filters as string) || "{}");

    if (!companyId) {
      response.status(400).json({
        success: false,
        message: "Company ID is required",
      });
      return;
    }

    const result = await handleFetchCandidatesByCompanyId(
      companyId,
      hasActiveFilters,
      filters,
      pageNumber,
      pageSize
    );

    response.status(200).json({
      success: true,
      results: result.results,
      paging: result.paging,
    });
  } catch (error: any) {
    next({
      message: `❌ Failed to fetch candidates by company ID:>>> ${error.message}`,
      name: error.name,
    });
  }
};

const getCandidatesByCompanyIdWithJobDetails = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  console.log(`ℹ️  Fetching candidates by company ID from database.`);

  try {
    const { companyId } = request.params;

    const pageNumber = parseInt(request.query.pageNumber as string) || 1;
    const pageSize = parseInt(request.query.pageSize as string) || 20;
    const hasActiveFilters: boolean = request.query.hasActiveFilters === "true";
    const filters = JSON.parse((request.query.filters as string) || "{}");

    if (!companyId) {
      response.status(400).json({
        success: false,
        message: "Company ID is required",
      });
      return;
    }

    const result = await handleFetchCandidatesByCompanyIdWithJobDetails(
      companyId,
      hasActiveFilters,
      filters,
      pageNumber,
      pageSize
    );

    response.status(200).json({
      message: "✅ Candidates fetched successfully with job details",
      results: result.results,
      paging: result.paging,
    });
  } catch (error: any) {
    next({
      message: `❌ Failed to fetch candidates by company ID:>>> ${error.message}`,
      name: error.name,
    });
  }
};

const getCandidateById = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  console.log(`ℹ️  Fetching candidate by ID from database.`);

  try {
    const { candidateId } = request.params;
    const candidate = await handleGetCandidateById(candidateId);

    response.status(200).json({
      message: `✅ Candidate fetched successfully!`,
      results: candidate,
    });
  } catch (error: any) {
    next({
      message: `❌ Failed to fetch candidate job applications:>>> ${error.message}`,
      name: error.name,
    });
  }
};

const getCandidateJobApplications = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  console.log(`ℹ️  Fetching candidate job applications from database.`);

  try {
    const { candidateId } = request.params;

    const jobApplications = await handleFetchCandidateJobApplications(
      candidateId
    );

    response.status(200).json({
      message: "✅ Candidate job applications fetched successfully",
      results: jobApplications,
    });
  } catch (error: any) {
    console.error("❌ Error fetching candidate job applications:", {
      message: error.message,
      name: error.name,
    });
    response.status(500).json({
      success: false,
      message: "Failed to fetch candidate job applications",
      error: error.message,
    });
  }
};

const deleteCandidate = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  console.log(`ℹ️  Deleting candidate from database.`);

  try {
    const { candidateId } = request.params;

    if (!candidateId) {
      response.status(400).json({
        success: false,
        message: "Candidate ID is required",
      });
      return;
    }

    await handleDeleteCandidate(candidateId);

    response.status(200).json({
      success: true,
      message: "🗑️  Candidate deleted successfully",
    });
  } catch (error: any) {
    next({
      message: `❌ Failed to delete candidate:>>> ${error.message}`,
      name: error.name,
    });
  }
};

const downloadResume = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  console.log(`ℹ️  Downloading resume for candidate.`);

  try {
    const { candidateId } = request.params;

    if (!candidateId) {
      response.status(400).json({
        success: false,
        message: "Candidate ID is required",
      });
      return;
    }

    const candidate = await handleGetCandidateById(candidateId);

    if (!candidate?.candidateResume?.resumeUrl) {
      response.status(404).json({
        success: false,
        message: "Resume not found for this candidate",
      });
      return;
    }

    // Fetch the file from Google Cloud Storage
    const fileResponse = await fetch(candidate.candidateResume.resumeUrl);

    if (!fileResponse.ok) {
      response.status(404).json({
        success: false,
        message: "Resume not found for this candidate",
      });
      return;
    }

    // Get the file buffer
    const arrayBuffer = await fileResponse.arrayBuffer();
    const fileBuffer = Buffer.from(arrayBuffer);

    // Determine the file extension and content type
    const filename =
      candidate.candidateResume.resumeOriginalName || "resume.pdf";

    // Sanitize the filename to remove invalid characters
    const sanitizeFilename = (name: string) => {
      return name
        .replace(/[^\w\s.-]/g, "") // Remove special characters except letters, numbers, spaces, dots, and hyphens
        .replace(/\s+/g, "_") // Replace spaces with underscores
        .trim();
    };
    const cleanFirstName = sanitizeFilename(candidate.firstName || "");
    const cleanLastName = sanitizeFilename(candidate.lastName || "");
    const cleanOriginalName = sanitizeFilename(filename);
    const cleanFilename = `${cleanFirstName}-${cleanLastName}__${cleanOriginalName}`;

    // Set headers for file download
    response.setHeader(
      "Content-Disposition",
      `attachment; filename="${cleanFilename}"`
    );
    response.setHeader("Content-Type", "application/octet-stream");
    response.setHeader("Content-Length", fileBuffer.length);

    // Send the file
    response.send(fileBuffer);
  } catch (error: any) {
    console.error("❌ Error downloading resume:", {
      message: error.message,
      name: error.name,
    });
    response.status(500).json({
      success: false,
      message: "Failed to download resume",
      error: error.message,
    });
  }
};

const CandidatesController = {
  getAllCandidates,
  getCandidatesByCompanyId,
  getCandidatesByCompanyIdWithJobDetails,
  getCandidateJobApplications,
  deleteCandidate,
  getCandidateById,
  downloadResume,
};

export default CandidatesController;
