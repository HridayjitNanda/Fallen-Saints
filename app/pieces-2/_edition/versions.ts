export type Surface = "catalogue" | "product";
export type Edition = "original" | "studio";

// Change either default to restore that surface for every visitor.
export const defaults: Record<Surface, Edition> = {
  catalogue: "studio",
  product: "studio",
};
