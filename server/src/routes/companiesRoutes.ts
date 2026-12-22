import CONFIG from "../config";
import CompaniesController from "../controllers/CompaniesController";
import END_POINTS from "../models/endpoints";
import { Router } from "express";
import { authenticateToken } from "../middleware/authMiddleware";
import { requireSameCompany } from "../middleware/roleAuthMiddleware";
import { optionalAuth } from "../middleware/companyAccess";
import { upload } from "../middleware/fileUploadMiddleware";

const companiesRouter = Router();

companiesRouter.post(
  END_POINTS.COMPANIES.CREATE,
  authenticateToken,
  upload.fields([{ name: CONFIG.REQUEST_FILE_NAME, maxCount: 1 }]),
  CompaniesController.createCompany
);

companiesRouter.get(
  END_POINTS.COMPANIES.GET_BY_ID(":companyId"),
  CompaniesController.getCompanyById
);

companiesRouter.get(
  END_POINTS.COMPANIES.GET_BY_SLUG(":companySlug"),
  CompaniesController.getCompanyBySlug
);

companiesRouter.get(
  END_POINTS.COMPANIES.GET_ADMIN_USER_BY_COMPANY_ID(":companyId"),
  optionalAuth,
  CompaniesController.getCompanyAdminUserByCompanyId
);

companiesRouter.put(
  END_POINTS.COMPANIES.UPDATE(":companyId"),
  authenticateToken,
  requireSameCompany,
  upload.fields([{ name: CONFIG.REQUEST_FILE_NAME, maxCount: 1 }]),
  CompaniesController.updateCompany
);

companiesRouter.get(
  END_POINTS.COMPANIES.GET_MEMBERS(":companyId"),
  authenticateToken,
  requireSameCompany,
  CompaniesController.getCompanyMembers
);

// companiesRouter.delete(
//   END_POINTS.COMPANIES.DELETE(":companyId"),
//   authenticateToken,
//   requireSameCompany,
//   requireCompanyAdmin,
//   CompaniesController.deleteCompany
// );

export default companiesRouter;
