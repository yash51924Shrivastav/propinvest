// ── Auth ─────────────────────────────────────────────────────
export interface SignupPayload {
  fullName: string;
  email:    string;
  phone:    string;
  password: string;
}

export interface LoginPayload {
  email:    string;
  password: string;
}

export interface OtpPayload {
  email: string;
  otp:   string;
}

export interface UpdateProfilePayload {
  fullName: string;
  phone:    string;
}

export interface AuthUser {
  id:         string;
  fullName:   string;
  email:      string;
  phone:      string;
  isVerified: boolean;
}

export interface AuthState {
  user:            AuthUser | null;
  token:           string | null;
  expiresAt:       number | null;    // Unix ms — null means no expiry stored
  isAuthenticated: boolean;
  isRestoring:     boolean;          // true while localStorage is being read on mount
}

// ── KYC ───────────────────────────────────────────────────────
export type KycStatus = 'not_started' | 'pending' | 'approved' | 'rejected';

export interface KycSubmission {
  pan:           string;   // e.g. ABCDE1234F
  aadhaar:       string;   // 12 digits
  dob:           string;   // ISO date YYYY-MM-DD
  addressLine:   string;
  city:          string;
  state:         string;
  pincode:       string;   // 6 digits
  bankName:      string;
  accountNumber: string;
  ifsc:          string;   // e.g. HDFC0001234
}

export interface KycRecord {
  status:           KycStatus;
  submittedAt?:     string;    // ISO date
  reviewedAt?:      string;    // ISO date
  rejectionReason?: string;
  details?:         KycSubmission;
}

// ── Property Documents ────────────────────────────────────────
export type PropertyDocumentCategory = 'legal' | 'financial' | 'compliance' | 'report';

export interface PropertyDocument {
  id:       string;
  name:     string;
  category: PropertyDocumentCategory;
  fileSize: string;   // human-readable, e.g. "2.4 MB"
}

// ── Properties ───────────────────────────────────────────────
export type PropertyType   = 'residential' | 'commercial' | 'industrial' | 'land';
export type PropertyStatus = 'open' | 'funded' | 'closed';

export interface Property {
  id:             string;
  title:          string;
  location:       string;
  city:           string;
  state:          string;
  type:           PropertyType;
  status:         PropertyStatus;
  targetAmount:   number;
  raisedAmount:   number;
  minInvestment:  number;
  expectedReturn: number;      // annual %
  tenureMonths:   number;
  imageUrl:       string;
  isVerified:     boolean;
  listedAt:       string;      // ISO date string
  // Detail-page fields — optional for backward compat with list view
  description?:   string;
  highlights?:    string[];
}

export interface PropertyFilters {
  search:        string;
  type:          PropertyType | '';
  status:        PropertyStatus | '';
  minReturn:     number | '';
  maxInvestment: number | '';
  city:          string;
}

// ── API Response wrappers ─────────────────────────────────────
export interface ApiResponse<T> {
  success:  boolean;
  data:     T;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total:      number;
  page:       number;
  pageSize:   number;
  totalPages: number;
}
