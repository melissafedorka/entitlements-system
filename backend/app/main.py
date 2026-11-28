from datetime import datetime, timezone
from typing import Optional

from fastapi import FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import AwareDatetime

from . import db
from .schemas import (
    EntitlementsRead,
    SubscriptionCreate,
    SubscriptionRead,
    SubscriptionStatus,
    UserCreate,
    UserRead,
)


app = FastAPI(title="Entitlements API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def compute_status(
    starts_at: datetime, ends_at: Optional[datetime], revoked_at: Optional[datetime], at: datetime
) -> SubscriptionStatus:
    if revoked_at is not None and revoked_at <= at:
        return SubscriptionStatus.REVOKED
    if starts_at > at:
        return SubscriptionStatus.SCHEDULED
    if ends_at is not None and ends_at <= at:
        return SubscriptionStatus.EXPIRED
    return SubscriptionStatus.ACTIVE


def to_subscription_read(row: dict, at: datetime) -> SubscriptionRead:
    return SubscriptionRead(
        row["id"],
        row["product_code"],
        row["starts_at"],
        row["ends_at"],
        row["revoked_at"],
        compute_status(row["starts_at"], row["ends_at"], row["revoked_at"], at),
    )


def require_user(user_id: int) -> dict:
    user = db.get_user(user_id)
    if user is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "User not found")
    return user


@app.post("/users", response_model=UserRead, status_code=status.HTTP_201_CREATED)
def create_user(body: UserCreate):
    if db.get_user_by_email(body.email) is not None:
        raise HTTPException(status.HTTP_409_CONFLICT, "Email already exists")
    return db.create_user(body.email, body.name)


@app.get("/users", response_model=list[UserRead])
def list_users():
    return db.list_users()


@app.get("/users/{user_id}", response_model=UserRead)
def get_user(user_id: int):
    return require_user(user_id)


@app.post(
    "/users/{user_id}/subscriptions",
    response_model=SubscriptionRead,
    status_code=status.HTTP_201_CREATED,
)
def create_subscription(user_id: int, body: SubscriptionCreate):
    require_user(user_id)
    now = utcnow()
    row = db.create_subscription(user_id, body.product_code.value, now, body.ends_at)
    return to_subscription_read(row, now)


@app.get("/users/{user_id}/subscriptions", response_model=list[SubscriptionRead])
def list_subscriptions(user_id: int, at: Optional[AwareDatetime] = Query(None)):
    require_user(user_id)
    at = at or utcnow()
    subscriptions = []
    for row in db.list_subscriptions(user_id):
        subscriptions.append(to_subscription_read(row, at))
    return subscriptions


@app.post("/subscriptions/{subscription_id}/revoke", response_model=SubscriptionRead)
def revoke_subscription(subscription_id: int):
    row = db.get_subscription(subscription_id)
    if row is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Subscription not found")
    if row.get("revoked_at") is not None:
        raise HTTPException(status.HTTP_409_CONFLICT, "Subscription already revoked")
    now = utcnow()
    updated = db.set_revoked_at(subscription_id, now)
    return to_subscription_read(updated, at=now)


@app.get("/users/{user_id}/entitlements", response_model=EntitlementsRead)
def get_entitlements(user_id: int, at: Optional[AwareDatetime] = Query(None)):
    require_user(user_id)
    at = at or utcnow()

    active_products: set[str] = set()
    for row in db.list_subscriptions(user_id):
        subscription = to_subscription_read(row, at)
        if subscription.status == SubscriptionStatus.ACTIVE:
            active_products.add(subscription.product_code.value)
    features = db.get_feature_codes_for_products(active_products) if active_products else set()

    return EntitlementsRead(user_id=user_id, features=sorted(features))
