/** Standard envelope returned by every /api/auth endpoint and by the backend's error handler. */
export interface ApiResponse {
  success: boolean;
  message: string;
}

/**
 * Jackson can serialise java.time.LocalDateTime either as an ISO string
 * ("2026-12-22T17:53:00") or, if WRITE_DATES_AS_TIMESTAMPS is on, as an array.
 * The current backend never populates it on list results (see README notes), so null is common.
 */
export type BackendDateTime = string | number[] | null;

/** Mirrors com.fileupload.model.FileRecord as serialised by Jackson. */
export interface FileRecord {
  id: number;
  userId: number;
  originalFilename: string;
  storedFilename: string;
  filePath: string;
  fileSize: number;
  uploadedAt: BackendDateTime;
}

export interface LoginRequest {
  usernameOrEmail: string;
  password: string;
}

export interface SignupRequest {
  username: string;
  email: string;
  password: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}
