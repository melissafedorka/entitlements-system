import type { components } from "./api";

type Schemas = components["schemas"];

export type ProductCode = Schemas["ProductCode"];
export type FeatureCode = Schemas["FeatureCode"];
export type SubscriptionStatus = Schemas["SubscriptionStatus"];
export type UserCreate = Schemas["UserCreate"];
export type UserRead = Schemas["UserRead"];
export type SubscriptionCreate = Schemas["SubscriptionCreate"];
export type SubscriptionRead = Schemas["SubscriptionRead"];
export type EntitlementsRead = Schemas["EntitlementsRead"];
