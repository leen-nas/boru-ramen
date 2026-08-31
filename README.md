# 🍜 Boru Ramen

**Boru Ramen** is a full stack web application for a small ramen restaurant. Customers can browse the menu, order online for dine in, pickup, or delivery, and reserve a table. Staff and admins get a role based dashboard to manage the menu, orders, and reservations. It is built with **Next.js** on the frontend and **NestJS** on the backend.

The idea behind it is a small counter that does a handful of bowls really well instead of a huge menu done badly, so the app is built around that same focus: a short menu and a clean, fast interface.

![Homepage](screenshots/01-homepage.png)

---

## ✨ What it does

**Customers** browse the menu, add items to a cart and check out (dine in, pickup, or delivery), track their order status live, save delivery addresses, and reserve tables.

**Staff** see incoming orders, update their status, and manage the reservations for the day.

**Admins** manage the full menu and categories, handle every order and reservation, and see a dashboard overview. Everything is controlled by role based permissions.

<details>
<summary>Full feature list</summary>

**Customer**
- Browse the menu by category (ramen, sides, drinks)
- Dish details with spice level, prep time, and dietary tags
- Cart and checkout (dine in, pickup, or delivery)
- Save and manage multiple delivery addresses
- Live order tracking (pending, preparing, ready, completed)
- Order history
- Table reservations, with the option to cancel a pending one
- Register and log in

**Staff**
- View and update all incoming orders
- View the day's reservations and assign tables
- Confirm or complete reservations

**Admin**
- Dashboard overview (today's orders, pending reservations, menu size)
- Create, edit, and delete menu items and categories
- Turn item availability on and off
- Manage all orders and reservations
- Role based access control (customer, staff, admin)
</details>

---

## 📸 Screenshots

### Menu
![Menu](screenshots/02-menu.png)

### Cart and checkout
![Cart](screenshots/03-cart.png)

### Order tracking
![Order tracking](screenshots/04-order-tracking.png)

### Reservations
![Reservations](screenshots/05-reservations.png)

### Admin dashboard
![Admin dashboard](screenshots/06-admin-dashboard.png)

### Admin, orders (kitchen view)
![Admin orders](screenshots/07-admin-orders.png)

### Admin, menu management
![Admin menu](screenshots/08-admin-menu.png)

---

## 🏗 How it is structured

```
Next.js (frontend, port 3001)
      |  REST API (JSON)
      v
NestJS (backend, port 3000)
      |  TypeORM
      v
MySQL (database)
```

The frontend never talks to the database directly. It calls the NestJS API, which checks the request, applies the rules and permissions, and then reads or writes to the database through TypeORM.

---

## 🛠 Tech stack

**Frontend**
- Next.js (App Router), React, TypeScript
- Tailwind CSS for styling
- Framer Motion for animations
- Zustand for cart and auth state

**Backend**
- NestJS, TypeScript
- TypeORM
- MySQL
- JWT authentication with Passport.js
- bcrypt for password hashing
- class validator for input validation
- Swagger for API documentation

---

## 📁 Project structure

```
boru-ramen/
├── backend/                 NestJS API
│   └── src/
│       ├── auth/            register, login, JWT, guards
│       ├── users/           user entity and roles
│       ├── menu/            menu items and categories
│       ├── orders/          checkout and order tracking
│       ├── reservations/    table booking
│       ├── common/          shared guards and decorators
│       └── config/          configuration
│
├── frontend/                Next.js app
│   └── src/
│       ├── app/             pages (menu, checkout, profile, admin, and so on)
│       ├── components/      reusable UI
│       ├── lib/             API client
│       └── store/           Zustand stores
│
└── screenshots/             images used in this README
```

---

## 🔐 Authentication and roles

- Login with JWT, and passwords are hashed with bcrypt
- Three roles: customer, staff, and admin
- Routes are protected by NestJS guards
- The token only stores the user id. The role is read from the database on every request, so if someone's role changes it applies right away without needing to log out and back in.

---

## 🚀 Running it locally

Clone the repo:
```bash
git clone https://github.com/leen-nas/boru-ramen.git
cd boru-ramen
```

Start the **backend** first:
```bash
cd backend
npm install
npm run start:dev
```
This runs on http://localhost:3000

Then start the **frontend** in a second terminal:
```bash
cd frontend
npm install
npm run dev
```
This runs on http://localhost:3001

---

## 🌐 Environment variables

Create a file called `.env` inside the `backend` folder:
```env
DB_HOST=
DB_PORT=
DB_USERNAME=
DB_PASSWORD=
DB_DATABASE=
JWT_SECRET=
```

Create a file called `.env.local` inside the `frontend` folder:
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

---

## 📚 API documentation (Swagger)

The backend comes with interactive Swagger documentation built in. Once the backend is running, open:

```
http://localhost:3000/api
```

From there you can see every endpoint and try it out directly in the browser. The main groups are Auth, Users, Menu, Categories, Orders, and Reservations.

---

## 🎨 Design notes

The look is minimal and Japanese inspired: a warm off white background, one red accent color, bold headings, and plenty of whitespace. The animations are kept small and purposeful so the focus stays on the food and ordering feels quick.

---

## 📈 Things I would add next

- QR code ordering at the table
- A kitchen display screen for incoming orders
- Waitlist handling for busy nights
- A loyalty and rewards system for regulars
- Ingredient availability tracking

---

## 👩‍💻 Author

Built by **Leen Nassar** during my internship at **World of Business**. I worked on the full stack myself, including the database schema, the NestJS API, the authentication and role system, and the Next.js frontend.

- GitHub: [@leen-nas](https://github.com/leen-nas)
