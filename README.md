# Zestora — Restaurant Menu & Ordering App

A full-stack restaurant menu manager and food-ordering app.

- **Frontend:** React 19 + Vite + Tailwind CSS v4 + React Router
- **Backend:** Django + Django REST Framework
- **Database:** MongoDB (Atlas), accessed directly via PyMongo — no Django ORM/SQL database involved
- **Auth:** Custom JWT (access + refresh tokens), hand-rolled with PyJWT — no SimpleJWT, because SimpleJWT is built around Django's ORM `User` model, which this project doesn't use

## Why no Django ORM for app data?

Django's `models.Model` / migrations system is built for SQL databases.
Bolting it onto MongoDB requires a compatibility shim (e.g. `djongo`), which
tends to break on Django version upgrades and hides what's actually happening
in your database calls. Since the goal here is to actually use MongoDB,
this project talks to Mongo directly with PyMongo: collections, documents,
and queries you can see and reason about, with DRF used only for routing,
request parsing, and response formatting.

The trade-off: there's no Django admin site and no `makemigrations` —
collections are created on first write, and there's no schema enforcement
beyond what the DRF serializers check on the way in.

## Project structure

```
restaurant-menu/
├── backend/
│   ├── core/             # settings, urls, Mongo connection, JWT auth, permissions
│   ├── users/            # register, login, refresh, profile
│   ├── menu/             # menu item CRUD (admin/manager only to write, public to read)
│   ├── orders/           # cart, checkout (mock payment), order history, status updates
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api/           # axios client + endpoint wrappers
    │   ├── context/       # AuthContext, CartContext
    │   ├── components/    # Nav, MenuCard, CartDrawer, ItemForm, route guards
    │   └── pages/         # Home, Login, Register, Checkout, OrderHistory, OrderDetail, Admin
    └── .env.example
```

## 1. MongoDB Atlas setup

1. Create a free cluster at https://www.mongodb.com/cloud/atlas.
2. Under **Database Access**, create a database user with a username/password.
3. Under **Network Access**, add your current IP (or `0.0.0.0/0` for local dev only — don't do this in production).
4. Click **Connect** → **Drivers** → copy the connection string. It looks like:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
5. You'll paste this into the backend `.env` file in step 2 below (add your db name before the `?`).

## 2. Backend setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS/Linux

pip install -r requirements.txt

copy .env.example .env         # Windows: copy, macOS/Linux: cp
```

Edit `.env`:
```
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/restaurant_menu_db?retryWrites=true&w=majority
MONGO_DB_NAME=restaurant_menu_db
JWT_SECRET=some-long-random-string
DJ_SECRET=another-long-random-string
```

Run the server:
```bash
python manage.py runserver
```

The API is now live at `http://localhost:8000/api/`. No `migrate` step is
needed — there's no SQL database. Visiting `http://localhost:8000/api/`
shows a JSON list of available endpoints.

### Creating your first admin user

Public registration always creates a `customer`. To get an admin account
(needed to add menu items), register normally, then promote yourself
directly in Atlas: open your cluster → **Browse Collections** →
`restaurant_menu_db.users` → find your user document → edit `role` to
`"admin"`. Sign out and back in on the frontend afterwards so your JWT
picks up the new role.

## 3. Frontend setup

```bash
cd frontend
npm install
copy .env.example .env          # Windows: copy, macOS/Linux: cp
npm run dev
```

The app is now live at `http://localhost:5173`.

## API overview

| Endpoint | Method | Auth | Purpose |
|---|---|---|---|
| `/api/users/register/` | POST | — | Create a customer account, returns tokens |
| `/api/users/login/` | POST | — | Returns access + refresh tokens |
| `/api/users/token/refresh/` | POST | — | Exchange a refresh token for a new access token |
| `/api/users/me/` | GET/PATCH | JWT | View/update your profile |
| `/api/menu-items/` | GET | — | List menu items (`?category=Mains&search=...`) |
| `/api/menu-items/` | POST | JWT (admin/manager) | Create a menu item (multipart for image upload) |
| `/api/menu-items/<id>/` | PUT/DELETE | JWT (admin/manager) | Update/delete a menu item |
| `/api/categories/` | GET | — | List category names |
| `/api/cart/` | GET | JWT | View your cart with computed totals |
| `/api/cart/add/` | POST | JWT | Add an item (or increase its quantity) |
| `/api/cart/update/` | POST | JWT | Set a line's quantity (`0` removes it) |
| `/api/cart/clear/` | POST | JWT | Empty your cart |
| `/api/checkout/` | POST | JWT | Place an order; runs the (mock) payment and clears the cart on success |
| `/api/orders/` | GET | JWT | Your orders (or all orders, if admin/manager) |
| `/api/orders/<id>/` | GET | JWT | Order detail (owner or staff only) |
| `/api/orders/<id>/status/` | PATCH | JWT (admin/manager) | Progress an order's status |

## Payments

`orders/payments.py` simulates a payment gateway — no real money moves and
card details are never stored. It's there so the checkout flow has a
realistic shape (transaction IDs, a success/decline path) to build against.
Swap in a real provider (Stripe, Razorpay, etc.) by replacing the `charge()`
function; the rest of the checkout view doesn't need to change.

To see a simulated decline in the demo, pay by card using the number
`4000000000000002`.

## Notes on the redesign

The original version of this project mixed a README that described a
MongoDB/MongoEngine backend with a `settings.py` that actually used SQLite
through the Django ORM, and had JWT routes that fell back to a "JWT
unavailable" error because `djangorestframework-simplejwt` wasn't wired up
correctly. This rebuild makes good on the original intent: MongoDB is the
real datastore (via PyMongo) and JWT auth is fully implemented end-to-end,
with role-based permissions (`customer` vs `admin`/`manager`) and a richer
order/payment flow (tax, delivery fee, free-delivery threshold, delivery
address, payment method selection, and an order status timeline).
