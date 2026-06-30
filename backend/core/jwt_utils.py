"""
JWT helpers built on PyJWT.

We issue two tokens on login/register:
  - access token (short-lived, sent with every request)
  - refresh token (long-lived, used only to mint a new access token)

Both tokens carry the user's Mongo _id (as "sub"), username, and role so
the rest of the app can authorize requests without hitting the database
on every single call.
"""

import uuid
from datetime import datetime, timezone

import jwt
from django.conf import settings

ACCESS = "access"
REFRESH = "refresh"


def _now():
    return datetime.now(timezone.utc)


def create_token(user, token_type):
    lifetime = (
        settings.JWT_ACCESS_TOKEN_LIFETIME
        if token_type == ACCESS
        else settings.JWT_REFRESH_TOKEN_LIFETIME
    )
    payload = {
        "sub": str(user["_id"]),
        "username": user["username"],
        "role": user.get("role", "customer"),
        "type": token_type,
        "iat": _now(),
        "exp": _now() + lifetime,
        "jti": str(uuid.uuid4()),
    }
    return jwt.encode(payload, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)


def create_token_pair(user):
    return {
        "access": create_token(user, ACCESS),
        "refresh": create_token(user, REFRESH),
    }


class TokenError(Exception):
    pass


def decode_token(token, expected_type=ACCESS):
    try:
        payload = jwt.decode(
            token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM]
        )
    except jwt.ExpiredSignatureError:
        raise TokenError("Token has expired")
    except jwt.InvalidTokenError:
        raise TokenError("Token is invalid")

    if payload.get("type") != expected_type:
        raise TokenError(f"Expected a {expected_type} token")

    return payload
