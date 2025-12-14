"use client"

import type { Sweet } from "@/lib/sweets-data"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useCart } from "@/lib/cart-context"
import { ShoppingCart, Star } from "lucide-react"
import Image from "next/image"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"

interface SweetCardProps {
  sweet: Sweet
}

export function SweetCard({ sweet }: SweetCardProps) {
  const { addToCart } = useCart()
  const { user } = useAuth()
  const router = useRouter()

  const handleAddToCart = () => {
    if (!user) {
      router.push("/login")
      return
    }
    addToCart(sweet)
  }

  return (
    <Card className="group overflow-hidden hover:shadow-xl transition-all duration-300 border-2 hover:border-primary/20 h-full flex flex-col">
      <CardContent className="p-0">
        <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-pink-50 to-purple-50">
          <Image
            src={sweet.image || "/placeholder.svg"}
            alt={sweet.name}
            fill
            className="object-cover group-hover:scale-110 transition-transform duration-300"
          />
          {sweet.featured && (
            <Badge className="absolute top-3 right-3 bg-gradient-to-r from-pink-600 to-purple-600">
              <Star className="w-3 h-3 mr-1 fill-white" />
              Featured
            </Badge>
          )}
          {sweet.stock < 50 && sweet.stock > 0 && (
            <Badge variant="destructive" className="absolute top-3 left-3">
              Low Stock
            </Badge>
          )}
          {sweet.stock === 0 && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
              <Badge variant="destructive" className="text-lg px-4 py-2">
                Out of Stock
              </Badge>
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex flex-col items-start gap-3 p-4 flex-1">
        <div className="w-full flex-1 flex flex-col">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-lg leading-tight min-h-[3.5rem] line-clamp-2">{sweet.name}</h3>
            <span className="text-lg font-bold text-primary whitespace-nowrap">${sweet.price.toFixed(2)}</span>
          </div>
          <p className="text-sm text-muted-foreground mt-1 line-clamp-2 min-h-[2.5rem]">{sweet.description}</p>
          <Badge variant="secondary" className="mt-2 w-fit">
            {sweet.category}
          </Badge>
        </div>
        <Button
          className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 mt-auto"
          onClick={handleAddToCart}
          disabled={sweet.stock === 0}
        >
          <ShoppingCart className="w-4 h-4 mr-2" />
          {user ? "Add to Cart" : "Login to Purchase"}
        </Button>
      </CardFooter>
    </Card>
  )
}
