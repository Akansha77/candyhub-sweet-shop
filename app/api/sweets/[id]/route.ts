import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth"

interface RouteParams {
  params: Promise<{ id: string }>
}

// GET /api/sweets/:id - Get a single sweet
export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { id } = await params

    const sweet = await prisma.sweet.findUnique({
      where: { id },
    })

    if (!sweet) {
      return NextResponse.json(
        { error: "Sweet not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({ sweet })
  } catch (error) {
    console.error("Error fetching sweet:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// PUT /api/sweets/:id - Update a sweet (admin only)
export async function PUT(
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
    const { name, description, price, category, image, stock, featured } = body

    // Check if sweet exists
    const existingSweet = await prisma.sweet.findUnique({
      where: { id },
    })

    if (!existingSweet) {
      return NextResponse.json(
        { error: "Sweet not found" },
        { status: 404 }
      )
    }

    // Validate price if provided
    if (price !== undefined && (typeof price !== "number" || price < 0)) {
      return NextResponse.json(
        { error: "Price must be a positive number" },
        { status: 400 }
      )
    }

    // Validate stock if provided
    if (stock !== undefined && (typeof stock !== "number" || stock < 0)) {
      return NextResponse.json(
        { error: "Stock must be a non-negative number" },
        { status: 400 }
      )
    }

    const sweet = await prisma.sweet.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(price !== undefined && { price }),
        ...(category !== undefined && { category }),
        ...(image !== undefined && { image }),
        ...(stock !== undefined && { stock }),
        ...(featured !== undefined && { featured }),
      },
    })

    return NextResponse.json({
      message: "Sweet updated successfully",
      sweet,
    })
  } catch (error) {
    console.error("Error updating sweet:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// DELETE /api/sweets/:id - Delete a sweet (admin only)
export async function DELETE(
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

    // Check if sweet exists
    const existingSweet = await prisma.sweet.findUnique({
      where: { id },
    })

    if (!existingSweet) {
      return NextResponse.json(
        { error: "Sweet not found" },
        { status: 404 }
      )
    }

    await prisma.sweet.delete({
      where: { id },
    })

    return NextResponse.json({
      message: "Sweet deleted successfully",
    })
  } catch (error) {
    console.error("Error deleting sweet:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
