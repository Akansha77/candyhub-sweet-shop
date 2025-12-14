"use client"

import { useState, useEffect } from "react"
import { Navbar } from "@/components/navbar"
import { SweetCard } from "@/components/sweet-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SWEET_CATEGORIES, type Sweet } from "@/lib/sweets-data"
import { api } from "@/lib/api-client"
import { Search, Sparkles, Loader2 } from "lucide-react"

export default function HomePage() {
  const [sweets, setSweets] = useState<Sweet[]>([])
  const [filteredSweets, setFilteredSweets] = useState<Sweet[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchSweets = async () => {
      try {
        setIsLoading(true)
        const { sweets: data } = await api.getSweets()
        setSweets(data)
        setFilteredSweets(data)
        setError(null)
      } catch (err) {
        setError("Failed to load sweets. Please try again.")
        console.error("Error fetching sweets:", err)
      } finally {
        setIsLoading(false)
      }
    }

    fetchSweets()
  }, [])

  useEffect(() => {
    let result = sweets

    // Filter by category
    if (selectedCategory !== "All") {
      result = result.filter((sweet) => sweet.category === selectedCategory)
    }

    // Filter by search query
    if (searchQuery) {
      result = result.filter(
        (sweet) =>
          sweet.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          sweet.description.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    }

    setFilteredSweets(result)
  }, [searchQuery, selectedCategory, sweets])

  const featuredSweets = sweets.filter((sweet) => sweet.featured)

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50">
      <Navbar />

        {/* Hero Section */}
        <section className="relative overflow-hidden py-20 px-4">
          <div className="max-w-7xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-pink-600 to-purple-600 text-white px-4 py-2 rounded-full mb-6">
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-semibold">Welcome to Sweet Shop</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-pink-600 via-purple-600 to-blue-600 bg-clip-text text-transparent text-balance">
              Your Favorite Candy Store
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8 text-pretty">
              Discover a delightful collection of the finest sweets from around the world. From classic chocolates to
              exotic gummies, we have something for every sweet tooth.
            </p>
          </div>
        </section>

        {/* Featured Sweets */}
        {featuredSweets.length > 0 && (
          <section className="py-12 px-4">
            <div className="max-w-7xl mx-auto">
              <h2 className="text-3xl font-bold mb-8 text-center">
                <span className="bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                  Featured Sweets
                </span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {featuredSweets.map((sweet) => (
                  <SweetCard key={sweet.id} sweet={sweet} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Search and Filter */}
        <section className="py-12 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row gap-4 mb-8">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search for sweets..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-12"
                />
              </div>
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap gap-2 mb-8">
              {SWEET_CATEGORIES.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? "default" : "outline"}
                  onClick={() => setSelectedCategory(category)}
                  className={
                    selectedCategory === category
                      ? "bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700"
                      : ""
                  }
                >
                  {category}
                </Button>
              ))}
            </div>

            {/* All Sweets Grid */}
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-pink-600" />
                <span className="ml-3 text-lg text-muted-foreground">Loading sweets...</span>
              </div>
            ) : error ? (
              <div className="text-center py-20">
                <p className="text-xl text-red-500">{error}</p>
                <Button
                  onClick={() => window.location.reload()}
                  className="mt-4 bg-gradient-to-r from-pink-600 to-purple-600"
                >
                  Try Again
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredSweets.map((sweet) => (
                  <SweetCard key={sweet.id} sweet={sweet} />
                ))}
              </div>
            )}

            {!isLoading && !error && filteredSweets.length === 0 && (
              <div className="text-center py-20">
                <p className="text-xl text-muted-foreground">No sweets found matching your criteria.</p>
              </div>
            )}
          </div>
        </section>
      </div>
  )
}
