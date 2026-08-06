import { User, UserName, UserRoleEnum } from "./user";

import { ObjectId } from "mongodb";

export interface Company {
  _id: string;
  name: string;
  slug: string;
  logo?: string;
  mainColor: string;
  description?: string;
  website?: string;
  createdAt: Date;
  members?: CompanyMember[];
}

export interface CompanyMember extends Partial<User> {
  _id: ObjectId;
  name: UserName;
  email: string;
  roles: UserRoleEnum[];
  picture: string;
}

export interface CreateCompanyData {
  name: string;
  slug: string;
  logo?: File;
  mainColor: string;
  description?: string;
  website?: string;
}

export interface CreateCompanyResponse {
  message: string;
  _id: string;
  name: string;
  slug: string;
  wasCreated: boolean;
  userRole: UserRoleEnum[];
  joinStatus: CompanyJoinStatus;
}

export enum CompanyJoinStatus {
  CREATED_AS_ADMIN = "CREATED_AS_ADMIN",
  JOINED_AS_ADMIN = "JOINED_AS_ADMIN",
  JOINED_AS_MEMBER = "JOINED_AS_MEMBER",
}
