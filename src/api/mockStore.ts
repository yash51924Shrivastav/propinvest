// mockStore — shared in-memory data store for all mock services.
//
// WHY a shared module:
//   authService, profileService, and kycService all need to read/write
//   the same user records. Without a shared store each service would
//   get its own copy of the JSON data and mutations would not be visible
//   across service boundaries (e.g. a profile update wouldn't be reflected
//   when authService checks credentials).
//
// This entire file is deleted when switching to a real backend — each
// service becomes a set of HTTP calls and the shared state lives on the server.

import usersRaw from './mockData/users.json';

// ── User store ────────────────────────────────────────────────

export interface MockUser {
  id:         string;
  fullName:   string;
  email:      string;
  phone:      string;
  password:   string;
  isVerified: boolean;
  otp:        string;
}

// Mutable copy — changes survive across service calls within a session.
// Resets on page refresh (intentional for a mock).
export const userStore: MockUser[] = usersRaw as MockUser[];
