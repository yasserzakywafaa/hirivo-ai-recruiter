import { User, UserName, UserRoleEnum } from "./user";

export interface Company {
  _id: string;
  name: string;
  slug: string;
  logo?: string;
  description?: string;
  website?: string;
  mainColor: string;
  createdAt: Date;
  members?: CompanyMember[];
}

export interface CompanyMember extends Partial<User> {
  _id: string;
  name: UserName;
  email: string;
  roles: UserRoleEnum[];
  picture: string;
  companyJoinedAt: Date;
}

export interface CreateCompanyData {
  name: string;
  slug: string;
  logo?: File;
  mainColor: string;
  description?: string;
  website?: string;
}

export interface UpdateCompanyData {
  name?: string;
  slug?: string;
  logo?: File;
  mainColor: string;
  description?: string;
  website?: string;
}
export enum CompanyJoinStatus {
  CREATED_AS_ADMIN = "CREATED_AS_ADMIN",
  JOINED_AS_ADMIN = "JOINED_AS_ADMIN",
  JOINED_AS_MEMBER = "JOINED_AS_MEMBER",
}

export interface CreateCompanyResponse {
  message: string;
  _id: string;
  name: string;
  slug: string;
  wasCreated: boolean;
  userRole: UserRoleEnum;
  joinStatus: CompanyJoinStatus;
}
