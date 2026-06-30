"""
A fake payment gateway for demo/coursework purposes.

No real money moves and no real card data is ever stored -- this just
simulates the shape of a payment provider response (transaction id,
success/fail, a tiny bit of latency-free "processing") so the frontend and
backend have a realistic payment flow to build against.

Swap this module out for a real Stripe/Razorpay integration later without
changing any of the calling code in views.py, since both return the same
shape: {"success": bool, "transaction_id": str, "message": str}.
"""

import random
import uuid


def charge(payment_method: str, amount: float, card_details: dict | None = None) -> dict:
    transaction_id = f"txn_{uuid.uuid4().hex[:16]}"

    if payment_method == "cash_on_delivery":
        return {
            "success": True,
            "transaction_id": transaction_id,
            "message": "Order confirmed. Pay with cash on delivery.",
        }

    if payment_method == "card" and card_details:
        # Simulate a declined card for a specific test number, like real
        # sandbox gateways do, so the frontend can demo a failure path.
        if card_details.get("card_number", "").replace(" ", "") == "4000000000000002":
            return {
                "success": False,
                "transaction_id": transaction_id,
                "message": "Card declined by issuing bank.",
            }

    # Everything else (card with a "normal" number, or upi) succeeds.
    success = random.random() > 0.02  # tiny random failure chance for realism
    return {
        "success": success,
        "transaction_id": transaction_id,
        "message": "Payment successful." if success else "Payment could not be processed.",
    }
