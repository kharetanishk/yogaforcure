import CountryEditor from "@/components/admin/CountryEditor";
import { listTimeZones } from "@/lib/timezones";

export default function NewCountryPage() {
  return <CountryEditor zones={listTimeZones()} />;
}
