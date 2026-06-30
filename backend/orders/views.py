from datetime import datetime, timezone

from bson import ObjectId
from bson.errors import InvalidId
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from core.mongo import db
from core.permissions import IsAdminOrManager, IsAuthenticated
from core.serialization import serialize_doc, serialize_many

from .payments import charge
from .serializers import (
    CartAddSerializer,
    CartUpdateSerializer,
    CheckoutSerializer,
    OrderStatusUpdateSerializer,
)

TAX_RATE = 0.05
DELIVERY_FEE = 40.0
FREE_DELIVERY_THRESHOLD = 500.0


def _user_oid(request):
    return request.user._doc["_id"]


def _get_or_create_cart(user_id):
    cart = db.carts.find_one({"user_id": user_id})
    if not cart:
        cart_doc = {"user_id": user_id, "items": [], "updated_at": datetime.now(timezone.utc)}
        result = db.carts.insert_one(cart_doc)
        cart_doc["_id"] = result.inserted_id
        return cart_doc
    return cart


def _hydrate_cart(cart):
    """Attach full menu item details + line totals to each cart line, and
    compute subtotal/tax/delivery/total for the response."""
    lines = []
    subtotal = 0.0
    for line in cart.get("items", []):
        menu_item = db.menu_items.find_one({"_id": line["item_id"]})
        if not menu_item:
            continue
        line_total = float(menu_item["price"]) * line["quantity"]
        subtotal += line_total
        lines.append(
            {
                "item": serialize_doc(menu_item),
                "quantity": line["quantity"],
                "line_total": round(line_total, 2),
            }
        )

    delivery_fee = 0.0 if subtotal >= FREE_DELIVERY_THRESHOLD or subtotal == 0 else DELIVERY_FEE
    tax = round(subtotal * TAX_RATE, 2)
    total = round(subtotal + tax + delivery_fee, 2)

    return {
        "id": str(cart["_id"]),
        "items": lines,
        "subtotal": round(subtotal, 2),
        "tax": tax,
        "delivery_fee": delivery_fee,
        "free_delivery_threshold": FREE_DELIVERY_THRESHOLD,
        "total": total,
    }


class CartView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        cart = _get_or_create_cart(_user_oid(request))
        return Response(_hydrate_cart(cart))


class CartAddView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = CartAddSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        try:
            item_oid = ObjectId(data["item_id"])
        except (InvalidId, TypeError):
            return Response({"detail": "Invalid item_id."}, status=status.HTTP_400_BAD_REQUEST)

        if not db.menu_items.find_one({"_id": item_oid}):
            return Response({"detail": "Menu item not found."}, status=status.HTTP_404_NOT_FOUND)

        user_id = _user_oid(request)
        cart = _get_or_create_cart(user_id)

        existing_line = next((l for l in cart["items"] if l["item_id"] == item_oid), None)
        if existing_line:
            db.carts.update_one(
                {"_id": cart["_id"], "items.item_id": item_oid},
                {"$inc": {"items.$.quantity": data["quantity"]}},
            )
        else:
            db.carts.update_one(
                {"_id": cart["_id"]},
                {"$push": {"items": {"item_id": item_oid, "quantity": data["quantity"]}}},
            )

        db.carts.update_one({"_id": cart["_id"]}, {"$set": {"updated_at": datetime.now(timezone.utc)}})
        cart = db.carts.find_one({"_id": cart["_id"]})
        return Response(_hydrate_cart(cart))


class CartUpdateView(APIView):
    """Set (not increment) a line's quantity. quantity=0 removes the line."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = CartUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        try:
            item_oid = ObjectId(data["item_id"])
        except (InvalidId, TypeError):
            return Response({"detail": "Invalid item_id."}, status=status.HTTP_400_BAD_REQUEST)

        user_id = _user_oid(request)
        cart = _get_or_create_cart(user_id)

        if data["quantity"] == 0:
            db.carts.update_one({"_id": cart["_id"]}, {"$pull": {"items": {"item_id": item_oid}}})
        else:
            updated = db.carts.update_one(
                {"_id": cart["_id"], "items.item_id": item_oid},
                {"$set": {"items.$.quantity": data["quantity"]}},
            )
            if updated.matched_count == 0:
                db.carts.update_one(
                    {"_id": cart["_id"]},
                    {"$push": {"items": {"item_id": item_oid, "quantity": data["quantity"]}}},
                )

        db.carts.update_one({"_id": cart["_id"]}, {"$set": {"updated_at": datetime.now(timezone.utc)}})
        cart = db.carts.find_one({"_id": cart["_id"]})
        return Response(_hydrate_cart(cart))


class CartClearView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user_id = _user_oid(request)
        cart = _get_or_create_cart(user_id)
        db.carts.update_one({"_id": cart["_id"]}, {"$set": {"items": []}})
        cart = db.carts.find_one({"_id": cart["_id"]})
        return Response(_hydrate_cart(cart))


class CheckoutView(APIView):
    """Turns the current cart into an Order, runs it through the mock
    payment gateway, and empties the cart on success."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = CheckoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        user_id = _user_oid(request)
        cart = _get_or_create_cart(user_id)
        hydrated = _hydrate_cart(cart)

        if not hydrated["items"]:
            return Response({"detail": "Your cart is empty."}, status=status.HTTP_400_BAD_REQUEST)

        card_details = data.get("card_details")
        result = charge(data["payment_method"], hydrated["total"], card_details)

        order_items = [
            {
                "item_id": ObjectId(line["item"]["id"]),
                "name": line["item"]["name"],
                "price": float(line["item"]["price"]),
                "quantity": line["quantity"],
                "line_total": line["line_total"],
            }
            for line in hydrated["items"]
        ]

        now = datetime.now(timezone.utc)
        order_doc = {
            "user_id": user_id,
            "username": request.user.username,
            "items": order_items,
            "subtotal": hydrated["subtotal"],
            "tax": hydrated["tax"],
            "delivery_fee": hydrated["delivery_fee"],
            "total": hydrated["total"],
            "delivery_address": data["delivery_address"],
            "payment": {
                "method": data["payment_method"],
                "status": "paid" if result["success"] else "failed",
                "transaction_id": result["transaction_id"],
            },
            "status": "confirmed" if result["success"] else "pending",
            "status_history": [
                {"status": "confirmed" if result["success"] else "pending", "at": now}
            ],
            "created_at": now,
            "updated_at": now,
        }
        insert_result = db.orders.insert_one(order_doc)
        order_doc["_id"] = insert_result.inserted_id

        if result["success"]:
            db.carts.update_one({"_id": cart["_id"]}, {"$set": {"items": []}})

        response_payload = serialize_doc(order_doc)
        response_payload["payment_message"] = result["message"]
        http_status = status.HTTP_201_CREATED if result["success"] else status.HTTP_402_PAYMENT_REQUIRED
        return Response(response_payload, status=http_status)


class OrderListView(APIView):
    """Customers see their own orders; admins/managers see every order."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.get("role") in ("admin", "manager"):
            query = {}
            status_filter = request.query_params.get("status")
            if status_filter:
                query["status"] = status_filter
        else:
            query = {"user_id": _user_oid(request)}

        orders = db.orders.find(query).sort("created_at", -1)
        return Response(serialize_many(orders))


class OrderDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        try:
            oid = ObjectId(pk)
        except (InvalidId, TypeError):
            return Response({"detail": "Invalid order id."}, status=status.HTTP_400_BAD_REQUEST)

        order = db.orders.find_one({"_id": oid})
        if not order:
            return Response({"detail": "Order not found."}, status=status.HTTP_404_NOT_FOUND)

        is_owner = order.get("user_id") == _user_oid(request)
        is_staff = request.user.get("role") in ("admin", "manager")
        if not (is_owner or is_staff):
            return Response({"detail": "Not allowed."}, status=status.HTTP_403_FORBIDDEN)

        return Response(serialize_doc(order))


class OrderStatusUpdateView(APIView):
    """Admin/manager only: progress an order through its lifecycle."""

    permission_classes = [IsAdminOrManager]

    def patch(self, request, pk):
        try:
            oid = ObjectId(pk)
        except (InvalidId, TypeError):
            return Response({"detail": "Invalid order id."}, status=status.HTTP_400_BAD_REQUEST)

        serializer = OrderStatusUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        new_status = serializer.validated_data["status"]

        order = db.orders.find_one({"_id": oid})
        if not order:
            return Response({"detail": "Order not found."}, status=status.HTTP_404_NOT_FOUND)

        now = datetime.now(timezone.utc)
        db.orders.update_one(
            {"_id": oid},
            {
                "$set": {"status": new_status, "updated_at": now},
                "$push": {"status_history": {"status": new_status, "at": now}},
            },
        )
        order = db.orders.find_one({"_id": oid})
        return Response(serialize_doc(order))
