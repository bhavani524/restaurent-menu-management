from datetime import datetime, timezone

import bcrypt
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from core.jwt_utils import REFRESH, TokenError, create_token, create_token_pair, decode_token
from core.mongo import db
from core.permissions import IsAuthenticated
from core.serialization import serialize_doc

from .serializers import LoginSerializer, RefreshSerializer, RegisterSerializer, UpdateProfileSerializer


def _public_user(doc):
    """Strip the password hash before sending a user doc back to the client."""
    safe = serialize_doc(doc)
    safe.pop("password", None)
    return safe


class RegisterView(APIView):
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        if db.users.find_one({"username": data["username"]}):
            return Response(
                {"detail": "That username is already taken."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        password_hash = bcrypt.hashpw(data["password"].encode(), bcrypt.gensalt()).decode()
        user_doc = {
            "username": data["username"],
            "email": data.get("email", ""),
            "password": password_hash,
            "role": "customer",  # public signup is always a customer
            "phone": "",
            "address": "",
            "created_at": datetime.now(timezone.utc),
        }
        result = db.users.insert_one(user_doc)
        user_doc["_id"] = result.inserted_id

        tokens = create_token_pair(user_doc)
        return Response(
            {"user": _public_user(user_doc), **tokens},
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        user_doc = db.users.find_one({"username": data["username"]})
        if not user_doc or not bcrypt.checkpw(
            data["password"].encode(), user_doc["password"].encode()
        ):
            return Response(
                {"detail": "Incorrect username or password."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        tokens = create_token_pair(user_doc)
        return Response({"user": _public_user(user_doc), **tokens})


class RefreshView(APIView):
    def post(self, request):
        serializer = RefreshSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            payload = decode_token(serializer.validated_data["refresh"], expected_type=REFRESH)
        except TokenError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_401_UNAUTHORIZED)

        # Re-fetch the user so a role change or deletion is reflected immediately.
        from bson import ObjectId

        user_doc = db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user_doc:
            return Response({"detail": "User no longer exists."}, status=status.HTTP_401_UNAUTHORIZED)

        from core.jwt_utils import ACCESS

        access = create_token(user_doc, ACCESS)
        return Response({"access": access})


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user_doc = db.users.find_one({"_id": request.user._doc["_id"]})
        return Response(_public_user(user_doc))

    def patch(self, request):
        serializer = UpdateProfileSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        updates = {k: v for k, v in serializer.validated_data.items() if v is not None}
        if updates:
            db.users.update_one({"_id": request.user._doc["_id"]}, {"$set": updates})
        user_doc = db.users.find_one({"_id": request.user._doc["_id"]})
        return Response(_public_user(user_doc))
