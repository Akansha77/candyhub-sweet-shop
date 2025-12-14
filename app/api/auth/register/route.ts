/**
 * CandyHub - User Registration API
 * Author: Anshu
 * Endpoint: POST /api/auth/register
 * Purpose: Create new customer accounts with secure password hashing
 */

import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { signToken } from "@/lib/auth"
import bcrypt from "bcryptjs"

// Password requirements
const MIN_PASSWORD_LENGTH = 6
const BCRYPT_SALT_ROUNDS = 10

// Email validation pattern
const EMAIL_VALIDATION_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(request: NextRequest) {
  try {
    const requestBody = await request.json()
    const { email, password, name } = requestBody

    // Validate required fields are present
    if (!email || !password || !name) {
      return NextResponse.json(
        { error: "All fields (email, password, name) are mandatory" },
        { status: 400 }
      )
    }

    // Validate email format using regex
    if (!EMAIL_VALIDATION_PATTERN.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address" },
        { status: 400 }
      )
    }

    // Enforce minimum password length for security
    if (password.length < MIN_PASSWORD_LENGTH) {
      return NextResponse.json(
        { error: `Password must contain at least ${MIN_PASSWORD_LENGTH} characters` },
        { status: 400 }
      )
    }

    // Check for existing user with same email
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    })

    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      )
    }

    // Generate secure password hash
    const securePasswordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS)

    // Create new user record in database
    const newUser = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        password: securePasswordHash,
        name,
        role: "customer",
      },
    })

    // Generate JWT authentication token for immediate login
    const authToken = signToken({
      userId: newUser.id,
      email: newUser.email,
      role: newUser.role,
    })

    // Return success response with user data and token
    return NextResponse.json(
      {
        message: "Account created successfully! Welcome to CandyHub.",
        user: {
          id: newUser.id,
          email: newUser.email,
          name: newUser.name,
          role: newUser.role,
        },
        token: authToken,
      },
      { status: 201 }
    )
  } catch (registrationError) {
    console.error("Registration failed:", registrationError)
    return NextResponse.json(
      { error: "Registration failed. Please try again later." },
      { status: 500 }
    )
  }
}
