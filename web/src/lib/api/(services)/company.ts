import { Company, UpdateCompanyData } from "../../types/company";

import { ApiResponse } from "../../types/types";
import { CompanyMember } from "../../types/company";
import END_POINTS from "../../application/shared/endpoints";
import { User } from "../../types/user";
import axiosInstance from "../axiosInstance";
import { notFound } from "next/navigation";

export const getCompanyById = async (
  companyId: string
): Promise<Company | null> => {
  try {
    const response = await fetch(END_POINTS.COMPANIES.GET_BY_ID(companyId));
    if (!response.ok) {
      notFound();
    }
    const results: ApiResponse<Company> = await response.json();

    return results.results;
  } catch (error) {
    console.error(`❌ Error fetching company by id:`, error);

    return null;
  }
};

export const getCompanyBySlug = async (
  companySlug: string
): Promise<Company | null> => {
  try {
    const response = await fetch(END_POINTS.COMPANIES.GET_BY_SLUG(companySlug));
    if (!response.ok) {
      notFound();
    }
    const results: ApiResponse<Company> = await response.json();

    return results.results;
  } catch (error) {
    console.error(`❌ Error fetching company by slug:`, error);

    return null;
  }
};

export const updateCompany = async (
  companyId: string,
  updateData: UpdateCompanyData
): Promise<Company | null> => {
  try {
    const response = await axiosInstance.put<ApiResponse<Company>>(
      END_POINTS.COMPANIES.UPDATE(companyId),
      updateData
    );

    return response.data.results;
  } catch (error) {
    console.error(`❌ Error updating company:`, error);
    throw error;
  }
};

export const getCompanyMembers = async (
  companyId: string
): Promise<CompanyMember[]> => {
  try {
    const response = await axiosInstance.get<ApiResponse<CompanyMember[]>>(
      END_POINTS.COMPANIES.GET_MEMBERS(companyId)
    );

    return response.data.results;
  } catch (error) {
    console.error(`❌ Error fetching company members:`, error);
    throw error;
  }
};

export const getCompanyAdminUserByCompanyId = async (
  companyId: string
): Promise<User | null> => {
  try {
    const response = await axiosInstance.get<ApiResponse<User>>(
      END_POINTS.COMPANIES.GET_ADMIN_USER_BY_COMPANY_ID(companyId)
    );

    return response.data.results;
  } catch (error) {
    console.error(`❌ Error fetching company admin user by company id:`, error);

    return null;
  }
};
