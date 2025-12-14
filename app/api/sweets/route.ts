import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth, requireAdmin } from "@/lib/auth"

// GET /api/sweets - Get all sweets (public)
export async function GET() {
  try {
    const sweets = await prisma.sweet.findMany({
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json({ sweets })
  } catch (error) {
    console.error("Error fetching sweets:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// POST /api/sweets - Create a new sweet (admin only)
export async function POST(request: NextRequest) {
  try {
    // Check admin authentication
    const authResult = requireAdmin(request)
    if ("error" in authResult) {
      return authResult.error
    }

    const body = await request.json()
    const { name, description, price, category, image, stock, featured } = body

    // Validate required fields
    if (!name || !description || price === undefined || !category) {
      return NextResponse.json(
        { error: "Name, description, price, and category are required" },
        { status: 400 }
      )
    }

    // Validate price
    if (typeof price !== "number" || price < 0) {
      return NextResponse.json(
        { error: "Price must be a positive number" },
        { status: 400 }
      )
    }

    // Validate stock
    if (stock !== undefined && (typeof stock !== "number" || stock < 0)) {
      return NextResponse.json(
        { error: "Stock must be a non-negative number" },
        { status: 400 }
      )
    }

    const sweet = await prisma.sweet.create({
      data: {
        name,
        description,
        price,
        category,
        image: image || "/colorful-candy-display.png",
        stock: stock ?? 0,
        featured: featured ?? false,
      },
    })

    return NextResponse.json(
      { message: "Sweet created successfully", sweet },
      { status: 201 }
    )
  } catch (error) {
    console.error("Error creating sweet:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
