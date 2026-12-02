import json

from django.test import SimpleTestCase

from employee_api.repositories import employee_repository


class EmployeesEndpointTests(SimpleTestCase):
    def setUp(self):
        employee_repository.clear()

    def test_dashboard_renders(self):
        response = self.client.get("/")

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Employee directory")
        self.assertContains(response, 'id="employee-form"')

    def test_get_returns_employee_list(self):
        response = self.client.get("/employees/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), [])

    def test_post_stores_employee_and_get_returns_it(self):
        employee = {
            "id": 1,
            "name": "Alex",
            "age": 30,
            "salary": 65000.5,
            "designation": "Developer",
        }

        response = self.client.post(
            "/employees/",
            data=json.dumps(employee),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json(), employee)
        self.assertEqual(self.client.get("/employees/").json(), [employee])

    def test_post_rejects_duplicate_employee_id(self):
        employee = {
            "id": 1,
            "name": "Alex",
            "age": 30,
            "salary": 65000.5,
            "designation": "Developer",
        }
        payload = json.dumps(employee)

        first_response = self.client.post(
            "/employees/",
            data=payload,
            content_type="application/json",
        )
        duplicate_response = self.client.post(
            "/employees/",
            data=payload,
            content_type="application/json",
        )

        self.assertEqual(first_response.status_code, 201)
        self.assertEqual(duplicate_response.status_code, 409)
        self.assertEqual(
            duplicate_response.json(),
            {"error": "An employee with this id already exists."},
        )

    def test_post_rejects_invalid_json(self):
        response = self.client.post(
            "/employees/",
            data="{invalid json",
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 400)

    def test_openapi_schema_and_swagger_ui_are_available(self):
        schema_response = self.client.get(
            "/api/schema/",
            HTTP_ACCEPT="application/vnd.oai.openapi+json",
        )
        docs_response = self.client.get("/api/docs/")

        self.assertEqual(schema_response.status_code, 200)
        self.assertIn("/employees/", schema_response.json()["paths"])
        self.assertEqual(docs_response.status_code, 200)
        self.assertContains(docs_response, 'id="swagger-ui"')
