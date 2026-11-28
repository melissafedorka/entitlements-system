from datetime import datetime
from itertools import count

import pytest
from fastapi import status
from fastapi.testclient import TestClient

from app import db
from app.enums import ProductCode, SubscriptionStatus
from app.main import app

client = TestClient(app)


@pytest.fixture(autouse=True)
def reset_db():
    db._users.clear()
    db._subscriptions.clear()
    db._user_ids = count(1)
    db._subscription_ids = count(1)


def make_user(email: str = "user@example.com", name: str = "User") -> dict:
    res = client.post("/users", json={"email": email, "name": name})
    assert res.status_code == status.HTTP_201_CREATED
    return res.json()

def subscribe(user_id: int, product: ProductCode, ends_at: datetime | None = None) -> dict:
    body = {"product_code": product, "ends_at": ends_at.isoformat() if ends_at else None}
    res = client.post(f"/users/{user_id}/subscriptions", json=body)
    assert res.status_code == status.HTTP_201_CREATED, res.text
    return res.json()


def test_create_and_get_user():
    user = make_user()
    assert user == {"id": 1, "email": "user@example.com", "name": "User"}
    user_url = f"/users/{user['id']}"
    assert client.get(user_url).json() == user


def test_duplicate_email_is_rejected():
    make_user("dupe@example.com", "Dupe")
    assert client.post("/users", json={"email": "dupe@example.com", "name": "Dupe"}).status_code == status.HTTP_409_CONFLICT


def test_invalid_email_is_rejected():
    assert client.post("/users", json={"email": "not-an-email", "name": "User"}).status_code == status.HTTP_422_UNPROCESSABLE_CONTENT


def test_unknown_user_is_404():
    assert client.get("/users/999").status_code == status.HTTP_404_NOT_FOUND
    assert client.get("/users/999/entitlements").status_code == status.HTTP_404_NOT_FOUND
    assert client.get("/users/999/subscriptions").status_code == status.HTTP_404_NOT_FOUND


def test_create_subscription_returns_active():
    user = make_user()
    sub = subscribe(user["id"], ProductCode.PRINT)
    assert sub["product_code"] == ProductCode.PRINT
    assert sub["status"] == SubscriptionStatus.ACTIVE
    assert sub["ends_at"] is None
    assert sub["revoked_at"] is None


def test_create_subscription_for_unknown_user_is_404():
    res = client.post("/users/999/subscriptions", json={"product_code": ProductCode.PRINT})
    assert res.status_code == status.HTTP_404_NOT_FOUND


def test_create_subscription_with_unknown_product_is_422():
    user = make_user()
    res = client.post(f"/users/{user['id']}/subscriptions", json={"product_code": "platinum"})
    assert res.status_code == status.HTTP_422_UNPROCESSABLE_CONTENT 


def test_create_subscription_requires_timezone_on_ends_at():
    user = make_user()
    res = client.post(
        f"/users/{user['id']}/subscriptions",
        json={"product_code": ProductCode.PRINT, "ends_at": "2030-01-01T00:00:00"},
    )
    assert res.status_code == status.HTTP_422_UNPROCESSABLE_CONTENT