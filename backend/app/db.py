from datetime import datetime
from itertools import count
from operator import itemgetter
from typing import Optional

from .enums import FeatureCode, ProductCode


_users: dict[int, dict] = {}
_subscriptions: dict[int, dict] = {}

_user_ids = count(1)
_subscription_ids = count(1)

_FEATURES_BY_PRODUCT: dict[ProductCode, set[FeatureCode]] = {
    ProductCode.DIGITAL: {FeatureCode.WEB_ACCESS},
    ProductCode.PRINT: {FeatureCode.WEB_ACCESS, FeatureCode.PRINT_DELIVERY},
    ProductCode.PREMIUM: {FeatureCode.WEB_ACCESS, FeatureCode.PRINT_DELIVERY, FeatureCode.AD_FREE},
}


def get_user(user_id: int) -> Optional[dict]:
    user = _users.get(user_id)
    return dict(user) if user else None


def get_user_by_email(email: str) -> Optional[dict]:
    for user in _users.values():
        if user["email"].lower() == email.lower():
            return dict(user)
    return None


def list_users() -> list[dict]:
    users = []
    for user in _users.values():
        users.append(dict(user))
    return users


def create_user(email: str, name: str) -> dict:
    print(f"Creating user with email: {email} and name: {name}")
    user = {"id": next(_user_ids), "email": email, "name": name}
    _users[user["id"]] = user
    print(f"User created with email: {user['email']} and name: {user['name']}")
    return dict(user)


def create_subscription(
    user_id: int, product_code: str, starts_at: datetime, ends_at: Optional[datetime]
) -> dict:
    sub = {
        "id": next(_subscription_ids),
        "user_id": user_id,
        "product_code": product_code,
        "starts_at": starts_at,
        "ends_at": ends_at,
        "revoked_at": None,
    }
    _subscriptions[sub["id"]] = sub
    return dict(sub)


def get_subscription(subscription_id: int) -> Optional[dict]:
    sub = _subscriptions.get(subscription_id)
    return dict(sub) if sub else None


def list_subscriptions(user_id: int) -> list[dict]:
    subscriptions = []
    for sub in _subscriptions.values():
        if sub["user_id"] == user_id:
            subscriptions.append(dict(sub))
    return sorted(subscriptions, key=itemgetter("starts_at"))


def set_revoked_at(subscription_id: int, revoked_at: datetime) -> dict:
    _subscriptions[subscription_id]["revoked_at"] = revoked_at
    return dict(_subscriptions[subscription_id])

def get_feature_codes_for_products(product_codes: set[ProductCode]) -> set[FeatureCode]:
    feature_codes: set[FeatureCode] = set()
    for product_code in product_codes:
        product_feature_codes = _FEATURES_BY_PRODUCT.get(product_code, set())
        feature_codes.update(product_feature_codes)
    return feature_codes
