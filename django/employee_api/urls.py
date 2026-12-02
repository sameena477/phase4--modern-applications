from django.urls import path
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularSwaggerView,
)

from employee_api.views import employee_dashboard, employees_endpoint


urlpatterns = [
    path("", employee_dashboard, name="employee-dashboard"),
    path("employees/", employees_endpoint, name="employees"),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path(
        "api/docs/",
        SpectacularSwaggerView.as_view(url_name="schema"),
        name="swagger-ui",
    ),
]
