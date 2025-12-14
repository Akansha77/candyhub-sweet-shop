/**
 * CandyHub - Authentication Utilities
 * Developed by: Anshu
 * Purpose: Handle JWT token generation, verification and request authentication
 * for the sweet shop management system
 */

import { NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"

// Secret key for signing JWT tokens - should be in environment variables for production
const CANDYHUB_AUTH_SECRET = process.env.JWT_SECRET || "candyhub-anshu-secret-key-dec2024"

// Token validity duration
const TOKEN_EXPIRY_DAYS = "7d"

// Interface representing the decoded JWT token structure
export interface MithaiUserToken {
  userId: string
  email: string
  role: string
}

// Backward compatibility alias
export type JWTPayload = MithaiUserToken

/**
 * Creates a signed JWT token for authenticated users
 * @param userInfo - User data to encode in token
 * @returns Signed JWT string
 */
export function generateAuthToken(userInfo: MithaiUserToken): string {
  return jwt.sign(userInfo, CANDYHUB_AUTH_SECRET, { expiresIn: TOKEN_EXPIRY_DAYS })
}

// Alias for backward compatibility
export const signToken = generateAuthToken

/**
 * Validates and decodes a JWT token
 * @param token - JWT string to verify
 * @returns Decoded user info or null if invalid
 */
export function validateAuthToken(token: string): MithaiUserToken | null {
  try {
    return jwt.verify(token, CANDYHUB_AUTH_SECRET) as MithaiUserToken
  } catch {
    return null
  }
}

// Alias for backward compatibility
export const verifyToken = validateAuthToken

/**
 * Extracts bearer token from request authorization header
 * @param request - Incoming Next.js request
 * @returns Token string or null
 */
export function extractBearerToken(request: NextRequest): string | null {
  const authorizationHeader = request.headers.get("authorization")
  if (authorizationHeader && authorizationHeader.startsWith("Bearer ")) {
    return authorizationHeader.substring(7)
  }
  return null
}

// Alias for backward compatibility
export const getTokenFromRequest = extractBearerToken

/**
 * Authenticates a request by validating its JWT token
 * @param request - Incoming request to authenticate
 * @returns User info if valid, null otherwise
 */
export function authenticateRequest(request: NextRequest): MithaiUserToken | null {
  const token = extractBearerToken(request)
  if (!token) return null
  return validateAuthToken(token)
}

/**
 * Middleware helper to require authentication for protected routes
 * @param request - Incoming request
 * @returns Object with user data or error response
 */
export function requireAuth(request: NextRequest): { user: MithaiUserToken } | { error: NextResponse } {
  const authenticatedUser = authenticateRequest(request)
  if (!authenticatedUser) {
    return {
      error: NextResponse.json(
        { error: "Authentication required. Please login to continue." },
        { status: 401 }
      ),
    }
  }
  return { user: authenticatedUser }
}

export function requireAdmin(request: NextRequest): { user: JWTPayload } | { error: NextResponse } {
  const result = requireAuth(request)
  if ("error" in result) return result

  if (result.user.role !== "admin") {
    return {
      error: NextResponse.json(
        { error: "Forbidden. Admin access required." },
        { status: 403 }
      ),
    }
  }
  return result
}
