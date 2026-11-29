from datetime import datetime, timedelta
from itertools import count

import pytest
from fastapi import status
from fastapi.testclient import TestClient

from app import db
from app.dates import utcnow
from app.enums import FeatureCode, ProductCode, SubscriptionStatus
from app.main import app

client = TestClient(app)

ALL_FEATURES = {FeatureCode.WEB_ACCESS, FeatureCode.PRINT_DELIVERY, FeatureCode.AD_FREE}
ONE_HOUR_FROM_NOW = timedelta(hours=1)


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


def user_status(user_id: int, as_of: datetime | None = None) -> str | None:
    params = {"as_of": as_of.isoformat()} if as_of else {}
    res = client.get(f"/users/{user_id}", params=params)
    assert res.status_code == status.HTTP_200_OK, res.text
    return res.json()["subscription_status"]


def subscribe(user_id: int, product: ProductCode, expires_at: datetime | None = None) -> dict:
    body = {"product_code": product, "expires_at": expires_at.isoformat() if expires_at else None}
    res = client.post(f"/users/{user_id}/subscriptions", json=body)
    assert res.status_code == status.HTTP_201_CREATED, res.text
    return res.json()


def features(user_id: int, as_of: datetime | None = None) -> set[str]:
    params = {"as_of": as_of.isoformat()} if as_of else {}
    res = client.get(f"/users/{user_id}/entitlements", params=params)
    assert res.status_code == status.HTTP_200_OK
    return set(res.json()["features"])


def statuses(user_id: int, as_of: datetime | None = None) -> dict[int, str]:
    params = {"as_of": as_of.isoformat()} if as_of else {}
    res = client.get(f"/users/{user_id}/subscriptions", params=params)
    assert res.status_code == status.HTTP_200_OK, res.text
    return {s["id"]: s["status"] for s in res.json()}


def revoke(subscription_id: int):
    return client.post(f"/subscriptions/{subscription_id}/revoke")


def test_create_and_get_user():
    user = make_user()
    assert user == {"id": 1, "email": "user@example.com", "name": "User", "subscription_status": None}
    user_url = f"/users/{user['id']}"
    assert client.get(user_url).json() == user


def test_duplicate_email_is_rejected():
    make_user("dupe@example.com", "Dupe")
    assert client.post("/users", json={"email": "dupe@example.com", "name": "Dupe"}).status_code == status.HTTP_409_CONFLICT


def test_invalid_email_is_rejected():
    assert client.post("/users", json={"email": "not-an-email", "name": "User"}).status_code == status.HTTP_422_UNPROCESSABLE_CONTENT


@pytest.mark.parametrize("name", ["", "   "])
def test_blank_name_is_rejected(name):
    res = client.post("/users", json={"email": "user@example.com", "name": name})
    assert res.status_code == status.HTTP_422_UNPROCESSABLE_CONTENT
    assert client.get("/users").json() == []


def test_name_is_trimmed():
    assert make_user(name="  Ada Lovelace  ")["name"] == "Ada Lovelace"


def test_unknown_user_is_404():
    assert client.get("/users/999").status_code == status.HTTP_404_NOT_FOUND
    assert client.get("/users/999/entitlements").status_code == status.HTTP_404_NOT_FOUND
    assert client.get("/users/999/subscriptions").status_code == status.HTTP_404_NOT_FOUND


def test_create_subscription_returns_active():
    user = make_user()
    sub = subscribe(user["id"], ProductCode.PRINT)
    assert sub["product_code"] == ProductCode.PRINT
    assert sub["status"] == SubscriptionStatus.ACTIVE
    assert sub["expires_at"] is None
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
        json={"product_code": ProductCode.PRINT, "expires_at": "2030-01-01T00:00:00"},
    )
    assert res.status_code == status.HTTP_422_UNPROCESSABLE_CONTENT


@pytest.mark.parametrize("offset", [timedelta(days=-5), timedelta(0)])
def test_create_subscription_rejects_end_date_that_is_not_in_the_future(monkeypatch, offset):
    user = make_user()
    now = utcnow()
    monkeypatch.setattr("app.main.utcnow", lambda: now)
    res = client.post(
        f"/users/{user['id']}/subscriptions",
        json={"product_code": ProductCode.PRINT, "expires_at": (now + offset).isoformat()},
    )
    assert res.status_code == status.HTTP_422_UNPROCESSABLE_CONTENT
    assert res.json()["detail"] == "End date must be in the future"
    assert statuses(user["id"]) == {}


def test_user_with_no_subscriptions_has_no_features():
    user = make_user()
    assert features(user["id"]) == set()
    assert len(features(user["id"])) == 0

@pytest.mark.parametrize(
    "product, expected",
    [
        (ProductCode.DIGITAL, {FeatureCode.WEB_ACCESS}),
        (ProductCode.PRINT, {FeatureCode.WEB_ACCESS, FeatureCode.PRINT_DELIVERY}),
        (ProductCode.PREMIUM, ALL_FEATURES),
    ],
)
def test_each_product_gives_its_features(product, expected):
    user = make_user()
    subscribe(user["id"], product)
    assert features(user["id"]) == expected


def test_multiple_products_union_their_features():
    user = make_user()
    subscribe(user["id"], ProductCode.DIGITAL)
    subscribe(user["id"], ProductCode.PRINT)
    assert features(user["id"]) == {FeatureCode.WEB_ACCESS, FeatureCode.PRINT_DELIVERY}


def test_subscription_expires_at_ends_at():
    user = make_user()
    expires_at = utcnow() + ONE_HOUR_FROM_NOW
    sub = subscribe(user["id"], ProductCode.PREMIUM, expires_at)

    assert features(user["id"], expires_at - timedelta(seconds=1)) == ALL_FEATURES
    assert features(user["id"], expires_at + ONE_HOUR_FROM_NOW) == set()
    assert statuses(user["id"], expires_at + ONE_HOUR_FROM_NOW)[sub["id"]] == SubscriptionStatus.EXPIRED


def test_expired_product_falls_back_to_remaining_one():
    user = make_user()
    subscribe(user["id"], ProductCode.PRINT)
    subscribe(user["id"], ProductCode.PREMIUM, utcnow() + ONE_HOUR_FROM_NOW)
    assert features(user["id"], utcnow() + 2 * ONE_HOUR_FROM_NOW) == {FeatureCode.WEB_ACCESS, FeatureCode.PRINT_DELIVERY}


def test_revoke_removes_access_now():
    user = make_user()
    sub = subscribe(user["id"], ProductCode.PREMIUM)

    res = revoke(sub["id"])
    assert res.status_code == status.HTTP_200_OK
    assert res.json()["status"] == SubscriptionStatus.REVOKED
    assert res.json()["revoked_at"] is not None

    assert features(user["id"]) == set()
    assert statuses(user["id"])[sub["id"]] == SubscriptionStatus.REVOKED


def test_revoked_subscription_was_active_before_revocation():
    user = make_user()
    sub = subscribe(user["id"], ProductCode.PRINT)
    revoke(sub["id"])
    statuses_raw = client.get(f"/users/{user['id']}/subscriptions").json()
    
    revoked_at = datetime.fromisoformat(statuses_raw[0]["revoked_at"])
    assert features(user["id"], revoked_at - timedelta(microseconds=1)) == {
        FeatureCode.WEB_ACCESS,
        FeatureCode.PRINT_DELIVERY,
    }


def test_revoking_one_product_keeps_the_other():
    user = make_user()
    subscribe(user["id"], ProductCode.PRINT)
    premium = subscribe(user["id"], ProductCode.PREMIUM)
    revoke(premium["id"])
    assert features(user["id"]) == {FeatureCode.WEB_ACCESS, FeatureCode.PRINT_DELIVERY}


def test_revoked_wins_over_expired():
    user = make_user()
    expires_at = utcnow() + ONE_HOUR_FROM_NOW
    sub = subscribe(user["id"], ProductCode.DIGITAL, expires_at)
    revoke(sub["id"])
    assert statuses(user["id"], expires_at + ONE_HOUR_FROM_NOW)[sub["id"]] == SubscriptionStatus.REVOKED


@pytest.mark.parametrize("time_since_expiry", [timedelta(0), timedelta(days=30)])
def test_expired_subscription_cannot_be_revoked(monkeypatch, time_since_expiry):
    user = make_user()
    expires_at = utcnow() + ONE_HOUR_FROM_NOW
    sub = subscribe(user["id"], ProductCode.PREMIUM, expires_at)

    monkeypatch.setattr("app.main.utcnow", lambda: expires_at + time_since_expiry)
    res = revoke(sub["id"])
    assert res.status_code == status.HTTP_409_CONFLICT
    assert res.json()["detail"] == "Subscription already expired"
    assert statuses(user["id"])[sub["id"]] == SubscriptionStatus.EXPIRED


def test_scheduled_subscription_can_be_revoked():
    user = make_user()
    sub = db.create_subscription(user["id"], ProductCode.PRINT, utcnow() + ONE_HOUR_FROM_NOW, None)
    res = revoke(sub["id"])
    assert res.status_code == status.HTTP_200_OK
    assert res.json()["status"] == SubscriptionStatus.REVOKED


def test_subscription_is_scheduled_before_it_starts():
    user = make_user()
    sub = subscribe(user["id"], ProductCode.PRINT)
    before = utcnow() - ONE_HOUR_FROM_NOW
    assert statuses(user["id"], before)[sub["id"]] == SubscriptionStatus.SCHEDULED
    assert features(user["id"], before) == set()


def test_user_status_is_active_when_any_subscription_is_active():
    user = make_user()
    sub = subscribe(user["id"], ProductCode.DIGITAL)
    subscribe(user["id"], ProductCode.PRINT)
    revoke(sub["id"])
    assert user_status(user["id"]) == SubscriptionStatus.ACTIVE


def test_user_status_is_scheduled_before_first_subscription_starts():
    user = make_user()
    subscribe(user["id"], ProductCode.PRINT)
    assert user_status(user["id"], utcnow() - ONE_HOUR_FROM_NOW) == SubscriptionStatus.SCHEDULED


def test_user_status_reflects_most_recent_ended_subscription():
    user = make_user()
    expires_at = utcnow() + ONE_HOUR_FROM_NOW
    subscribe(user["id"], ProductCode.PRINT, expires_at)
    later = subscribe(user["id"], ProductCode.DIGITAL)
    revoke(later["id"])
    assert user_status(user["id"], expires_at + ONE_HOUR_FROM_NOW) == SubscriptionStatus.REVOKED


def test_user_status_appears_in_user_list():
    user = make_user()
    subscribe(user["id"], ProductCode.PREMIUM)
    users = client.get("/users").json()
    assert users == [{**user, "subscription_status": SubscriptionStatus.ACTIVE}]
