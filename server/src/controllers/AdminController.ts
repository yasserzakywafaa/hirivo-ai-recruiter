import { NextFunction, Request, Response } from "express";
import {
  fetchAllUsers,
  handleBlockUser,
  handleDeleteUser,
  handleUnblockUser,
} from "../services/admin/userService";

import { handleGetAllInterviews } from "../services/admin/interviewService";
import { handleGetAllJobs } from "../services/admin/jobService";

const getAllUsers = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  console.log(`ℹ️  Fetching all users from database...`);

  try {
    // Extract pagination parameters from query string
    const pageNumber = parseInt(request.query.pageNumber as string) || 1;
    const pageSize = parseInt(request.query.pageSize as string) || 20;

    const users = await fetchAllUsers(pageNumber, pageSize);

    if (users && users.results.length > 0) {
      response.status(200).json(users);
    } else {
      response.status(200).json({
        results: [],
        paging: { pageNumber, pageSize, totalCount: 0, totalPagesCount: 0 },
      });
    }
  } catch (error: any) {
    next({
      message: `❌ Failed to get all users:>>> ${error.message}`,
      name: error.name,
    });
  }
};

const blockUser = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  console.log(`ℹ️  Blocking user...`);
  try {
    const userId = request.params.userId;
    const user = await handleBlockUser(userId);
    response.status(200).json(user);
  } catch (error: any) {
    next({
      message: `❌ Failed to block user:>>> ${error.message}`,
      name: error.name,
    });
  }
};

const unblockUser = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  console.log(`ℹ️  Unblocking user...`);
  try {
    const userId = request.params.userId;
    const user = await handleUnblockUser(userId);
    response.status(200).json(user);
  } catch (error: any) {
    next({
      message: `❌ Failed to unblock user:>>> ${error.message}`,
      name: error.name,
    });
  }
};

const deleteUser = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  console.log(`ℹ️  Deleting user...`);
  try {
    const userId = request.params.userId;
    const user = await handleDeleteUser(userId);
    response.status(200).json(user);
  } catch (error: any) {
    next({
      message: `❌ Failed to delete user:>>> ${error.message}`,
      name: error.name,
    });
  }
};

const getAllJobs = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  console.log(`ℹ️  Fetching all jobs from database...`);

  try {
    // Extract pagination parameters from query string
    const pageNumber = parseInt(request.query.pageNumber as string) || 1;
    const pageSize = parseInt(request.query.pageSize as string) || 20;

    const jobs = await handleGetAllJobs(pageNumber, pageSize);

    if (jobs && jobs.results.length > 0) {
      response.status(200).json(jobs);
    } else {
      response.status(200).json({
        results: [],
        paging: { pageNumber, pageSize, totalCount: 0, totalPagesCount: 0 },
      });
    }
  } catch (error: any) {
    next({
      message: `❌ Failed to get all jobs:>>> ${error.message}`,
      name: error.name,
    });
  }
};

const getAllInterviews = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  console.log(`ℹ️  Fetching all interviews from database...`);

  try {
    // Extract pagination parameters from query string
    const pageNumber = parseInt(request.query.pageNumber as string) || 1;
    const pageSize = parseInt(request.query.pageSize as string) || 20;

    try {
      const interviews = await handleGetAllInterviews(pageNumber, pageSize);
      response.status(200).json(interviews);
    } catch (error: any) {
      next({
        message: `❌ Failed to get all interviews:>>> ${error.message}`,
        name: error.name,
      });
    }
  } catch (error: any) {
    next({
      message: `❌ Failed to get all interviews:>>> ${error.message}`,
      name: error.name,
    });
  }
};

const AdminController = {
  getAllUsers,
  blockUser,
  unblockUser,
  deleteUser,
  getAllJobs,
  getAllInterviews,
};

export default AdminController;
