from decimal import Decimal

from rest_framework import serializers

CATEGORY_CHOICES = ["Appetizers", "Mains", "Desserts", "Drinks", "Sides"]


class MenuItemSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=100)
    description = serializers.CharField(required=False, allow_blank=True, default="")
    price = serializers.DecimalField(max_digits=8, decimal_places=2, min_value=Decimal("0"))
    category = serializers.ChoiceField(choices=CATEGORY_CHOICES)
    available = serializers.BooleanField(required=False, default=True)
    image_url = serializers.CharField(required=False, allow_blank=True, default="")
