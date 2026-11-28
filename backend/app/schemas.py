from typing import Optional
from pydantic import AwareDatetime, BaseModel, ConfigDict, EmailStr

from .enums import FeatureCode, ProductCode, SubscriptionStatus


class UserCreate(BaseModel):
    email: EmailStr
    name: str

class SubscriptionCreate(BaseModel):
    product_code: ProductCode
    expires_at: Optional[AwareDatetime] = None

class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    name: str
    subscription_status: Optional[SubscriptionStatus] = None


class SubscriptionRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_code: ProductCode
    starts_at: AwareDatetime
    expires_at: Optional[AwareDatetime]
    revoked_at: Optional[AwareDatetime]
    status: SubscriptionStatus


class EntitlementsRead(BaseModel):
    user_id: int
    features: list[FeatureCode]
