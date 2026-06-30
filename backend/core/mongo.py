"""
Single shared MongoDB connection for the whole project.

Import `db` from this module anywhere you need to read/write Mongo:

    from core.mongo import db
    db.menu_items.find({...})

A new MongoClient is created once per process (PyMongo manages its own
connection pool internally, so we don't need to open/close connections
per-request).
"""

from django.conf import settings
from pymongo import MongoClient
from pymongo.server_api import ServerApi

_client = None
_db = None


def get_client():
    global _client
    if _client is None:
        # server_api=ServerApi("1") is the Atlas-recommended stable API pin.
        _client = MongoClient(settings.MONGO_URI, server_api=ServerApi("1"))
    return _client


def get_db():
    global _db
    if _db is None:
        _db = get_client()[settings.MONGO_DB_NAME]
    return _db


class _LazyDB:
    """Lets other modules do `from core.mongo import db` and use db.collection
    right away, without forcing connection at import time (Django settings
    aren't ready yet when modules are first imported)."""

    def __getattr__(self, name):
        return getattr(get_db(), name)

    def __getitem__(self, name):
        return get_db()[name]


db = _LazyDB()
