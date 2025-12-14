import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth"

interface RouteParams {
  params: Promise<{ id: string }>
}

// POST /api/sweets/:id/restock - Restock a sweet (admin only)
export async function POST(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    // Check admin authentication
    const authResult = requireAdmin(request)
    if ("error" in authResult) {
      return authResult.error
    }

    const { id } = await params
    const body = await request.json()
    const { quantity } = body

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

    // Increase stock
    const updatedSweet = await prisma.sweet.update({
      where: { id },
      data: {
        stock: sweet.stock + quantity,
      },
    })

    return NextResponse.json({
      message: "Restock successful",
      sweet: updatedSweet,
      added: quantity,
      newStock: updatedSweet.stock,
    })
  } catch (error) {
    console.error("Error processing restock:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
