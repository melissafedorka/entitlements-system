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

    user = db.create_user("stacked@example.com", "Sam Stacked")
    _add_subscription_at_offsets(user["id"], ProductCode.DIGITAL, -60)
    _add_subscription_at_offsets(user["id"], ProductCode.PRINT, -28, 2)

    user = db.create_user("expired@example.com", "Ellie Expired")
    _add_subscription_at_offsets(user["id"], ProductCode.PREMIUM, -395, -30)

    user = db.create_user("upgraded@example.com", "Uma Upgraded")
    _add_subscription_at_offsets(user["id"], ProductCode.DIGITAL, -200, -20)
    _add_subscription_at_offsets(user["id"], ProductCode.PREMIUM, -20)

    user = db.create_user("churned@example.com", "Charlie Churned")
    _add_subscription_at_offsets(user["id"], ProductCode.PRINT, -400, -35)
    _add_subscription_at_offsets(user["id"], ProductCode.DIGITAL, -35, revoked_days=-3)

    user = db.create_user("scheduled@example.com", "Sky Scheduled")
    _add_subscription_at_offsets(user["id"], ProductCode.PRINT, 7, 372)

    user = db.create_user("priya.shah@example.com", "Priya Shah")
    _add_subscription_at_offsets(user["id"], ProductCode.DIGITAL, -360, 5)

    user = db.create_user("marcus.bell@example.com", "Marcus Bell")
    _add_subscription_at_offsets(user["id"], ProductCode.PREMIUM, -340, 20)

    user = db.create_user("hana.kim@example.com", "Hana Kim")
    _add_subscription_at_offsets(user["id"], ProductCode.PRINT, -120, 60)

    user = db.create_user("diego.ramos@example.com", "Diego Ramos")
    _add_subscription_at_offsets(user["id"], ProductCode.PREMIUM, -900)

    user = db.create_user("grace.okafor@example.com", "Grace Okafor")
    _add_subscription_at_offsets(user["id"], ProductCode.DIGITAL, -500)
    _add_subscription_at_offsets(user["id"], ProductCode.PRINT, -90, 275)

    user = db.create_user("leo.martin@example.com", "Leo Martin")
    _add_subscription_at_offsets(user["id"], ProductCode.DIGITAL, -15, 350)

    user = db.create_user("amara.nwosu@example.com", "Amara Nwosu")
    _add_subscription_at_offsets(user["id"], ProductCode.DIGITAL, -335, 30)
    _add_subscription_at_offsets(user["id"], ProductCode.PREMIUM, 30, 395)

    user = db.create_user("tom.walsh@example.com", "Tom Walsh")
    _add_subscription_at_offsets(user["id"], ProductCode.PREMIUM, 10, 375)

    user = db.create_user("ines.costa@example.com", "Inês Costa")
    _add_subscription_at_offsets(user["id"], ProductCode.DIGITAL, 45)

    user = db.create_user("owen.price@example.com", "Owen Price")
    _add_subscription_at_offsets(user["id"], ProductCode.DIGITAL, -400, -35)

    user = db.create_user("yuki.tanaka@example.com", "Yuki Tanaka")
    _add_subscription_at_offsets(user["id"], ProductCode.PRINT, -200, -90)
    _add_subscription_at_offsets(user["id"], ProductCode.DIGITAL, -90, -10)

    user = db.create_user("sofia.rossi@example.com", "Sofia Rossi")
    _add_subscription_at_offsets(user["id"], ProductCode.PREMIUM, -60, 305, revoked_days=-5)

    user = db.create_user("ben.carter@example.com", "Ben Carter")
    _add_subscription_at_offsets(user["id"], ProductCode.PRINT, -30, 335, revoked_days=80)

    db.create_user("zoe.adams@example.com", "Zoe Adams")
    db.create_user("raj.patel@example.com", "Raj Patel")
