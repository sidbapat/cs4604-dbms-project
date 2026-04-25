from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import auth, users, clubs, memberships, funding_requests, approvals, expenses, categories, reports

app = FastAPI(title="Club Funding Management API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router, prefix="/users", tags=["users"])
app.include_router(clubs.router, prefix="/clubs", tags=["clubs"])
app.include_router(memberships.router, prefix="/memberships", tags=["memberships"])
app.include_router(funding_requests.router, prefix="/funding-requests", tags=["funding-requests"])
app.include_router(approvals.router, prefix="/approvals", tags=["approvals"])
app.include_router(expenses.router, prefix="/expenses", tags=["expenses"])
app.include_router(categories.router, prefix="/categories", tags=["categories"])
app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(reports.router, prefix="/reports", tags=["reports"])


@app.get("/health")
def health():
    return {"status": "ok"}
