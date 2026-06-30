from rest_framework import serializers

PAYMENT_METHODS = ["card", "upi", "cash_on_delivery"]
ORDER_STATUS = ["pending", "confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"]
PAYMENT_STATUS = ["pending", "paid", "failed", "refunded"]


class CartAddSerializer(serializers.Serializer):
    item_id = serializers.CharField()
    quantity = serializers.IntegerField(min_value=1, default=1)


class CartUpdateSerializer(serializers.Serializer):
    item_id = serializers.CharField()
    quantity = serializers.IntegerField(min_value=0)


class DeliveryAddressSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=100)
    phone = serializers.CharField(max_length=20)
    line1 = serializers.CharField(max_length=200)
    city = serializers.CharField(max_length=100)
    postal_code = serializers.CharField(max_length=20)
    notes = serializers.CharField(required=False, allow_blank=True, default="")


class CardDetailsSerializer(serializers.Serializer):
    """Mock card capture -- never stored. Only used to simulate a charge."""

    card_number = serializers.CharField(max_length=19)
    expiry = serializers.CharField(max_length=7)
    cvv = serializers.CharField(max_length=4)
    name_on_card = serializers.CharField(max_length=100)


class CheckoutSerializer(serializers.Serializer):
    delivery_address = DeliveryAddressSerializer()
    payment_method = serializers.ChoiceField(choices=PAYMENT_METHODS)
    card_details = CardDetailsSerializer(required=False)

    def validate(self, attrs):
        if attrs["payment_method"] in ("card", "upi") and not attrs.get("card_details"):
            # For UPI we don't strictly need card details, but for this mock
            # flow we just require *some* payment detail for non-COD orders.
            if attrs["payment_method"] == "card":
                raise serializers.ValidationError(
                    {"card_details": "Card details are required for card payments."}
                )
        return attrs


class OrderStatusUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=ORDER_STATUS)
