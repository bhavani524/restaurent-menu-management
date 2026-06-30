"""
These aren't ModelSerializers (there's no Django model -- users live in
MongoDB as plain dicts). They're used purely for input validation so views
stay thin and consistent with DRF conventions.
"""

from rest_framework import serializers

ROLE_CHOICES = [
    ("admin", "Admin"),
    ("manager", "Manager"),
    ("staff", "Staff"),
    ("customer", "Customer"),
]


class RegisterSerializer(serializers.Serializer):
    username = serializers.CharField(min_length=3, max_length=50)
    email = serializers.EmailField(required=False, allow_blank=True, default="")
    password = serializers.CharField(min_length=6, write_only=True)
    # Only used by an already-authenticated admin creating staff accounts.
    # Public registration always becomes "customer" regardless of this field.
    role = serializers.ChoiceField(choices=ROLE_CHOICES, required=False, default="customer")


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)


class RefreshSerializer(serializers.Serializer):
    refresh = serializers.CharField()


class UpdateProfileSerializer(serializers.Serializer):
    email = serializers.EmailField(required=False, allow_blank=True)
    phone = serializers.CharField(required=False, allow_blank=True, max_length=20)
    address = serializers.CharField(required=False, allow_blank=True, max_length=255)
