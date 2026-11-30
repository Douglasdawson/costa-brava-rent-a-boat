import { useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface CampaignStats {
  code: {
    prefix: string;
    percent: number;
    issued: number;
    redeemed: number;
    expiresAt: string | null;
    serviceFrom: string | null;
    serviceUntil: string | null;
  };
  visits: { total: number; byDay: { day: string; n: number }[]; bySource: { source: string; n: number }[] };
  leads: { total: number; withMarketing: number; withInstagram: number; withPhone: number; byDay: { day: string; n: number }[] };
  inquiries: { total: number; converted: number; estimatedTotal: number; convertedTotal: number; byBoat: { boat: string | null; n: number }[] };
}

const pct = (a: number, b: number) => (b > 0 ? `${((a / b) * 100).toFixed(1)} %` : "-");
const eur = (n: number) => `${Math.round(n).toLocaleString("es-ES")} €`;

/** Monitor of a promo campaign landing: visits -> registrations -> requests with the code -> rentals. */
export function CampaignMonitor({ slug, title }: { slug: string; title: string }) {
  const { data, isLoading, isError } = useQuery<CampaignStats>({
    queryKey: ["/api/admin/campaigns", slug, "stats"],
    queryFn: async () => {
      const res = await fetch(`/api/admin/campaigns/${slug}/stats`, { credentials: "include" });
      if (!res.ok) throw new Error("Error al cargar la campaña");
      return res.json();
    },
    refetchInterval: 60_000,
  });

  if (isLoading) return <Skeleton className="h-48 w-full" />;
  if (isError || !data) return <p className="text-sm text-destructive">No se han podido cargar las estadísticas de {title}.</p>;

  const { visits, leads, inquiries, code } = data;
  const funnel: { label: string; value: number; rate: string }[] = [
    { label: "Visitas a la landing", value: visits.total, rate: "" },
    { label: "Registros", value: leads.total, rate: pct(leads.total, visits.total) + " de las visitas" },
    { label: "Aceptan marketing", value: leads.withMarketing, rate: pct(leads.withMarketing, leads.total) + " de los registros" },
    { label: "Peticiones con el código", value: inquiries.total, rate: pct(inquiries.total, leads.total) + " de los registros" },
    { label: "Convertidas en alquiler", value: inquiries.converted, rate: pct(inquiries.converted, inquiries.total) + " de las peticiones" },
  ];
  const last14 = [...visits.byDay.slice(-14)].reverse();
  const leadsByDay = new Map(leads.byDay.map(d => [d.day, d.n]));

  return (
    <section className="space-y-4 rounded-lg border p-4" aria-label={`Campaña ${title}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-heading text-lg font-semibold">Campaña {title}</h3>
          <p className="text-sm text-muted-foreground">
            Códigos personales {code.prefix}-móvil: {code.percent} % · emitidos {code.issued} · canjeados {code.redeemed}
            {code.expiresAt ? ` · peticiones hasta ${new Date(code.expiresAt).toLocaleDateString("es-ES")}` : ""}
          </p>
        </div>
        <Button variant="outline" size="sm" asChild>
          <a href={`/api/admin/campaigns/${slug}/leads.csv`}>
            <Download className="mr-2 h-4 w-4" />
            Descargar leads (CSV)
          </a>
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Embudo</TableHead>
            <TableHead className="text-right">Total</TableHead>
            <TableHead>Ratio</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {funnel.map(f => (
            <TableRow key={f.label}>
              <TableCell>{f.label}</TableCell>
              <TableCell className="text-right font-medium">{f.value}</TableCell>
              <TableCell className="text-muted-foreground">{f.rate}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <p className="text-sm text-muted-foreground">
        Con teléfono: {leads.withPhone} · con Instagram: {leads.withInstagram} · valor estimado de las peticiones: {eur(inquiries.estimatedTotal)} · de las convertidas: {eur(inquiries.convertedTotal)}
      </p>

      <div className="grid gap-6 md:grid-cols-2">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Origen (utm_source)</TableHead>
              <TableHead className="text-right">Visitas</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visits.bySource.length === 0 && (
              <TableRow>
                <TableCell colSpan={2} className="text-muted-foreground">Sin visitas todavía</TableCell>
              </TableRow>
            )}
            {visits.bySource.map(s => (
              <TableRow key={s.source}>
                <TableCell>{s.source}</TableCell>
                <TableCell className="text-right">{s.n}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Últimos días</TableHead>
              <TableHead className="text-right">Visitas</TableHead>
              <TableHead className="text-right">Registros</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {last14.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} className="text-muted-foreground">Sin datos todavía</TableCell>
              </TableRow>
            )}
            {last14.map(d => (
              <TableRow key={d.day}>
                <TableCell>{d.day}</TableCell>
                <TableCell className="text-right">{d.n}</TableCell>
                <TableCell className="text-right">{leadsByDay.get(d.day) ?? 0}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}
