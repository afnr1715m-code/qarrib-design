/** A plain string, not a strict union — categories are admin-manageable data
 * (add/edit/delete from the admin dashboard), not a fixed enum. The 12
 * starter ids are seeded in `data/mock.ts`. */
export type CategoryId = string;

export interface Category {
  id: CategoryId;
  label: string;
  image: string;
  /** Present on subcategories only — points at a parentless "main" category.
   * Projects/products still reference a leaf (sub)category id, same as before. */
  parentId?: CategoryId;
}

// ---------------------------------------------------------------------------
// Project (a home-business's listing — was "Business")
// ---------------------------------------------------------------------------

export type ProjectStatus = "pending" | "accepted" | "needs-info" | "rejected" | "suspended";

export interface SocialLinks {
  whatsappNumber: string;
  instagram?: string;
  tiktok?: string;
  snapchat?: string;
}

export interface ProjectStats {
  visits: number;
  productViews: number;
  whatsappClicks: number;
}

export interface Project {
  id: string;
  slug: string;
  name: string;
  logoImage: string;
  coverImage: string;
  city: string;
  category: CategoryId;
  description: string;
  status: ProjectStatus;
  isFeatured?: boolean;
  /** Free government "معروف" registration number for home-based businesses — optional, shown as a verified badge when present. */
  maroofNumber?: string;
  /** Set automatically if the owner's phone was already tied to a rejected/suspended project — flags the pending submission for closer admin review. */
  isFlagged?: boolean;
  /** The admin's note explaining the current status — only set when status is "needs-info", "rejected", or "suspended". Shown to the seller directly instead of a generic message. */
  statusNote?: string;
  /** ISO date — drives the "انضمت حديثًا" section. */
  joinedAt: string;
  deliveryOptions: {
    delivery: boolean;
    pickup: boolean;
  };
  workingHoursLabel?: string;
  social: SocialLinks;
  stats: ProjectStats;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
}

// ---------------------------------------------------------------------------
// Product
// ---------------------------------------------------------------------------

export interface ProductVariantGroup {
  label: string;
  options: string[];
}

export type ProductAvailability = "available" | "unavailable";

export interface Product {
  id: string;
  projectId: string;
  name: string;
  images: string[];
  /** undefined → show "السعر عند التواصل" instead of a price. */
  price?: number;
  /** Discounted price — shown alongside a struck-through `price` when lower than it. */
  salePrice?: number;
  description: string;
  category: CategoryId;
  variants?: ProductVariantGroup[];
  availability: ProductAvailability;
  prepTimeLabel?: string;
  isHidden?: boolean;
  isFeatured?: boolean;
  sortOrder: number;
  viewCount: number;
  createdAt: string;
}

// ---------------------------------------------------------------------------
// Reviews (self-reported — no purchase verification exists in this model)
// ---------------------------------------------------------------------------

export interface Review {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  date: string;
}

// ---------------------------------------------------------------------------
// Admin content
// ---------------------------------------------------------------------------

export interface Banner {
  id: string;
  image: string;
  title: string;
  linkLabel: string;
  linkTo: string;
}

export type ReportReason = "inappropriate-content" | "fraud-suspicion" | "fake-project" | "other";
export type ReporterType = "customer" | "seller";
export type ReportStatus = "new" | "in-review" | "resolved";

export interface Report {
  id: string;
  projectId: string;
  projectName: string;
  reporterType: ReporterType;
  reporterName?: string;
  reporterPhone?: string;
  reason: ReportReason;
  details: string;
  reportedAt: string;
  status: ReportStatus;
}

// ---------------------------------------------------------------------------
// Customer accounts (optional — for saving favorites only, never required to browse or contact a seller)
// ---------------------------------------------------------------------------

export interface ContactHistoryEntry {
  type: "project" | "product";
  id: string;
  contactedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  favoriteProjectIds: string[];
  favoriteProductIds: string[];
  /** Products/shops this customer tapped "تواصل عبر واتساب" for — not a real order history, since deals happen off-platform. */
  contactHistory: ContactHistoryEntry[];
}
