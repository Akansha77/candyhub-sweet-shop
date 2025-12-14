/**
 * CandyHub - User Login API
 * Author: Anshu
 * Endpoint: POST /api/auth/login
 * Purpose: Authenticate users and issue JWT tokens
 */

import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { signToken } from "@/lib/auth"
import bcrypt from "bcryptjs"

export async function POST(request: NextRequest) {
  try {
    const requestBody = await request.json()
    const { email, password } = requestBody

    // Ensure credentials are provided
    if (!email || !password) {
      return NextResponse.json(
        { error: "Please enter both email and password" },
        { status: 400 }
      )
    }

    // Look up user by email (case-insensitive)
    const userAccount = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    })

    if (!userAccount) {
      return NextResponse.json(
        { error: "Invalid credentials. Please check your email and password." },
        { status: 401 }
      )
    }

    // Compare provided password with stored hash
    const passwordMatches = await bcrypt.compare(password, userAccount.password)

    if (!passwordMatches) {
      return NextResponse.json(
        { error: "Invalid credentials. Please check your email and password." },
        { status: 401 }
      )
    }

    // Generate JWT for authenticated session
    const sessionToken = signToken({
      userId: userAccount.id,
      email: userAccount.email,
      role: userAccount.role,
    })

    return NextResponse.json({
      message: "Welcome back to CandyHub!",
      user: {
        id: userAccount.id,
        email: userAccount.email,
        name: userAccount.name,
        role: userAccount.role,
      },
      token: sessionToken,
    })
  } catch (loginError) {
    console.error("Authentication failed:", loginError)
    return NextResponse.json(
      { error: "Login failed. Please try again." },
      { status: 500 }
    )
  }
}
