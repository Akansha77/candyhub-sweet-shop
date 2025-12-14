"use client"

import { useState, useEffect } from "react"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { SWEET_CATEGORIES, type Sweet } from "@/lib/sweets-data"
import { api, type Order } from "@/lib/api-client"
import { Package, ShoppingCart, DollarSign, TrendingUp, Plus, Pencil, Trash2, RefreshCw, Loader2 } from "lucide-react"
import Image from "next/image"

export default function AdminPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [sweets, setSweets] = useState<Sweet[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isRestockDialogOpen, setIsRestockDialogOpen] = useState(false)
  const [selectedSweet, setSelectedSweet] = useState<Sweet | null>(null)
  const [restockQuantity, setRestockQuantity] = useState(50)
  const [formData, setFormData] = useState<Partial<Sweet>>({
    name: "",
    description: "",
    price: 0,
    category: "Chocolate",
    image: "",
    stock: 0,
    featured: false,
  })

  const loadData = async () => {
    try {
      setIsLoading(true)
      const [sweetsResponse, ordersResponse] = await Promise.all([
        api.getSweets(),
        api.getOrders().catch(() => ({ orders: [] })),
      ])
      setSweets(sweetsResponse.sweets)
      setOrders(ordersResponse.orders)
    } catch (error) {
      console.error("Error loading data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (!user) {
      router.push("/login")
    } else if (user.role !== "admin") {
      router.push("/")
    } else {
      loadData()
    }
  }, [user, router])

  const handleAddSweet = async () => {
    try {
      await api.createSweet({
        name: formData.name || "",
        description: formData.description || "",
        price: formData.price || 0,
        category: formData.category || "Chocolate",
        image: formData.image || "/colorful-candy-display.png",
        stock: formData.stock || 0,
        featured: formData.featured || false,
      })
      await loadData()
      setIsAddDialogOpen(false)
      resetForm()
    } catch (error) {
      console.error("Error adding sweet:", error)
      alert("Failed to add sweet. Please try again.")
    }
  }

  const handleEditSweet = async () => {
    if (!selectedSweet) return

    try {
      await api.updateSweet(selectedSweet.id, formData)
      await loadData()
      setIsEditDialogOpen(false)
      resetForm()
      setSelectedSweet(null)
    } catch (error) {
      console.error("Error updating sweet:", error)
      alert("Failed to update sweet. Please try again.")
    }
  }

  const handleDeleteSweet = async (id: string) => {
    if (confirm("Are you sure you want to delete this sweet?")) {
      try {
        await api.deleteSweet(id)
        await loadData()
      } catch (error) {
        console.error("Error deleting sweet:", error)
        alert("Failed to delete sweet. Please try again.")
      }
    }
  }

  const handleRestock = async () => {
    if (!selectedSweet) return

    try {
      await api.restockSweet(selectedSweet.id, restockQuantity)
      await loadData()
      setIsRestockDialogOpen(false)
      setSelectedSweet(null)
      setRestockQuantity(50)
    } catch (error) {
      console.error("Error restocking sweet:", error)
      alert("Failed to restock sweet. Please try again.")
    }
  }

  const openEditDialog = (sweet: Sweet) => {
    setSelectedSweet(sweet)
    setFormData(sweet)
    setIsEditDialogOpen(true)
  }

  const openRestockDialog = (sweet: Sweet) => {
    setSelectedSweet(sweet)
    setIsRestockDialogOpen(true)
  }

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      price: 0,
      category: "Chocolate",
      image: "",
      stock: 0,
      featured: false,
    })
  }

  if (!user || user.role !== "admin") {
    return null
  }

  // Calculate stats
  const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0)
  const totalOrders = orders.length
  const totalProducts = sweets.length
  const lowStockCount = sweets.filter((sweet) => sweet.stock < 50).length

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50">
      <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
              Admin Dashboard
            </h1>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${totalRevenue.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">From {totalOrders} orders</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                <ShoppingCart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalOrders}</div>
                <p className="text-xs text-muted-foreground">Completed orders</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Products</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalProducts}</div>
                <p className="text-xs text-muted-foreground">In inventory</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{lowStockCount}</div>
                <p className="text-xs text-muted-foreground">Below 50 units</p>
              </CardContent>
            </Card>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="products" className="space-y-6">
            <TabsList className="grid w-full max-w-md grid-cols-2">
              <TabsTrigger value="products">Products</TabsTrigger>
              <TabsTrigger value="orders">Orders</TabsTrigger>
            </TabsList>

            <TabsContent value="products" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Product Inventory</CardTitle>
                      <CardDescription>Manage your sweet shop inventory</CardDescription>
                    </div>
                    <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                      <DialogTrigger asChild>
                        <Button className="bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700">
                          <Plus className="w-4 h-4 mr-2" />
                          Add Sweet
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>Add New Sweet</DialogTitle>
                          <DialogDescription>Add a new sweet to your inventory</DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                          <div className="grid gap-2">
                            <Label htmlFor="name">Name</Label>
                            <Input
                              id="name"
                              value={formData.name}
                              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="description">Description</Label>
                            <Input
                              id="description"
                              value={formData.description}
                              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                              <Label htmlFor="price">Price ($)</Label>
                              <Input
                                id="price"
                                type="number"
                                step="0.01"
                                value={formData.price}
                                onChange={(e) => setFormData({ ...formData, price: Number.parseFloat(e.target.value) })}
                              />
                            </div>
                            <div className="grid gap-2">
                              <Label htmlFor="stock">Stock</Label>
                              <Input
                                id="stock"
                                type="number"
                                value={formData.stock}
                                onChange={(e) => setFormData({ ...formData, stock: Number.parseInt(e.target.value) })}
                              />
                            </div>
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="category">Category</Label>
                            <Select
                              value={formData.category}
                              onValueChange={(value) => setFormData({ ...formData, category: value })}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {SWEET_CATEGORIES.filter((cat) => cat !== "All").map((category) => (
                                  <SelectItem key={category} value={category}>
                                    {category}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="image">Image URL</Label>
                            <Input
                              id="image"
                              value={formData.image}
                              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                              placeholder="/colorful-candy-display.png"
                            />
                          </div>
                          <div className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              id="featured"
                              checked={formData.featured}
                              onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                              className="h-4 w-4"
                            />
                            <Label htmlFor="featured" className="cursor-pointer">
                              Featured Product
                            </Label>
                          </div>
                        </div>
                        <DialogFooter>
                          <Button
                            onClick={handleAddSweet}
                            className="bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700"
                          >
                            Add Sweet
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Image</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Stock</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sweets.map((sweet) => (
                        <TableRow key={sweet.id}>
                          <TableCell>
                            <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-gradient-to-br from-pink-50 to-purple-50">
                              <Image
                                src={sweet.image || "/placeholder.svg"}
                                alt={sweet.name}
                                fill
                                className="object-cover"
                              />
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">{sweet.name}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">{sweet.category}</Badge>
                          </TableCell>
                          <TableCell>${sweet.price.toFixed(2)}</TableCell>
                          <TableCell>{sweet.stock}</TableCell>
                          <TableCell>
                            {sweet.stock === 0 ? (
                              <Badge variant="destructive">Out of Stock</Badge>
                            ) : sweet.stock < 50 ? (
                              <Badge variant="outline" className="border-orange-500 text-orange-500">
                                Low Stock
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="border-green-500 text-green-500">
                                In Stock
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="icon" onClick={() => openRestockDialog(sweet)} title="Restock">
                                <RefreshCw className="w-4 h-4 text-blue-600" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => openEditDialog(sweet)}>
                                <Pencil className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => handleDeleteSweet(sweet.id)}>
                                <Trash2 className="w-4 h-4 text-destructive" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="orders" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Order History</CardTitle>
                  <CardDescription>View all customer orders</CardDescription>
                </CardHeader>
                <CardContent>
                  {orders.length === 0 ? (
                    <div className="text-center py-12">
                      <ShoppingCart className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">No orders yet</p>
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Order ID</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Items</TableHead>
                          <TableHead>Total</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {orders.map((order) => (
                          <TableRow key={order.id}>
                            <TableCell className="font-mono font-medium">{order.id}</TableCell>
                            <TableCell>{new Date(order.date).toLocaleDateString()}</TableCell>
                            <TableCell>
                              <div className="max-w-xs">
                                {order.items.map((item, idx) => (
                                  <span key={idx} className="text-sm text-muted-foreground">
                                    {item.name} x{item.quantity}
                                    {idx < order.items.length - 1 ? ", " : ""}
                                  </span>
                                ))}
                              </div>
                            </TableCell>
                            <TableCell className="font-semibold">${order.total.toFixed(2)}</TableCell>
                            <TableCell>
                              <Badge className="bg-green-500">Completed</Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Edit Dialog */}
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Edit Sweet</DialogTitle>
                <DialogDescription>Update the sweet details</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-name">Name</Label>
                  <Input
                    id="edit-name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-description">Description</Label>
                  <Input
                    id="edit-description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="edit-price">Price ($)</Label>
                    <Input
                      id="edit-price"
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: Number.parseFloat(e.target.value) })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="edit-stock">Stock</Label>
                    <Input
                      id="edit-stock"
                      type="number"
                      value={formData.stock}
                      onChange={(e) => setFormData({ ...formData, stock: Number.parseInt(e.target.value) })}
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-category">Category</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData({ ...formData, category: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SWEET_CATEGORIES.filter((cat) => cat !== "All").map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-image">Image URL</Label>
                  <Input
                    id="edit-image"
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="edit-featured"
                    checked={formData.featured}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                    className="h-4 w-4"
                  />
                  <Label htmlFor="edit-featured" className="cursor-pointer">
                    Featured Product
                  </Label>
                </div>
              </div>
              <DialogFooter>
                <Button
                  onClick={handleEditSweet}
                  className="bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700"
                >
                  Save Changes
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Restock Dialog */}
          <Dialog open={isRestockDialogOpen} onOpenChange={setIsRestockDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Restock Sweet</DialogTitle>
                <DialogDescription>
                  Add inventory to {selectedSweet?.name}. Current stock: {selectedSweet?.stock}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="restock-quantity">Quantity to Add</Label>
                  <Input
                    id="restock-quantity"
                    type="number"
                    min="1"
                    value={restockQuantity}
                    onChange={(e) => setRestockQuantity(Number.parseInt(e.target.value) || 0)}
                  />
                </div>
                <p className="text-sm text-muted-foreground">
                  New stock will be: {(selectedSweet?.stock || 0) + restockQuantity}
                </p>
              </div>
              <DialogFooter>
                <Button
                  onClick={handleRestock}
                  className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Restock
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
  )
}
