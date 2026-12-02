# PeopleDesk frontend

Standalone React, JavaScript, and Axios client for the Employee Management System.

## Run locally

```sh
npm install
cp .env.example .env
npm run dev
```

Set `VITE_API_BASE_URL` in `.env` to the FastAPI origin (for example,
`http://localhost:8000`). The value is read from one reusable Axios client in
`src/api/employees.js`.

## API contract used

The backend implementation and route definitions were not present in the
workspace. The frontend therefore uses conventional REST routes:

| Action | Method | Path |
| --- | --- | --- |
| List employees | GET | `/employees` |
| Find employee | GET | `/employees/{id}` |
| Add employee | POST | `/employees` |
| Update employee | PUT | `/employees/{id}` |
| Delete employee | DELETE | `/employees/{id}` |
| Delete all employees | DELETE | `/employees` |

Employee request fields are `name`, `age`, `salary`, and `designation`.
Responses can use `id`, `employee_id`, or `employeeId` as the identifier.
List responses may be an array, `{ "employees": [...] }`, or `{ "data": [...] }`.
Adjust the centralized request definitions/normalizers in `src/api/employees.js`
if the existing FastAPI contract differs.

FastAPI must allow the frontend's development origin (normally
`http://localhost:5173`) through CORS. For a FastAPI application, add
`CORSMiddleware` with that origin in `allow_origins`, and allow the relevant
methods and headers. No backend code was available here to update CORS.

## Request and data flow

The browser renders the React components and validates form input. Components
call the shared functions in `src/api/employees.js`; Axios sends JSON requests
to the configured FastAPI base URL. FastAPI validates the request, executes its
existing database operation, and returns JSON. React displays the response,
refreshes the employee list after writes, and surfaces API/validation errors.
MySQL persistence is owned by the backend; the frontend does not contain mock
or seeded employee records.

The six UI capabilities are Add Employee, Display All Employees, Display
Employee By ID, Update Employee, Delete Employee By ID, and Delete All
Employees. Edit/delete controls are also available beside each row in the
employee table.

## Verification

`npm run build` checks the frontend bundle. End-to-end create/read/update/delete
verification against MySQL requires the actual FastAPI service, database, and
route contract to be available; none were included in this workspace.
