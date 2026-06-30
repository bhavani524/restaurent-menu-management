"""
Custom DRF authentication backend.

Reads the "Authorization: Bearer <token>" header, validates the JWT, then
loads the corresponding user document from MongoDB so `request.user` works
just like it would with Django's built-in auth -- except the "user" here
is a plain dict from Mongo, not a User model instance.
"""

from bson import ObjectId
from bson.errors import InvalidId
from rest_framework import authentication, exceptions

from core.jwt_utils import ACCESS, TokenError, decode_token
from core.mongo import db


class MongoUser:
    """Thin wrapper so request.user behaves like a normal user object
    (supports .is_authenticated, attribute access, and dict-style access)."""

    def __init__(self, doc):
        self._doc = doc
        self.is_authenticated = True

    def __getattr__(self, item):
        try:
            return self._doc[item]
        except KeyError:
            raise AttributeError(item)

    def __getitem__(self, item):
        return self._doc[item]

    def get(self, item, default=None):
        return self._doc.get(item, default)

    @property
    def id(self):
        return str(self._doc["_id"])

    @property
    def is_staff(self):
        return self._doc.get("role") in ("admin", "manager", "staff")


class AnonymousUser:
    is_authenticated = False
    is_staff = False


class JWTAuthentication(authentication.BaseAuthentication):
    keyword = "Bearer"

    def authenticate_header(self, request):
        # Without this, DRF can't distinguish "not authenticated" (401) from
        # "authenticated but not allowed" (403), and silently downgrades
        # auth failures to a confusing 403. This ensures bad/expired/missing
        # tokens always come back as a clear 401.
        return self.keyword

    def authenticate(self, request):
        header = authentication.get_authorization_header(request).decode("utf-8")
        if not header or not header.startswith(self.keyword + " "):
            return None  # no credentials supplied -> let permission classes decide

        token = header[len(self.keyword) + 1:].strip()
        try:
            payload = decode_token(token, expected_type=ACCESS)
        except TokenError as exc:
            raise exceptions.AuthenticationFailed(str(exc))

        try:
            user_id = ObjectId(payload["sub"])
        except (InvalidId, TypeError):
            raise exceptions.AuthenticationFailed("Invalid token subject")

        user_doc = db.users.find_one({"_id": user_id})
        if not user_doc:
            raise exceptions.AuthenticationFailed("User no longer exists")

        return (MongoUser(user_doc), token)