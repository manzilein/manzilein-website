import { LocationsManager } from "@/components/admin/LocationsManager";
import { parseKind } from "@/app/lib/locationConfig";

export default async function ManageLocationsPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;
  const kind = parseKind(type);

  // key remounts the manager (resets page/search/filter) when the tab changes
  return <LocationsManager key={kind} kind={kind} />;
}