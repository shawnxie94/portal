export const blogCategories = ["工程", "效率", "产品", "随笔"] as const;

export type BlogCategory = (typeof blogCategories)[number];
