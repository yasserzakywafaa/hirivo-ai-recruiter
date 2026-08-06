import {
  DBCollectionsEnum,
  getBulkDocumentsFromDb,
  getDocumentByFieldFromDb,
  getDocumentFromDb,
  getDocumentsByQueryFromDb,
} from "../../models/mongoDb";
import {
  GCStorageDestinationType,
  deleteFileFromGCS,
  uploadFileToGCS,
} from "../googleCloudStorage";
import {
  findOneAndUpsert,
  updateDocument,
} from "../../models/mongoDb/crudOperations";

import { CompanyMember } from "../../models/types/company";
import { ObjectId } from "mongodb";
import { User } from "../../models/types/user";
import { UserRoleEnum } from "../../models/types/user";
import { createTempFileFromBuffer } from "../../utils/fileSystem";
import path from "path";
import { updateUserInDb } from "../../models/mongoDb";

export const handleCheckCompanyHasUsers = async (
  companyId: string
): Promise<boolean> => {
  try {
    const users = await getDocumentsByQueryFromDb<User>(
      { companyId: companyId },
      DBCollectionsEnum.users
    );
    return users.length > 0;
  } catch (error) {
    console.error("❌ Error checking company users:", error);
    throw new Error("❌ Error checking company users", { cause: error });
  }
};

export const handleCreateCompany = async (
  name: string,
  slug: string,
  mainColor: string,
  description: string
) => {
  const result = await handleFindOrCreateCompany({
    name,
    slug,
    mainColor,
    description,
  });

  return {
    company: result.company,
    wasCreated: result.wasCreated,
    message: "Company created successfully",
  };
};

const handleFindOrCreateCompany = async (
  companyData: any
): Promise<{ company: any; wasCreated: boolean }> => {
  try {
    const result = await findOneAndUpsert(
      { slug: companyData.slug },
      companyData,
      DBCollectionsEnum.companies
    );

    return {
      company: result.document,
      wasCreated: result.wasCreated,
    };
  } catch (error) {
    throw new Error("❌ Error finding or creating company in DB", {
      cause: error,
    });
  }
};

export const handleGetCompanyById = async (companyId: string) => {
  try {
    const company = await getDocumentFromDb(
      new ObjectId(companyId),
      DBCollectionsEnum.companies
    );
    return company;
  } catch (error) {
    throw error;
  }
};

export const handleGetCompanyBySlug = async (companySlug: string) => {
  const company = await getDocumentByFieldFromDb(
    "slug",
    companySlug,
    DBCollectionsEnum.companies
  );
  return company;
};

export const handleUpdateCompany = async (
  companyId: string,
  updateData: any
) => {
  try {
    const result = await updateDocument(
      companyId,
      updateData,
      DBCollectionsEnum.companies
    );

    if (!result) {
      throw new Error("Company not found");
    }

    return result;
  } catch (error) {
    throw new Error("❌ Error updating company in DB", {
      cause: error,
    });
  }
};

export const handleUploadCompanyLogo = async (
  companyId: string,
  logoFile: Express.Multer.File,
  destinationType: GCStorageDestinationType = GCStorageDestinationType.COMPANY_LOGO
): Promise<string> => {
  try {
    // Get current company data to check for existing logo
    const currentCompany = await handleGetCompanyById(companyId);
    const existingLogoUrl = currentCompany?.logo;

    // Generate unique filename
    const timestamp = Date.now();
    const fileExtension = path.extname(logoFile.originalname);
    const filename = `logo-${logoFile.originalname.replace(
      fileExtension,
      ""
    )}-${companyId}-${timestamp}${fileExtension}`;

    const { tempFilePath, cleanup } = createTempFileFromBuffer(
      logoFile,
      "company-logo"
    );

    // Upload to GCS
    const logoUrl = await uploadFileToGCS({
      localFilePath: tempFilePath,
      id: companyId,
      destinationType,
      filename,
    });

    // Clean up temp file
    cleanup();

    // Update company with logo URL
    await handleUpdateCompany(companyId, { logo: logoUrl });

    // Delete old logo from GCS if it exists and is different from the new one
    if (existingLogoUrl && existingLogoUrl !== logoUrl) {
      try {
        await deleteFileFromGCS(existingLogoUrl);
        console.log(`🗑️  Old company logo deleted: ${existingLogoUrl}`);
      } catch (deleteError) {
        // Log the error but don't fail the whole operation
        console.error(
          `⚠️ Failed to delete old company logo: ${existingLogoUrl}`,
          deleteError
        );
      }
    }

    return logoUrl;
  } catch (error) {
    throw new Error("❌ Error uploading company logo", {
      cause: error,
    });
  }
};

export const handleGetCompanyMembers = async (companyId: string) => {
  const members = await getDocumentsByQueryFromDb(
    { companyId: companyId },
    DBCollectionsEnum.users
  );
  return members as CompanyMember[];
};

/**
 * Service function to ensure the first user who joined each company has company_admin role
 * This is useful for data migration or fixing existing data
 */
export const handleEnsureCompanyAdminsForAllCompanies = async (): Promise<{
  processedCompanies: number;
  updatedUsers: number;
  errors: string[];
}> => {
  const results = {
    processedCompanies: 0,
    updatedUsers: 0,
    errors: [] as string[],
  };

  try {
    console.log("🔄 Starting company admin assignment process...");

    // Get all companies
    const companies = await getBulkDocumentsFromDb(
      {},
      DBCollectionsEnum.companies
    );
    console.log(`📋 Found ${companies.length} companies to process`);

    for (const company of companies) {
      try {
        results.processedCompanies++;
        console.log(`🏢 Processing company: ${company.name} (${company._id})`);

        // Get all users for this company
        const users = await getDocumentsByQueryFromDb<User>(
          { companyId: company._id.toString() },
          DBCollectionsEnum.users
        );

        // Sort users by companyJoinedAt (oldest first) - this tracks when they actually joined the company
        users.sort((a, b) => {
          const aJoinedAt = a.companyJoinedAt
            ? new Date(a.companyJoinedAt).getTime()
            : 0;
          const bJoinedAt = b.companyJoinedAt
            ? new Date(b.companyJoinedAt).getTime()
            : 0;
          return aJoinedAt - bJoinedAt;
        });

        if (users.length === 0) {
          console.log(`⚠️  No users found for company: ${company.name}`);
          continue;
        }

        // Find the first user who joined the company (oldest)
        const firstUser = users[0];
        console.log(
          `👤 First user in ${company.name}: ${firstUser.email} (joined: ${
            firstUser.companyJoinedAt || "unknown"
          })`
        );

        // Check if this user is already a company admin
        if (firstUser.roles.includes(UserRoleEnum.company_admin)) {
          console.log(`✅ User ${firstUser.email} is already a company admin`);
          continue;
        }

        // Update the first user to be company admin
        await updateUserInDb(firstUser._id.toString(), {
          roles: [UserRoleEnum.company_admin],
        });

        results.updatedUsers++;
        console.log(
          `🎉 Updated ${firstUser.email} to company_admin for ${company.name}`
        );

        // Optional: If there are other users with company_admin role, demote them to user
        const otherAdmins = users.filter(
          (user) =>
            user._id!.toString() !== firstUser._id!.toString() &&
            user.roles.includes(UserRoleEnum.company_admin)
        );

        for (const admin of otherAdmins) {
          await updateUserInDb(admin._id!.toString(), {
            roles: [UserRoleEnum.user],
          });
          console.log(
            `⬇️  Demoted ${admin.email} from company_admin to user in ${company.name}`
          );
        }
      } catch (companyError: any) {
        const errorMsg = `Error processing company ${company.name}: ${companyError.message}`;
        console.error(`❌ ${errorMsg}`);
        results.errors.push(errorMsg);
      }
    }

    console.log("🎯 Company admin assignment process completed!");
    console.log(
      `📊 Results: ${results.processedCompanies} companies processed, ${results.updatedUsers} users updated`
    );

    if (results.errors.length > 0) {
      console.log(`⚠️  Errors encountered: ${results.errors.length}`);
      results.errors.forEach((error) => console.log(`   - ${error}`));
    }

    return results;
  } catch (error: any) {
    console.error("❌ Fatal error in company admin assignment process:", error);
    results.errors.push(`Fatal error: ${error.message}`);
    return results;
  }
};

/**
 * Migration function to set companyJoinedAt for existing users who don't have it
 * This should be run once to fix existing data
 */
export const handleMigrateCompanyJoinDates = async (): Promise<{
  processedUsers: number;
  updatedUsers: number;
  errors: string[];
}> => {
  const results = {
    processedUsers: 0,
    updatedUsers: 0,
    errors: [] as string[],
  };

  try {
    console.log("🔄 Starting company join date migration...");

    // Get all users who have a companyId but no companyJoinedAt
    const users = await getDocumentsByQueryFromDb<User>(
      {
        companyId: { $exists: true, $ne: "" },
        $or: [
          { companyJoinedAt: { $exists: false } },
          { companyJoinedAt: undefined },
        ],
      },
      DBCollectionsEnum.users
    );

    console.log(`📋 Found ${users.length} users to migrate`);

    for (const user of users) {
      try {
        results.processedUsers++;

        // Set companyJoinedAt to createdAt as fallback
        await updateUserInDb(user._id!.toString(), {
          companyJoinedAt: user.createdAt,
        });

        results.updatedUsers++;
        console.log(
          `✅ Migrated user ${user.email} - set companyJoinedAt to ${user.createdAt}`
        );
      } catch (userError: any) {
        const errorMsg = `Error migrating user ${user.email}: ${userError.message}`;
        console.error(`❌ ${errorMsg}`);
        results.errors.push(errorMsg);
      }
    }

    console.log("🎯 Company join date migration completed!");
    console.log(
      `📊 Results: ${results.processedUsers} users processed, ${results.updatedUsers} users updated`
    );

    if (results.errors.length > 0) {
      console.log(`⚠️  Errors encountered: ${results.errors.length}`);
      results.errors.forEach((error) => console.log(`   - ${error}`));
    }

    return results;
  } catch (error: any) {
    console.error("❌ Fatal error in company join date migration:", error);
    results.errors.push(`Fatal error: ${error.message}`);
    return results;
  }
};
