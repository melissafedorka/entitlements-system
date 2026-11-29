import type { components } from "./api";
export { FeatureCode, ProductCode, SubscriptionStatus } from "./api";

type Schemas = components["schemas"];

export type UserCreate = Schemas["UserCreate"];
export type UserRead = Schemas["UserRead"];
export type SubscriptionCreate = Schemas["SubscriptionCreate"];
export type SubscriptionRead = Schemas["SubscriptionRead"];
export type ValidationError = components["schemas"]["ValidationError"];
