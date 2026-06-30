from django.urls import path

from .views import (
    CartAddView,
    CartClearView,
    CartUpdateView,
    CartView,
    CheckoutView,
    OrderDetailView,
    OrderListView,
    OrderStatusUpdateView,
)

urlpatterns = [
    path("cart/", CartView.as_view(), name="cart"),
    path("cart/add/", CartAddView.as_view(), name="cart-add"),
    path("cart/update/", CartUpdateView.as_view(), name="cart-update"),
    path("cart/clear/", CartClearView.as_view(), name="cart-clear"),
    path("checkout/", CheckoutView.as_view(), name="checkout"),
    path("orders/", OrderListView.as_view(), name="order-list"),
    path("orders/<str:pk>/", OrderDetailView.as_view(), name="order-detail"),
    path("orders/<str:pk>/status/", OrderStatusUpdateView.as_view(), name="order-status-update"),
]
