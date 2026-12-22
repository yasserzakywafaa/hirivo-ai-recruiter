import { Request, Response } from "express";
import {
  handleCheckCompanyHasUsers,
  handleCreateCompany,
  handleEnsureCompanyAdminsForAllCompanies,
  handleGetCompanyById,
  handleGetCompanyBySlug,
  handleGetCompanyMembers,
  handleUpdateCompany,
  handleUploadCompanyLogo,
} from "../services/companies";

import { CompanyJoinStatus } from "../models/types/company";
import { User, UserRoleEnum } from "../models/types/user";
import { findCompanyAdminUser } from "../services/interview/billingService";
import { issueAuthSession } from "../utils/authSession";
import { updateUserInDb } from "../models/mongoDb";
import CONFIG from "../config";
import { canAccessCompany } from "../middleware/companyAccess";

/** What public candidate pages need from the company admin: minutes left, Gmail on/off. */
export const toPublicCompanyAdmin = (user: Partial<User>) => ({
  _id: user._id,
  minutesCounter: user.minutesCounter ?? 0,
  subscription: user.subscription ? { maxAllowed: user.subscription.maxAllowed ?? 0 } : undefined,
  topups: (user.topups ?? []).map((topup) => ({ remainingMinutes: topup.remainingMinutes ?? 0 })),
  integrations: {
    GMAIL: {
      isConnected: !!user.integrations?.GMAIL?.isConnected,
      accountName: user.integrations?.GMAIL?.isConnected ? user.integrations.GMAIL.accountName : undefined,
    },
  },
});

const createCompany = async (req: Request, res: Response): Promise<void> => {
  const user = req.user; // From authentication middleware
  const { name, slug, mainColor, description } = req.body;
  const files = req.files as
    | { [fieldname: string]: Express.Multer.File[] }
    | undefined;
  const logoFile = files?.[CONFIG.REQUEST_FILE_NAME]?.[0];

  if (!user) {
    res.status(401).json({
      message: "❌ Unauthorized: User not found",
    });
    return;
  }

  if (logoFile) {
    // Validate file type
    const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (!allowedTypes.includes(logoFile.mimetype)) {
      res.status(400).json({
        message:
          "❌ Invalid file type. Please upload JPEG, PNG, GIF, or WebP images only.",
      });
      return;
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (logoFile.size > maxSize) {
      res.status(400).json({
        message: "❌ File size too large. Maximum size is 5MB.",
      });
      return;
    }
  }

  try {
    const result = await handleCreateCompany(
      name,
      slug,
      mainColor,
      description
    );
    const company = result.company;

    if (logoFile) {
      const logoUrl = await handleUploadCompanyLogo(company._id, logoFile);
      company.logo = logoUrl;
    }

    // Determine user role based on company creation status
    let userRole = UserRoleEnum.user; // Default role
    let joinStatus: CompanyJoinStatus;

    if (result.wasCreated) {
      // Company was just created, make this user the company admin
      userRole = UserRoleEnum.company_admin;
      joinStatus = CompanyJoinStatus.CREATED_AS_ADMIN;
    } else {
      // Company already exists, check if it has any users
      const companyHasUsers = await handleCheckCompanyHasUsers(
        company._id.toString()
      );

      if (!companyHasUsers) {
        // Company exists but has no users yet, make this user the company admin
        userRole = UserRoleEnum.company_admin;
        joinStatus = CompanyJoinStatus.JOINED_AS_ADMIN;
      } else {
        // Company has existing users, this user joins as a regular user
        userRole = UserRoleEnum.user;
        joinStatus = CompanyJoinStatus.JOINED_AS_MEMBER;
      }
    }

    // Update the user with the company ID, role, and join timestamp
    const updatedUser = await updateUserInDb(user._id.toString(), {
      companyId: company._id.toString(),
      roles: [userRole],
      companyJoinedAt: new Date(),
    });

    if (!updatedUser) {
      throw new Error("❌ Failed to fetch updated user data");
    }

    issueAuthSession(res, updatedUser as User);

    res.status(200).json({
      message: result.message,
      _id: company._id,
      name: company.name,
      slug: company.slug,
      wasCreated: result.wasCreated,
      userRole: userRole,
      joinStatus: joinStatus,
    });
  } catch (error: any) {
    console.error("❌ Failed to create/join company:", error);
    res.status(400).json({
      message: "❌ Failed to create/join company",
      error: error.message,
    });
  }
};

const getCompanyById = async (req: Request, res: Response): Promise<void> => {
  const { companyId } = req.params;

  try {
    const company = await handleGetCompanyById(companyId);

    res.status(200).json({
      message: "✅ Company fetched successfully",
      results: company,
    });
  } catch (error: any) {
    console.error("❌ Failed to get company by id:", error);
    res.status(400).json({
      message: "❌ Failed to get company by id",
      error: error.message,
    });
  }
};

const getCompanyBySlug = async (req: Request, res: Response): Promise<void> => {
  const { companySlug } = req.params;
  const company = await handleGetCompanyBySlug(companySlug);

  res.status(200).json({
    message: "✅ Company fetched successfully",
    results: company,
  });
};

const updateCompany = async (req: Request, res: Response): Promise<void> => {
  const { companyId } = req.params;
  const { logoOperation, ...updateData } = req.body;

  try {
    let shouldUpdateLogo = false;
    let logoUrl: string | null | undefined;

    // Handle logo upload if file is provided
    const files = req.files as
      | { [fieldname: string]: Express.Multer.File[] }
      | undefined;
    const logoFile = files?.[CONFIG.REQUEST_FILE_NAME]?.[0];

    if (logoOperation === "update" && logoFile) {
      // Validate file type
      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/gif",
        "image/webp",
      ];
      if (!allowedTypes.includes(logoFile.mimetype)) {
        res.status(400).json({
          message:
            "❌ Invalid file type. Please upload JPEG, PNG, GIF, or WebP images only.",
        });
        return;
      }

      // Validate file size (max 5MB)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (logoFile.size > maxSize) {
        res.status(400).json({
          message: "❌ File size too large. Maximum size is 5MB.",
        });
        return;
      }

      // Upload logo and get URL
      logoUrl = await handleUploadCompanyLogo(companyId, logoFile);
    } else if (logoOperation === "remove") {
      logoUrl = null;
      shouldUpdateLogo = true;
    }

    const finalUpdateData = shouldUpdateLogo
      ? { ...updateData, logo: logoUrl }
      : updateData;

    const updatedCompany = await handleUpdateCompany(
      companyId,
      finalUpdateData
    );

    res.status(200).json({
      message: "✅ Company updated successfully",
      results: updatedCompany,
    });
  } catch (error: any) {
    console.error("❌ Failed to update company:", error);
    res.status(400).json({
      message: "❌ Failed to update company",
      error: error.message,
    });
  }
};

const getCompanyMembers = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { companyId } = req.params;
  const members = await handleGetCompanyMembers(companyId);

  res.status(200).json({
    message: "✅ Company members fetched successfully",
    results: members,
  });
};

const ensureCompanyAdminsForAllCompanies = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    console.log("🚀 Starting company admin assignment process...");

    const results = await handleEnsureCompanyAdminsForAllCompanies();

    res.status(200).json({
      message: "✅ Company admin assignment process completed",
      results: {
        processedCompanies: results.processedCompanies,
        updatedUsers: results.updatedUsers,
        errors: results.errors,
        summary: `Processed ${results.processedCompanies} companies and updated ${results.updatedUsers} users to company_admin role.`,
      },
    });
  } catch (error: any) {
    console.error("❌ Failed to process company admin assignments:", error);
    res.status(500).json({
      message: "❌ Failed to process company admin assignments",
      error: error.message,
    });
  }
};

const getCompanyAdminUserByCompanyId = async (
  request: Request,
  response: Response
): Promise<void> => {
  const { companyId } = request.params;

  try {
    const companyAdminUser = await findCompanyAdminUser(companyId);

    if (!companyAdminUser) {
      response.status(404).json({
        message: `❌ No company admin found for company ${companyId}`,
      });
      return;
    }

    // Signed in with an expired access token (refresh still valid): 401 so the
    // client refreshes and gets the full record, not the public projection.
    if (!request.user && response.locals.staleSession) {
      response.status(401).json({ message: "Unauthorized" });
      return;
    }

    // Candidates (not signed in) only need the interview-minutes balance and
    // whether Gmail is connected; never profile, billing or integration secrets.
    const results = canAccessCompany(request.user, companyId)
      ? companyAdminUser
      : toPublicCompanyAdmin(companyAdminUser as Partial<User>);

    response.status(200).json({
      message: "✅ Company admin user fetched successfully",
      results,
    });
  } catch (error: any) {
    console.error("❌ Failed to get company admin user by company id:", error);
    response.status(400).json({
      message: "❌ Failed to get company admin user by company id",
      error: error.message,
    });
  }
};

const CompaniesController = {
  createCompany,
  getCompanyById,
  getCompanyBySlug,
  updateCompany,
  getCompanyMembers,
  ensureCompanyAdminsForAllCompanies,
  getCompanyAdminUserByCompanyId,
};

export default CompaniesController;
