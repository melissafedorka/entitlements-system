from datetime import datetime
from itertools import count
from typing import TypedDict

from .enums import FeatureCode, ProductCode


class User(TypedDict):
    id: int
    email: str
    name: str


class Subscription(TypedDict):
    id: int
    user_id: int
    product_code: ProductCode
    starts_at: datetime
    expires_at: datetime | None
    revoked_at: datetime | None


_users: dict[int, User] = {}
_subscriptions: dict[int, Subscription] = {}

_user_ids = count(1)
_subscription_ids = count(1)

_FEATURES_BY_PRODUCT: dict[ProductCode, set[FeatureCode]] = {
    ProductCode.DIGITAL: {FeatureCode.WEB_ACCESS},
    ProductCode.PRINT: {FeatureCode.WEB_ACCESS, FeatureCode.PRINT_DELIVERY},
    ProductCode.PREMIUM: {FeatureCode.WEB_ACCESS, FeatureCode.PRINT_DELIVERY, FeatureCode.AD_FREE},
}


def get_user(user_id: int) -> User | None:
    user = _users.get(user_id)
    return user.copy() if user else None


def get_user_by_email(email: str) -> User | None:
    for user in _users.values():
        if user["email"].lower() == email.lower():
            return user.copy()
    return None


def list_users() -> list[User]:
    return [user.copy() for user in _users.values()]


def create_user(email: str, name: str) -> User:
    user: User = {"id": next(_user_ids), "email": email, "name": name}
    _users[user["id"]] = user
    return user.copy()


def create_subscription(
    user_id: int, product_code: ProductCode, starts_at: datetime, expires_at: datetime | None
) -> Subscription:
    subscription: Subscription = {
        "id": next(_subscription_ids),
        "user_id": user_id,
        "product_code": product_code,
        "starts_at": starts_at,
        "expires_at": expires_at,
        "revoked_at": None,
    }
    _subscriptions[subscription["id"]] = subscription
    return subscription.copy()


def get_subscription(subscription_id: int) -> Subscription | None:
    subscription = _subscriptions.get(subscription_id)
    return subscription.copy() if subscription else None


def list_subscriptions(user_id: int) -> list[Subscription]:
    subscriptions = [
        subscription.copy()
        for subscription in _subscriptions.values()
        if subscription["user_id"] == user_id
    ]
    return sorted(subscriptions, key=lambda subscription: subscription["starts_at"])


def set_revoked_at(subscription_id: int, revoked_at: datetime) -> Subscription:
    _subscriptions[subscription_id]["revoked_at"] = revoked_at
    return _subscriptions[subscription_id].copy()


def get_feature_codes_for_products(product_codes: set[ProductCode]) -> set[FeatureCode]:
    feature_codes: set[FeatureCode] = set()
    for product_code in product_codes:
        feature_codes.update(_FEATURES_BY_PRODUCT[product_code])
    return feature_codes
