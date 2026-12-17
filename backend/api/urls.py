from django.urls import path

from . import views_countries, views_country_detail, views_health, views_regions

urlpatterns = [
    path('health', views_health.health, name='api-health-noslash'),
    path('health/', views_health.health, name='api-health'),
    path('countries', views_countries.country_list, name='api-countries-noslash'),
    path('countries/', views_countries.country_list, name='api-countries'),
    path('countries/<str:identifier>', views_country_detail.country_detail, name='api-country-detail-noslash'),
    path('countries/<str:identifier>/', views_country_detail.country_detail, name='api-country-detail'),
    path('regions', views_regions.region_list, name='api-regions-noslash'),
    path('regions/', views_regions.region_list, name='api-regions'),
]
