import { SAUDI_REGIONS, LEGACY_REGION_NAMED_CITIES, OTHER_CITIES_GROUP } from "../data/saudiRegions";
import { matchesNormalized, normalizeArabic } from "./arabic";

export interface CityGroup {
  region: string;
  cities: string[];
}

const regionOfCity = new Map<string, { regionIndex: number; cityIndex: number }>();
SAUDI_REGIONS.forEach((region, regionIndex) => {
  region.cities.forEach((city, cityIndex) => regionOfCity.set(city.name, { regionIndex, cityIndex }));
});
for (const [name, regionId] of Object.entries(LEGACY_REGION_NAMED_CITIES)) {
  const regionIndex = SAUDI_REGIONS.findIndex((r) => r.id === regionId);
  if (regionIndex >= 0) regionOfCity.set(name, { regionIndex, cityIndex: -1 });
}

const collator = new Intl.Collator("ar");

/** Groups the available city names (from the database) by region: regions in
 * their fixed order, each region's capital first, the rest alphabetically.
 * Cities not in the regions list go last under "مدن أخرى". */
export function groupCitiesByRegion(cities: string[], query = ""): CityGroup[] {
  const q = normalizeArabic(query);
  const buckets: string[][] = SAUDI_REGIONS.map(() => []);
  const others: string[] = [];

  for (const city of cities) {
    const place = regionOfCity.get(city);
    const regionName = place ? SAUDI_REGIONS[place.regionIndex].name : OTHER_CITIES_GROUP;
    if (q && !matchesNormalized(normalizeArabic(`${city} ${regionName}`), q)) continue;
    if (place) buckets[place.regionIndex].push(city);
    else others.push(city);
  }

  const groups: CityGroup[] = [];
  buckets.forEach((list, regionIndex) => {
    if (list.length === 0) return;
    const capital = SAUDI_REGIONS[regionIndex].cities[0].name;
    list.sort((a, b) => (a === capital ? -1 : b === capital ? 1 : collator.compare(a, b)));
    groups.push({ region: SAUDI_REGIONS[regionIndex].name, cities: list });
  });
  if (others.length > 0) groups.push({ region: OTHER_CITIES_GROUP, cities: others.sort(collator.compare) });
  return groups;
}

/** The same order as groupCitiesByRegion, flattened. */
export function sortCities(cities: string[]): string[] {
  return groupCitiesByRegion(cities).flatMap((g) => g.cities);
}
