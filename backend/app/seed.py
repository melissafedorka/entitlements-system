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

    db.create_user("nosubs@example.com", "Nora No-Subs")

    user = db.create_user("digital@example.com", "Dana Digital")
    _add_subscription_at_offsets(user["id"], ProductCode.DIGITAL, -30)

    user = db.create_user("print@example.com", "Priya Print")
    _add_subscription_at_offsets(user["id"], ProductCode.PRINT, -90, 275)

    user = db.create_user("premium@example.com", "Pat Premium")
    _add_subscription_at_offsets(user["id"], ProductCode.PREMIUM, -365)

    user = db.create_user("stacked@example.com", "Sam Stacked")
    _add_subscription_at_offsets(user["id"], ProductCode.DIGITAL, -60)
    _add_subscription_at_offsets(user["id"], ProductCode.PRINT, -10)

    user = db.create_user("expiring@example.com", "Evan Expiring")
    _add_subscription_at_offsets(user["id"], ProductCode.PREMIUM, -28, 2)

    user = db.create_user("expired@example.com", "Ellie Expired")
    _add_subscription_at_offsets(user["id"], ProductCode.DIGITAL, -120, -30)

    user = db.create_user("revoked@example.com", "Riley Revoked")
    _add_subscription_at_offsets(user["id"], ProductCode.PREMIUM, -45, revoked_days=-5)

    user = db.create_user("scheduled@example.com", "Sky Scheduled")
    _add_subscription_at_offsets(user["id"], ProductCode.PRINT, 7, 372)

    user = db.create_user("upgraded@example.com", "Uma Upgraded")
    _add_subscription_at_offsets(user["id"], ProductCode.DIGITAL, -200, -20)
    _add_subscription_at_offsets(user["id"], ProductCode.PREMIUM, -20)

    user = db.create_user("churned@example.com", "Charlie Churned")
    _add_subscription_at_offsets(user["id"], ProductCode.PRINT, -400, -35)
    _add_subscription_at_offsets(user["id"], ProductCode.DIGITAL, -35, revoked_days=-3)
