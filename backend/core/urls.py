from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse
from django.urls import include, path


def health(request):
    return JsonResponse({"status": "ok"})


def api_root(request):
    return JsonResponse(
        {
            "menu_items": "/api/menu-items/",
            "categories": "/api/categories/",
            "cart": "/api/cart/",
            "checkout": "/api/checkout/",
            "orders": "/api/orders/",
            "users": "/api/users/",
            "health": "/health/",
        }
    )


urlpatterns = [
    path("health/", health, name="health"),
    path("api/", api_root, name="api-root"),
    path("api/", include("menu.urls")),
    path("api/", include("orders.urls")),
    path("api/users/", include("users.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)