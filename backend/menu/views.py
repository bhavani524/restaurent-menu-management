import os
import uuid
from datetime import datetime, timezone

from bson import ObjectId
from bson.errors import InvalidId
from django.conf import settings
from rest_framework import status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from core.mongo import db
from core.permissions import IsAdminOrManager
from core.serialization import serialize_doc, serialize_many

from .serializers import CATEGORY_CHOICES, MenuItemSerializer


def _save_image(file_obj):
    """Save an uploaded image under MEDIA_ROOT/menu_images and return its
    public URL path. Returns '' if no file was given."""
    if not file_obj:
        return ""
    ext = os.path.splitext(file_obj.name)[1]
    filename = f"{uuid.uuid4().hex}{ext}"
    target_dir = os.path.join(settings.MEDIA_ROOT, "menu_images")
    os.makedirs(target_dir, exist_ok=True)
    target_path = os.path.join(target_dir, filename)
    with open(target_path, "wb") as out:
        for chunk in file_obj.chunks():
            out.write(chunk)
    return f"{settings.MEDIA_URL}menu_images/{filename}"


class MenuItemListCreateView(APIView):
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    permission_classes = [IsAdminOrManager]

    def get(self, request):
        query = {}
        category = request.query_params.get("category")
        if category and category != "All":
            query["category"] = category

        search = request.query_params.get("search")
        if search:
            query["name"] = {"$regex": search, "$options": "i"}

        items = db.menu_items.find(query).sort([("category", 1), ("name", 1)])
        return Response(serialize_many(items))

    def post(self, request):
        serializer = MenuItemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = dict(serializer.validated_data)
        data["price"] = float(data["price"])

        image_file = request.FILES.get("image")
        if image_file:
            data["image_url"] = _save_image(image_file)

        data["created_at"] = datetime.now(timezone.utc)
        result = db.menu_items.insert_one(data)
        data["_id"] = result.inserted_id
        return Response(serialize_doc(data), status=status.HTTP_201_CREATED)


class MenuItemDetailView(APIView):
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    permission_classes = [IsAdminOrManager]

    def _get_object_id(self, pk):
        try:
            return ObjectId(pk)
        except (InvalidId, TypeError):
            return None

    def get(self, request, pk):
        oid = self._get_object_id(pk)
        item = db.menu_items.find_one({"_id": oid}) if oid else None
        if not item:
            return Response({"detail": "Menu item not found."}, status=status.HTTP_404_NOT_FOUND)
        return Response(serialize_doc(item))

    def put(self, request, pk):
        oid = self._get_object_id(pk)
        existing = db.menu_items.find_one({"_id": oid}) if oid else None
        if not existing:
            return Response({"detail": "Menu item not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = MenuItemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = dict(serializer.validated_data)
        data["price"] = float(data["price"])

        image_file = request.FILES.get("image")
        if image_file:
            data["image_url"] = _save_image(image_file)
        elif not data.get("image_url"):
            data["image_url"] = existing.get("image_url", "")

        db.menu_items.update_one({"_id": oid}, {"$set": data})
        updated = db.menu_items.find_one({"_id": oid})
        return Response(serialize_doc(updated))

    def delete(self, request, pk):
        oid = self._get_object_id(pk)
        result = db.menu_items.delete_one({"_id": oid}) if oid else None
        if not result or result.deleted_count == 0:
            return Response({"detail": "Menu item not found."}, status=status.HTTP_404_NOT_FOUND)
        return Response(status=status.HTTP_204_NO_CONTENT)


class CategoryListView(APIView):
    def get(self, request):
        return Response(CATEGORY_CHOICES)
