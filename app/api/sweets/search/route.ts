import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// GET /api/sweets/search - Search sweets by name, category, or price range
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get("q") || searchParams.get("query")
    const category = searchParams.get("category")
    const minPrice = searchParams.get("minPrice")
    const maxPrice = searchParams.get("maxPrice")

    // Build the where clause
    const where: {
      name?: { contains: string }
      category?: string
      price?: { gte?: number; lte?: number }
      OR?: Array<{ name?: { contains: string }; description?: { contains: string } }>
    } = {}

    // Search by name or description
    if (query) {
      where.OR = [
        { name: { contains: query } },
        { description: { contains: query } },
      ]
    }

    // Filter by category
    if (category && category !== "All") {
      where.category = category
    }

    // Filter by price range
    if (minPrice || maxPrice) {
      where.price = {}
      if (minPrice) {
        where.price.gte = parseFloat(minPrice)
      }
      if (maxPrice) {
        where.price.lte = parseFloat(maxPrice)
      }
    }

    const sweets = await prisma.sweet.findMany({
      where,
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json({
      sweets,
      count: sweets.length,
      filters: {
        query,
        category,
        minPrice: minPrice ? parseFloat(minPrice) : null,
        maxPrice: maxPrice ? parseFloat(maxPrice) : null,
      },
    })
  } catch (error) {
    console.error("Error searching sweets:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
