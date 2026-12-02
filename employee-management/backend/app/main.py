

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import employee_router

app = FastAPI(
    title="Employee Management System",
    description="API to retrieve employee records",
    version="1.0"
)

# Allow React frontend to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(employee_router.router)


@app.get("/")
def home():
    return {"message": "Employee Management API is running"}
