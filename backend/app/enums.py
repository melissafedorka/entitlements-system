from enum import Enum


class FeatureCode(str, Enum):
    WEB_ACCESS = "web_access"
    PRINT_DELIVERY = "print_delivery"
    AD_FREE = "ad_free"


class ProductCode(str, Enum):
    DIGITAL = "digital"
    PRINT = "print"
    PREMIUM = "premium"


class SubscriptionStatus(str, Enum):
    SCHEDULED = "scheduled"
    ACTIVE = "active"
    EXPIRED = "expired"
    REVOKED = "revoked"
