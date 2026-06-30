from django.urls import path

from .views import CategoryListView, MenuItemDetailView, MenuItemListCreateView

urlpatterns = [
    path("menu-items/", MenuItemListCreateView.as_view(), name="menu-item-list"),
    path("menu-items/<str:pk>/", MenuItemDetailView.as_view(), name="menu-item-detail"),
    path("categories/", CategoryListView.as_view(), name="category-list"),
]
