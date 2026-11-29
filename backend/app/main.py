from contextlib import asynccontextmanager
from datetime import datetime

from fastapi import FastAPI, HTTPException, Query, status
from pydantic import AwareDatetime

from . import db
from .dates import utcnow
from .enums import ProductCode, SubscriptionStatus
from .schemas import (
    EntitlementsRead,
    SubscriptionCreate,
    SubscriptionRead,
    UserCreate,
    UserRead,
)
from .seed import seed


@asynccontextmanager
async def lifespan(app: FastAPI):
    seed()
    yield


app = FastAPI(title="Entitlements API", lifespan=lifespan)


def compute_status(
    starts_at: datetime,
    expires_at: datetime | None,
    revoked_at: datetime | None,
    as_of: datetime,
) -> SubscriptionStatus:
    if revoked_at is not None and revoked_at <= as_of:
        return SubscriptionStatus.REVOKED
    if starts_at > as_of:
        return SubscriptionStatus.SCHEDULED
    if expires_at is not None and expires_at <= as_of:
        return SubscriptionStatus.EXPIRED
    return SubscriptionStatus.ACTIVE


def to_subscription_read(subscription: db.Subscription, as_of: datetime) -> SubscriptionRead:
    return SubscriptionRead(
        **subscription,
        status=compute_status(
            subscription["starts_at"],
            subscription["expires_at"],
            subscription["revoked_at"],
            as_of,
        ),
    )


def summarize_subscription_status(user_id: int, as_of: datetime) -> SubscriptionStatus | None:
    statuses = [
        to_subscription_read(subscription, as_of).status
        for subscription in db.list_subscriptions(user_id)
    ]
    if not statuses:
        return None
    if SubscriptionStatus.ACTIVE in statuses:
        return SubscriptionStatus.ACTIVE
    if SubscriptionStatus.SCHEDULED in statuses:
        return SubscriptionStatus.SCHEDULED
    return statuses[-1]


def to_user_read(user: db.User, as_of: datetime) -> UserRead:
    return UserRead(**user, subscription_status=summarize_subscription_status(user["id"], as_of))


def require_user(user_id: int) -> db.User:
    user = db.get_user(user_id)
    if user is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "User not found")
    return user


@app.post("/users", response_model=UserRead, status_code=status.HTTP_201_CREATED)
def create_user(body: UserCreate):
    if db.get_user_by_email(body.email) is not None:
        raise HTTPException(status.HTTP_409_CONFLICT, "Email already exists")
    return to_user_read(db.create_user(body.email, body.name), utcnow())


@app.get("/users", response_model=list[UserRead])
def list_users(as_of: AwareDatetime | None = Query(None)):
    as_of = as_of or utcnow()
    return [to_user_read(user, as_of) for user in db.list_users()]


@app.get("/users/{user_id}", response_model=UserRead)
def get_user(user_id: int, as_of: AwareDatetime | None = Query(None)):
    return to_user_read(require_user(user_id), as_of or utcnow())


@app.post(
    "/users/{user_id}/subscriptions",
    response_model=SubscriptionRead,
    status_code=status.HTTP_201_CREATED,
)
def create_subscription(user_id: int, body: SubscriptionCreate):
    require_user(user_id)
    now = utcnow()
    if body.expires_at is not None and body.expires_at <= now:
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_CONTENT, "End date must be in the future"
        )
    subscription = db.create_subscription(user_id, body.product_code, now, body.expires_at)
    return to_subscription_read(subscription, now)


@app.get("/users/{user_id}/subscriptions", response_model=list[SubscriptionRead])
def list_subscriptions(user_id: int, as_of: AwareDatetime | None = Query(None)):
    require_user(user_id)
    as_of = as_of or utcnow()
    return [
        to_subscription_read(subscription, as_of)
        for subscription in db.list_subscriptions(user_id)
    ]


@app.post("/subscriptions/{subscription_id}/revoke", response_model=SubscriptionRead)
def revoke_subscription(subscription_id: int):
    subscription = db.get_subscription(subscription_id)
    if subscription is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Subscription not found")
    if subscription["revoked_at"] is not None:
        raise HTTPException(status.HTTP_409_CONFLICT, "Subscription already revoked")
    now = utcnow()
    if subscription["expires_at"] is not None and subscription["expires_at"] <= now:
        raise HTTPException(status.HTTP_409_CONFLICT, "Subscription already expired")
    updated = db.set_revoked_at(subscription_id, now)
    return to_subscription_read(updated, as_of=now)


@app.get("/users/{user_id}/entitlements", response_model=EntitlementsRead)
def get_entitlements(user_id: int, as_of: AwareDatetime | None = Query(None)):
    require_user(user_id)
    as_of = as_of or utcnow()

    active_products: set[ProductCode] = set()
    for subscription in db.list_subscriptions(user_id):
        if to_subscription_read(subscription, as_of).status == SubscriptionStatus.ACTIVE:
            active_products.add(subscription["product_code"])
    features = db.get_feature_codes_for_products(active_products)

    return EntitlementsRead(user_id=user_id, features=sorted(features))
