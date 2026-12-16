import { useProjectsStore } from "../store/projectsStore";
import { useProductsStore } from "../store/productsStore";

/** Load state of the public catalog (projects + products), shared by every
 * public page so they all separate loading / success / empty / error the
 * same way:
 *  - `ready`  both lists have loaded at least once (empty is now meaningful)
 *  - `failed` a fetch failed and there is no data to show yet → retry UI */
export default function useCatalogStatus() {
  const projectsLoaded = useProjectsStore((s) => s.hasLoaded);
  const productsLoaded = useProductsStore((s) => s.hasLoaded);
  const projectsError = useProjectsStore((s) => s.error);
  const productsError = useProductsStore((s) => s.error);
  const ready = projectsLoaded && productsLoaded;
  const failed = !ready && (projectsError || productsError);

  function retry() {
    if (!projectsLoaded || projectsError) useProjectsStore.getState().fetchProjects();
    if (!productsLoaded || productsError) useProductsStore.getState().fetchProducts();
  }

  return { ready, failed, retry };
}
