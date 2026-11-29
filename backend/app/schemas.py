from typing import Annotated

from pydantic import AwareDatetime, BaseModel, EmailStr, StringConstraints

from .enums import FeatureCode, ProductCode, SubscriptionStatus


class UserCreate(BaseModel):
    email: EmailStr
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]


class SubscriptionCreate(BaseModel):
    product_code: ProductCode
    expires_at: AwareDatetime | None = None


class UserRead(BaseModel):
    id: int
    email: EmailStr
    name: str
    subscription_status: SubscriptionStatus | None = None


class SubscriptionRead(BaseModel):
    id: int
    product_code: ProductCode
    starts_at: AwareDatetime
    expires_at: AwareDatetime | None
    revoked_at: AwareDatetime | None
    status: SubscriptionStatus


class EntitlementsRead(BaseModel):
    user_id: int
    features: list[FeatureCode]
