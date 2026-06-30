"""
Small helpers for turning MongoDB documents (which contain ObjectId and
datetime objects) into plain JSON-safe dicts for DRF Response objects.
"""

from bson import ObjectId


def serialize_doc(doc, id_field="id"):
    """Convert a single Mongo document into a JSON-safe dict.
    Renames _id -> id (as a string) and recursively handles ObjectId values
    and nested lists/dicts (e.g. order line items)."""
    if doc is None:
        return None

    out = {}
    for key, value in doc.items():
        if key == "_id":
            out[id_field] = str(value)
        elif isinstance(value, ObjectId):
            out[key] = str(value)
        elif isinstance(value, list):
            out[key] = [
                serialize_doc(v) if isinstance(v, dict) else
                (str(v) if isinstance(v, ObjectId) else v)
                for v in value
            ]
        elif isinstance(value, dict):
            out[key] = serialize_doc(value)
        else:
            out[key] = value
    return out


def serialize_many(docs):
    return [serialize_doc(d) for d in docs]
