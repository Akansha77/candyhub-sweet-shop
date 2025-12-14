# 🍬 CandyHub - Sweet Shop Management System

A full-stack Sweet Shop Management System built with Next.js, TypeScript, Prisma, and SQLite. This application demonstrates modern web development practices including RESTful API design, JWT authentication, and Test-Driven Development (TDD).

![CandyHub Banner](./public/colorful-candy-display.png)

## ✨ Features

### 🛒 Customer Features
- **Browse Sweets**: View all available sweets with beautiful card displays
- **Search & Filter**: Search by name/description, filter by category
- **Shopping Cart**: Add items to cart, update quantities, remove items
- **Secure Checkout**: Complete purchase flow with order confirmation
- **User Authentication**: Register and login with JWT-based authentication

### 👨‍💼 Admin Features
- **Dashboard**: View sales statistics, total orders, and inventory overview
- **Product Management**: Add, edit, and delete sweets
- **Inventory Control**: Restock items directly from the admin panel
- **Order History**: View all customer orders

### 🔒 Security
- JWT-based authentication
- Password hashing with bcrypt
- Protected API routes
- Role-based access control (Admin/Customer)

## 🛠️ Tech Stack

| Category | Technology |
|----------|------------|
| **Frontend** | Next.js 16, React 19, TypeScript |
| **Styling** | Tailwind CSS, Radix UI, Lucide Icons |
| **Backend** | Next.js API Routes |
| **Database** | SQLite with Prisma ORM |
| **Authentication** | JWT (jsonwebtoken), bcryptjs |
| **Testing** | Jest, Testing Library |

## 📁 Project Structure

```
sweet-shop-management-system/
├── app/
│   ├── api/                    # API Routes
│   │   ├── auth/
│   │   │   ├── login/          # POST /api/auth/login
│   │   │   ├── register/       # POST /api/auth/register
│   │   │   └── me/             # GET /api/auth/me
│   │   ├── sweets/
│   │   │   ├── route.ts        # GET, POST /api/sweets
│   │   │   ├── search/         # GET /api/sweets/search
│   │   │   └── [id]/
│   │   │       ├── route.ts    # GET, PUT, DELETE /api/sweets/:id
│   │   │       ├── purchase/   # POST /api/sweets/:id/purchase
│   │   │       └── restock/    # POST /api/sweets/:id/restock
│   │   └── orders/             # GET, POST /api/orders
│   ├── admin/                  # Admin dashboard page
│   ├── cart/                   # Shopping cart page
│   ├── checkout/               # Checkout page
│   ├── login/                  # Login page
│   ├── signup/                 # Registration page
│   └── page.tsx                # Homepage
├── components/                 # React components
├── lib/
│   ├── api-client.ts           # API client helper
│   ├── auth.ts                 # JWT utilities
│   ├── auth-context.tsx        # Auth context provider
│   ├── cart-context.tsx        # Cart context provider
│   └── prisma.ts               # Prisma client singleton
├── prisma/
│   ├── schema.prisma           # Database schema
│   ├── seed.ts                 # Database seeder
│   └── migrations/             # Database migrations
├── __tests__/                  # Test files
│   └── api/
│       ├── auth.test.ts
│       ├── sweets.test.ts
│       └── inventory.test.ts
└── package.json
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or pnpm

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/sweet-shop-management-system.git
   cd sweet-shop-management-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   DATABASE_URL="file:./dev.db"
   JWT_SECRET="your-super-secret-jwt-key"
   ```

4. **Initialize the database**
   ```bash
   npx prisma migrate dev --name init
   ```

5. **Seed the database**
   ```bash
   npx prisma db seed
   ```

6. **Start the development server**
   ```bash
   npm run dev
   ```

7. **Open the application**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

### Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@sweetshop.com | admin123 |
| Customer | customer@example.com | customer123 |

## 📡 API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register a new user | No |
| POST | `/api/auth/login` | Login and get JWT token | No |
| GET | `/api/auth/me` | Get current user info | Yes |

### Sweets

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/sweets` | Get all sweets | No |
| POST | `/api/sweets` | Create a new sweet | Admin |
| GET | `/api/sweets/search` | Search sweets | No |
| GET | `/api/sweets/:id` | Get a single sweet | No |
| PUT | `/api/sweets/:id` | Update a sweet | Admin |
| DELETE | `/api/sweets/:id` | Delete a sweet | Admin |

### Inventory

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/sweets/:id/purchase` | Purchase a sweet | Yes |
| POST | `/api/sweets/:id/restock` | Restock a sweet | Admin |

### Orders

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/orders` | Get orders | Yes |
| POST | `/api/orders` | Create an order | Yes |

## 🧪 Testing

### Run Tests
```bash
npm test
```

### Run Tests with Coverage
```bash
npm run test:coverage
```

### Watch Mode
```bash
npm run test:watch
```

### Test Report

```
Test Suites: 3 passed, 3 total
Tests:       38 passed, 38 total
Snapshots:   0 total
Time:        2.637 s
```

## 📸 Screenshots

### Homepage
The homepage displays featured sweets and allows users to browse all products with search and filter capabilities.

### Admin Dashboard
The admin dashboard provides an overview of sales, inventory management, and order history.

### Shopping Cart
Users can view their cart, update quantities, and proceed to checkout.

### Checkout
A complete checkout flow with order confirmation.

## 🤖 My AI Usage

### Tools Used
- **GitHub Copilot** - Used throughout development for code suggestions and autocompletion
- **Claude (Anthropic)** - Used for architectural decisions, debugging, and code review

### How AI Was Used

1. **Project Architecture**: Used AI to brainstorm and refine the API endpoint structure, ensuring RESTful design principles were followed.

2. **Database Schema Design**: AI helped design the Prisma schema with appropriate relationships between User, Sweet, Order, and OrderItem models.

3. **Authentication Implementation**: AI assisted in implementing JWT-based authentication with proper token signing, verification, and middleware patterns.

4. **Unit Tests**: AI generated initial test cases following TDD principles, which were then customized and expanded to cover edge cases.

5. **API Route Implementation**: Used AI for boilerplate generation of Next.js API routes, then manually refined validation logic and error handling.

6. **Frontend-Backend Integration**: AI helped create the API client helper and update React contexts to use the real API instead of localStorage.

7. **Documentation**: AI assisted in creating this comprehensive README with proper formatting and structure.

### Reflection on AI Impact

AI tools significantly accelerated the development process by:
- Reducing boilerplate code writing time by ~60%
- Providing immediate feedback on code patterns and best practices
- Helping identify edge cases in testing that might have been overlooked
- Streamlining documentation creation

However, human oversight was essential for:
- Making architectural decisions aligned with project requirements
- Ensuring code quality and security best practices
- Testing the actual functionality end-to-end
- Customizing generated code to fit specific use cases

## 📝 Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm test` | Run tests |
| `npm run test:coverage` | Run tests with coverage |
| `npm run db:migrate` | Run database migrations |
| `npm run db:seed` | Seed the database |
| `npm run db:studio` | Open Prisma Studio |

## 🎨 Design Decisions

1. **Gradient Color Scheme**: Pink to purple gradients were chosen to create a fun, candy-themed aesthetic.

2. **Card-Based Layout**: Sweets are displayed in cards with images, prices, and quick actions for better UX.

3. **Real-time Stock Updates**: Stock levels update in real-time after purchases and restocks.

4. **Responsive Design**: The application is fully responsive and works on mobile, tablet, and desktop.

## 🔮 Future Improvements

- [ ] Add payment gateway integration (Stripe)
- [ ] Implement email notifications
- [ ] Add product reviews and ratings
- [ ] Create a wishlist feature
- [ ] Add order tracking
- [ ] Implement caching with Redis
- [ ] Add image upload for products
- [ ] Deploy to Vercel/Railway

## 📄 License

This project is licensed under the MIT License.

## 👤 Author

**Anshu**  
Built with ❤️ as part of the TDD Kata challenge - December 2024

### Contact
- GitHub: [@anshu](https://github.com/anshu)
- Project developed for academic purposes

---

**Disclaimer**: This is an educational project demonstrating full-stack development with TDD principles. Payment processing is simulated and no real transactions occur.
