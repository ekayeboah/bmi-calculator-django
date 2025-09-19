# calculator/urls.py
from django.urls import path
from . import views

app_name = 'calculator'

urlpatterns = [
    # main page
    path('', views.index, name='index'),
    # optional AJAX endpoint that returns JSON; accepts POST
    path('api/calculate/', views.calculate_api, name='calculate_api'),
]
