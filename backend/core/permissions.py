from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsAuthenticated(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and getattr(request.user, "is_authenticated", False))


class IsAdminOrManager(BasePermission):
    """Allows full access to admin/manager roles, read-only for everyone else."""

    def has_permission(self, request, view):
        
        if request.method in SAFE_METHODS:
            return True
        user = request.user
        if not user or not getattr(user, "is_authenticated", False):
            return False
        return user.get("role") in ("admin", "manager")


class IsOwnerOrAdmin(BasePermission):
    """Object-level check for things like orders: the owner or an admin/manager."""

    def has_object_permission(self, request, view, obj):
        user = request.user
        if not user or not getattr(user, "is_authenticated", False):
            return False
        if user.get("role") in ("admin", "manager"):
            return True
        return str(obj.get("user_id")) == user.id
