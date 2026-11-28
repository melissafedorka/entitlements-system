from enum import Enum
from typing import Optional
from pydantic import AwareDatetime, BaseModel, ConfigDict, EmailStr

class FeatureCode(str, Enum):
    AD_FREE = "ad_free"
    PRINT_DELIVERY = "print_delivery"
    WEB_ACCESS = "web_access"


class SubscriptionStatus(str, Enum):
    ACTIVE = "active"
    EXPIRED = "expired"
    REVOKED = "revoked"
    SCHEDULED = "scheduled"

class ProductCode(str, Enum):
    DIGITAL = "digital"
    PREMIUM = "premium"
    PRINT = "print"

class UserCreate(BaseModel):
    email: EmailStr
    name: str

class SubscriptionCreate(BaseModel):
    product_code: ProductCode
    ends_at: Optional[AwareDatetime] = None

class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr


class SubscriptionRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_code: ProductCode
    starts_at: AwareDatetime
    ends_at: Optional[AwareDatetime]
    revoked_at: Optional[AwareDatetime]
    status: SubscriptionStatus


class EntitlementsRead(BaseModel):
    user_id: int
    features: list[FeatureCode]
