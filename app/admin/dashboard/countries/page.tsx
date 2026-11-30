import CountryListAdmin from "@/components/admin/CountryListAdmin";

export default function CountryPagesAdminPage() {
  return (
    <div>
      <h1 className="text-2xl sm:text-3xl font-semibold text-[#1a3a1a] mb-2">Country pages</h1>
      <p className="text-sm text-[#5b6b5b] mb-6 max-w-2xl">
        Landing pages for students outside India, with class times in their time zone and prices in their currency.
        A page goes live only when everything in its checklist is filled in.
      </p>
      <CountryListAdmin />
    </div>
  );
}
