import { User, UserRoleEnum, UserStatusEnum } from "../../models/types";

import { ObjectId } from "mongodb";

export type AdminUser = User;

export const adminUser: User = {
  _id: new ObjectId(),
  userId: "",
  email: "",
  name: {
    givenName: "",
    familyName: "",
  },
  picture: "",
  createdAt: new Date(),
  lastLogin: new Date(),
  minutesCounter: 0,
  status: UserStatusEnum.active,
  roles: [UserRoleEnum.admin],
  isPaidUser: false,
  companyId: "",
  companyJoinedAt: new Date(),
};
