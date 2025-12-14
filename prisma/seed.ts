import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

const initialSweets = [
  {
    name: "Rainbow Gummy Bears",
    description: "Soft, chewy gummy bears in a rainbow of flavors",
    price: 4.99,
    category: "Gummy",
    image: "/colorful-rainbow-gummy-bears-candy.jpg",
    stock: 150,
    featured: true,
  },
  {
    name: "Dark Chocolate Truffles",
    description: "Rich dark chocolate with a smooth ganache center",
    price: 12.99,
    category: "Chocolate",
    image: "/luxury-dark-chocolate-truffles.jpg",
    stock: 80,
    featured: true,
  },
  {
    name: "Sour Worms",
    description: "Tangy and sour worms that pack a punch",
    price: 3.99,
    category: "Sour",
    image: "/sour-gummy-worms-candy.jpg",
    stock: 200,
    featured: false,
  },
  {
    name: "Strawberry Lollipops",
    description: "Classic strawberry-flavored lollipops",
    price: 1.99,
    category: "Lollipops",
    image: "/strawberry-lollipop-candy.jpg",
    stock: 300,
    featured: false,
  },
  {
    name: "Milk Chocolate Bar",
    description: "Creamy milk chocolate bar, perfect for sharing",
    price: 5.99,
    category: "Chocolate",
    image: "/milk-chocolate-bar.png",
    stock: 120,
    featured: true,
  },
  {
    name: "Peppermint Candy Canes",
    description: "Traditional red and white striped peppermint canes",
    price: 2.49,
    category: "Hard Candy",
    image: "/peppermint-candy-canes.jpg",
    stock: 250,
    featured: false,
  },
  {
    name: "Fruit Jellies",
    description: "Assorted fruit-flavored jelly candies",
    price: 6.99,
    category: "Gummy",
    image: "/fruit-jelly-candies-assorted.jpg",
    stock: 100,
    featured: false,
  },
  {
    name: "Black Licorice Twists",
    description: "Bold black licorice twists for true licorice lovers",
    price: 4.49,
    category: "Licorice",
    image: "/black-licorice-twists.jpg",
    stock: 90,
    featured: false,
  },
  {
    name: "Butterscotch Discs",
    description: "Rich, buttery hard candy discs",
    price: 3.49,
    category: "Hard Candy",
    image: "/butterscotch-candy-discs.jpg",
    stock: 180,
    featured: false,
  },
  {
    name: "White Chocolate Bark",
    description: "Creamy white chocolate with nuts and dried fruits",
    price: 9.99,
    category: "Chocolate",
    image: "/white-chocolate-bark-nuts.jpg",
    stock: 60,
    featured: true,
  },
  {
    name: "Sour Patch Kids",
    description: "First they're sour, then they're sweet",
    price: 4.49,
    category: "Sour",
    image: "/sour-patch-kids-candy.jpg",
    stock: 220,
    featured: false,
  },
  {
    name: "Cola Gummy Bottles",
    description: "Classic cola-flavored gummy bottles",
    price: 3.99,
    category: "Gummy",
    image: "/cola-gummy-bottles.jpg",
    stock: 140,
    featured: false,
  },
]

async function main() {
  console.log("🌱 Seeding database...")

  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 10)
  const admin = await prisma.user.upsert({
    where: { email: "admin@sweetshop.com" },
    update: {},
    create: {
      email: "admin@sweetshop.com",
      password: adminPassword,
      name: "Admin",
      role: "admin",
    },
  })
  console.log("✅ Created admin user:", admin.email)

  // Create demo customer
  const customerPassword = await bcrypt.hash("customer123", 10)
  const customer = await prisma.user.upsert({
    where: { email: "customer@example.com" },
    update: {},
    create: {
      email: "customer@example.com",
      password: customerPassword,
      name: "Demo Customer",
      role: "customer",
    },
  })
  console.log("✅ Created demo customer:", customer.email)

  // Create sweets
  for (const sweet of initialSweets) {
    await prisma.sweet.create({
      data: sweet,
    })
  }
  console.log(`✅ Created ${initialSweets.length} sweets`)

  console.log("🎉 Seeding complete!")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
