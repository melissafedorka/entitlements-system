from datetime import timedelta
from typing import Optional

from . import db
from .datetime import utcnow
from .enums import ProductCode


def _add_subscription_at_offsets(
    user_id: int,
    product: ProductCode,
    starts_days: int,
    expires_days: Optional[int] = None,
    revoked_days: Optional[int] = None,
) -> None:
    now = utcnow()
    sub = db.create_subscription(
        user_id,
        product.value,
        now + timedelta(days=starts_days),
        now + timedelta(days=expires_days) if expires_days is not None else None,
    )
    if revoked_days is not None:
        db.set_revoked_at(sub["id"], now + timedelta(days=revoked_days))


def seed() -> None:
    if db.list_users():
        return

    # No subscriptions: no features.
    db.create_user("nosubs@example.com", "Nora No-Subs")

    # Two active products at once: features are the union of both.
    user = db.create_user("stacked@example.com", "Sam Stacked")
    _add_subscription_at_offsets(user["id"], ProductCode.DIGITAL, -60)
    _add_subscription_at_offsets(user["id"], ProductCode.PRINT, -10, 355)

    # Active now, expires in 2 days: try `as_of` a few days ahead.
    user = db.create_user("expiring@example.com", "Evan Expiring")
    _add_subscription_at_offsets(user["id"], ProductCode.PREMIUM, -28, 2)

    # Expired digital followed by active premium.
    user = db.create_user("upgraded@example.com", "Uma Upgraded")
    _add_subscription_at_offsets(user["id"], ProductCode.DIGITAL, -200, -20)
    _add_subscription_at_offsets(user["id"], ProductCode.PREMIUM, -20)

    # Expired print, then a digital subscription that was revoked: no features.
    user = db.create_user("churned@example.com", "Charlie Churned")
    _add_subscription_at_offsets(user["id"], ProductCode.PRINT, -400, -35)
    _add_subscription_at_offsets(user["id"], ProductCode.DIGITAL, -35, revoked_days=-3)

    # Starts next week: no features until then.
    user = db.create_user("scheduled@example.com", "Sky Scheduled")
    _add_subscription_at_offsets(user["id"], ProductCode.PRINT, 7, 372)
