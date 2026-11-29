from pydantic import AwareDatetime, BaseModel, EmailStr

from .enums import FeatureCode, ProductCode, SubscriptionStatus


class UserCreate(BaseModel):
    email: EmailStr
    name: str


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
