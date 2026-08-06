import { NextFunction, Request, Response } from "express";
import { body, query, validationResult } from "express-validator";

export const validateRegistration = [
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("❌ Please provide a valid email address"),
  body("password").notEmpty().withMessage("❌ Password is required"),
  // .matches(
  //   /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
  // )
  // .withMessage(
  //   "❌ Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character"
  // ),
  body("firstName").trim().notEmpty().withMessage("❌ First name is required"),
  body("lastName").trim().notEmpty().withMessage("❌ Last name is required"),
  (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
    return;
  },
];

export const validateLogin = [
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("❌ Please provide a valid email address"),
  body("password").notEmpty().withMessage("❌ Password is required"),
  (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
    return;
  },
];

export const validateCheckUserExists = [
  query("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("❌ Please provide a valid email address"),
  (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
    return;
  },
];
