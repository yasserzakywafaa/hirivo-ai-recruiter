import { pickAllowedUpdate } from "@yasserzakywafaa/server-core";

/** Hirivo users may also change their email (re-verified elsewhere). */
export const USER_EDITABLE_PROFILE_FIELDS = [
  "name",
  "email",
  "picture",
  "preferences",
  "location",
  "timezone",
] as const;

export const pickProfileUpdate = (input: unknown) =>
  pickAllowedUpdate(input, USER_EDITABLE_PROFILE_FIELDS);
