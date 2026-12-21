import { useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ChevronLeft, Search, ArrowRight } from "lucide-react";
import { useCategoriesStore } from "../../store/categoriesStore";
import { useProjectsStore } from "../../store/projectsStore";
import { useProductsStore } from "../../store/productsStore";
import { getSubcategories } from "../../lib/categoryHierarchy";
import CategoryTile from "../../components/cards/CategoryTile";
import ProjectCard from "../../components/cards/ProjectCard";
import ProductCard from "../../components/cards/ProductCard";
import SectionHeader from "../../components/ui/SectionHeader";
import Button from "../../components/ui/Button";
import EmptyState from "../../components/ui/EmptyState";
import NotFoundScreen from "../NotFoundScreen";
import ErrorState from "../../components/ui/ErrorState";
import SafeImage from "../../components/ui/SafeImage";
import { PageSkeleton, ProjectCardSkeleton } from "../../components/ui/Skeleton";
import useCatalogStatus from "../../hooks/useCatalogStatus";
import useSeo from "../../hooks/useSeo";

export default function CategoryLandingScreen() {
  const { categoryId } = useParams<{ categoryId: string }>();
  const navigate = useNavigate();
  const categories = useCategoriesStore((s) => s.categories);
  const projects = useProjectsStore((s) => s.projects);
  const products = useProductsStore((s) => s.products);

  const category = categories.find((c) => c.id === categoryId);
  const subcategories = useMemo(
    () => (categoryId ? getSubcategories(categories, categoryId) : []),
    [categories, categoryId]
  );
  const leafIds = useMemo(() => {
    if (!categoryId) return new Set<string>();
    return subcategories.length > 0 ? new Set(subcategories.map((c) => c.id)) : new Set([categoryId]);
  }, [categoryId, subcategories]);

  const categoryProjects = useMemo(
    () => projects.filter((p) => p.status === "accepted" && leafIds.has(p.category)),
    [projects, leafIds]
  );
  const categoryProducts = useMemo(() => {
    const acceptedProjectIds = new Set(categoryProjects.map((p) => p.id));
    return products
      .filter((p) => acceptedProjectIds.has(p.projectId) && !p.isHidden && p.availability === "available" && leafIds.has(p.category))
      .sort((a, b) => b.viewCount - a.viewCount)
      .slice(0, 8);
  }, [products, categoryProjects, leafIds]);

  const { ready, failed, retry } = useCatalogStatus();
  useSeo({
    title: category ? `${category.label} — منتجات ومشاريع منزلية` : "التصنيفات",
    description: category
      ? `تصفّح ${category.label} من الأسر المنتجة والمشاريع المنزلية في السعودية، وتواصل مع صاحب المشروع مباشرة عبر واتساب.`
      : undefined,
    image: category?.image,
    noindex: !category,
  });

  // Categories load before projects, so a missing category before the catalog
  // is ready is "still loading", not "doesn't exist".
  if (!category && failed) return <ErrorState onRetry={retry} />;
  if (!category && !ready) return <PageSkeleton />;
  if (!category) return <NotFoundScreen />;

  return (
    <div className="pb-16">
      <div className="border-b border-line bg-warm-cream">
        <div className="mx-auto flex max-w-7xl items-center px-4 py-3 md:px-8">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="text-body-sm flex items-center gap-1.5 font-semibold text-ink"
          >
            <ArrowRight size={18} /> رجوع
          </button>
        </div>
      </div>

      <div className="relative h-48 w-full overflow-hidden bg-warm-beige md:h-64">
        <SafeImage src={category.image} alt="" fetchPriority="high" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-4 pb-5 md:px-8">
          <h1 className="text-h1 md:text-display text-white">{category.label}</h1>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-8 md:px-8">
        {subcategories.length > 0 && (
          <section>
            <SectionHeader title="تصنيفات فرعية" />
            <div className="mt-4 flex flex-wrap gap-4 md:gap-6">
              {subcategories.map((sub) => (
                <CategoryTile key={sub.id} category={sub} onClick={() => navigate(`/explore?category=${sub.id}`)} />
              ))}
            </div>
          </section>
        )}

        <section>
          <SectionHeader
            title={`مشاريع في ${category.label}`}
            onSeeAll={() => navigate(`/explore?mode=projects&category=${category.id}`)}
          />
          {failed ? (
            <ErrorState onRetry={retry} />
          ) : !ready ? (
            <div className="scrollbar-none mt-4 flex gap-3 overflow-x-auto pb-1 md:gap-4">
              {Array.from({ length: 3 }, (_, i) => (
                <ProjectCardSkeleton key={i} compactOnMobile />
              ))}
            </div>
          ) : categoryProjects.length === 0 ? (
            <div className="mt-4">
              <EmptyState icon={<Search size={24} />} title="لا توجد مشاريع بعد في هذه الفئة" />
            </div>
          ) : (
            <div className="scrollbar-none mt-4 flex gap-3 overflow-x-auto pb-1 md:gap-4">
              {categoryProjects.map((p) => (
                <ProjectCard key={p.id} project={p} compactOnMobile />
              ))}
            </div>
          )}
        </section>

        {categoryProducts.length > 0 && (
          <section>
            <SectionHeader
              title="منتجات مختارة"
              onSeeAll={() => navigate(`/explore?mode=products&category=${category.id}`)}
            />
            <div className="mt-4 grid grid-cols-3 gap-3 md:grid-cols-4 md:gap-4">
              {categoryProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        <div className="flex justify-center">
          <Button
            variant="primary"
            size="lg"
            icon={<ChevronLeft size={16} />}
            onClick={() => navigate(`/explore?category=${category.id}`)}
          >
            تصفّح كل منتجات {category.label}
          </Button>
        </div>
      </div>
    </div>
  );
}
