import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth, requireAdmin } from "@/lib/auth"

// GET /api/orders - Get orders (user sees their own, admin sees all)
export async function GET(request: NextRequest) {
  try {
    const authResult = requireAuth(request)
    if ("error" in authResult) {
      return authResult.error
    }

    const { user } = authResult

    // Admin can see all orders, users only see their own
    const where = user.role === "admin" ? {} : { userId: user.userId }

    const orders = await prisma.order.findMany({
      where,
      include: {
        items: {
          include: {
            sweet: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json({ orders })
  } catch (error) {
    console.error("Error fetching orders:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// POST /api/orders - Create a new order
export async function POST(request: NextRequest) {
  try {
    const authResult = requireAuth(request)
    if ("error" in authResult) {
      return authResult.error
    }

    const { user } = authResult
    const body = await request.json()
    const { items } = body

    // Validate items
    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Order must contain at least one item" },
        { status: 400 }
      )
    }

    // Validate and get sweets
    const sweetIds = items.map((item: { sweetId: string }) => item.sweetId)
    const sweets = await prisma.sweet.findMany({
      where: { id: { in: sweetIds } },
    })

    if (sweets.length !== sweetIds.length) {
      return NextResponse.json(
        { error: "One or more sweets not found" },
        { status: 404 }
      )
    }

    // Check stock and calculate total
    let total = 0
    const orderItems: { sweetId: string; quantity: number; price: number }[] = []

    for (const item of items) {
      const sweet = sweets.find((s) => s.id === item.sweetId)
      if (!sweet) continue

      if (sweet.stock < item.quantity) {
        return NextResponse.json(
          {
            error: `Insufficient stock for ${sweet.name}`,
            available: sweet.stock,
            requested: item.quantity,
          },
          { status: 400 }
        )
      }

      total += sweet.price * item.quantity
      orderItems.push({
        sweetId: item.sweetId,
        quantity: item.quantity,
        price: sweet.price,
      })
    }

    // Create order and update stock in a transaction
    const order = await prisma.$transaction(async (tx) => {
      // Create the order
      const newOrder = await tx.order.create({
        data: {
          userId: user.userId,
          total,
          status: "completed",
          items: {
            create: orderItems,
          },
        },
        include: {
          items: {
            include: {
              sweet: true,
            },
          },
        },
      })

      // Update stock for each item
      for (const item of orderItems) {
        await tx.sweet.update({
          where: { id: item.sweetId },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        })
      }

      return newOrder
    })

    return NextResponse.json(
      {
        message: "Order created successfully",
        order,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Error creating order:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
