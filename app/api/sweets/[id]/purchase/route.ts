import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"

interface RouteParams {
  params: Promise<{ id: string }>
}

// POST /api/sweets/:id/purchase - Purchase a sweet (authenticated users)
export async function POST(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    // Check authentication
    const authResult = requireAuth(request)
    if ("error" in authResult) {
      return authResult.error
    }

    const { id } = await params
    const body = await request.json()
    const { quantity = 1 } = body

    // Validate quantity
    if (typeof quantity !== "number" || quantity < 1) {
      return NextResponse.json(
        { error: "Quantity must be a positive number" },
        { status: 400 }
      )
    }

    // Get the sweet
    const sweet = await prisma.sweet.findUnique({
      where: { id },
    })

    if (!sweet) {
      return NextResponse.json(
        { error: "Sweet not found" },
        { status: 404 }
      )
    }

    // Check stock availability
    if (sweet.stock < quantity) {
      return NextResponse.json(
        {
          error: "Insufficient stock",
          available: sweet.stock,
          requested: quantity,
        },
        { status: 400 }
      )
    }

    // Decrease stock
    const updatedSweet = await prisma.sweet.update({
      where: { id },
      data: {
        stock: sweet.stock - quantity,
      },
    })

    return NextResponse.json({
      message: "Purchase successful",
      sweet: updatedSweet,
      purchased: quantity,
      remainingStock: updatedSweet.stock,
    })
  } catch (error) {
    console.error("Error processing purchase:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
