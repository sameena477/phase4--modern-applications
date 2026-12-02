from rest_framework import serializers, status
from rest_framework.response import Response
from rest_framework.views import APIView
from drf_spectacular.utils import extend_schema
from django.shortcuts import render

from employee_api.services import (
    EmployeeAlreadyExistsError,
    create_employee,
    list_employees,
)


def employee_dashboard(request):
    return render(request, "employee_api/index.html")


class EmployeeSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    name = serializers.CharField()
    age = serializers.IntegerField()
    salary = serializers.FloatField()
    designation = serializers.CharField()


class EmployeesEndpoint(APIView):
    @extend_schema(
        operation_id="employees_list",
        summary="List employees",
        responses=EmployeeSerializer(many=True),
    )
    def get(self, request):
        return Response(list_employees())

    @extend_schema(
        operation_id="employees_create",
        summary="Add an employee",
        request=EmployeeSerializer,
        responses={201: EmployeeSerializer},
    )
    def post(self, request):
        serializer = EmployeeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            employee = create_employee(serializer.validated_data)
        except EmployeeAlreadyExistsError as error:
            return Response(
                {"error": str(error)},
                status=status.HTTP_409_CONFLICT,
            )

        return Response(employee, status=status.HTTP_201_CREATED)


employees_endpoint = EmployeesEndpoint.as_view()
