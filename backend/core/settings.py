"""
Django settings for the Restaurant Menu Manager API.

This project intentionally does NOT use Django's ORM / SQL database for
application data. All app data (users, menu items, carts, orders) lives in
MongoDB and is accessed directly through PyMongo (see core/mongo.py).

Django's auth/session/admin apps that normally require a SQL database are
left out of INSTALLED_APPS so no SQLite/Postgres database is needed at all.
"""

import os
from datetime import timedelta
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

SECRET_KEY = os.environ.get("DJ_SECRET", "django-insecure-dev-only-change-me")
DEBUG = os.environ.get("DJ_DEBUG", "True") == "True"
ALLOWED_HOSTS = ["*"]

INSTALLED_APPS = [
    "django.contrib.staticfiles",
    "rest_framework",
    "corsheaders",
    "menu",
    "users",
    "orders",
]

MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.common.CommonMiddleware",
]

ROOT_URLCONF = "core.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.debug",
                "django.template.context_processors.request",
            ],
        },
    },
]

WSGI_APPLICATION = "core.wsgi.application"

# No SQL database is configured on purpose -- everything lives in MongoDB.
DATABASES = {}

STATIC_URL = "static/"
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# --- CORS -------------------------------------------------------------
_cors_origin = os.environ.get("CORS_ORIGIN", "http://localhost:5173")
CORS_ALLOWED_ORIGINS = [o.strip() for o in _cors_origin.split(",") if o.strip()]
CORS_ALLOW_CREDENTIALS = True

# --- MongoDB ------------------------------------------------------------
MONGO_URI = os.environ.get("MONGO_URI", "mongodb://localhost:27017")
MONGO_DB_NAME = os.environ.get("MONGO_DB_NAME", "restaurant_menu_db")

# --- JWT ------------------------------------------------------------
JWT_SECRET = os.environ.get("JWT_SECRET", "jwt-dev-only-change-me")
JWT_ALGORITHM = "HS256"
JWT_ACCESS_TOKEN_LIFETIME = timedelta(
    minutes=int(os.environ.get("JWT_ACCESS_TOKEN_MINUTES", "15"))
)
JWT_REFRESH_TOKEN_LIFETIME = timedelta(
    days=int(os.environ.get("JWT_REFRESH_TOKEN_DAYS", "7"))
)

# --- DRF ------------------------------------------------------------
# UNAUTHENTICATED_USER is pinned to our own AnonymousUser so DRF never
# tries to import django.contrib.auth.models.User (which would require
# contenttypes + a SQL database that this project doesn't have).
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": (
        "core.authentication.JWTAuthentication",
    ),
    "DEFAULT_PERMISSION_CLASSES": (
        "rest_framework.permissions.AllowAny",
    ),
    "EXCEPTION_HANDLER": "core.exceptions.custom_exception_handler",
    "UNAUTHENTICATED_USER": "core.authentication.AnonymousUser",
}

# Media (for menu item images)
MEDIA_URL = "/media/"
MEDIA_ROOT = BASE_DIR / "media"
DATA_UPLOAD_MAX_MEMORY_SIZE = 10 * 1024 * 1024  # 10MB
