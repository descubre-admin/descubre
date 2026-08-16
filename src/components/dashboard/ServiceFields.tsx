import { BriefcaseBusiness } from "lucide-react";
import { FormSection } from "@/components/dashboard/FormSection";

export type ServiceFieldsValue = {
  serviceCategory?: string | null;
  coverageArea?: string | null;
  serviceMode?: string | null;
  priceLabel?: string | null;
  yearsExperience?: number | null;
  specialties?: string[];
  features?: string[];
  emergencyService?: boolean;
  availableToday?: boolean;
};

const inputClassName = "mt-2 w-full rounded-xl border border-border bg-white px-3.5 py-3 text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/15";

export function ServiceFields({ value = {} }: { value?: ServiceFieldsValue }) {
  return (
    <FormSection title="Detalles del servicio" description="Ayudá a que te encuentren por lo que hacés, dónde trabajás y cómo atendés." icon={BriefcaseBusiness}>
      <div className="grid gap-6 sm:grid-cols-2">
        <div><label htmlFor="serviceCategory" className="text-sm font-semibold">Rubro</label><input id="serviceCategory" name="serviceCategory" maxLength={80} defaultValue={value.serviceCategory ?? ""} placeholder="Ej.: Electricidad, Plomería, Traslados" className={inputClassName}/></div>
        <div><label htmlFor="serviceMode" className="text-sm font-semibold">Modalidad</label><select id="serviceMode" name="serviceMode" defaultValue={value.serviceMode ?? "at_home"} className={inputClassName}><option value="at_home">A domicilio</option><option value="on_site">En local</option><option value="both">En local y a domicilio</option><option value="remote">Remoto</option></select></div>
        <div><label htmlFor="coverageArea" className="text-sm font-semibold">Zona de cobertura</label><input id="coverageArea" name="coverageArea" maxLength={160} defaultValue={value.coverageArea ?? ""} placeholder="Ej.: Reta y hasta 20 km" className={inputClassName}/></div>
        <div><label htmlFor="priceLabel" className="text-sm font-semibold">Precio orientativo</label><input id="priceLabel" name="priceLabel" maxLength={80} defaultValue={value.priceLabel ?? ""} placeholder="Ej.: Presupuesto sin cargo / Desde $..." className={inputClassName}/></div>
        <div><label htmlFor="yearsExperience" className="text-sm font-semibold">Años de experiencia</label><input id="yearsExperience" name="yearsExperience" type="number" min={0} max={80} defaultValue={value.yearsExperience ?? ""} className={inputClassName}/></div>
      </div>
      <div><label htmlFor="specialties" className="text-sm font-semibold">Prestaciones / especialidades</label><textarea id="specialties" name="specialties" rows={4} defaultValue={(value.specialties ?? []).join("\n")} placeholder={'Una por línea. Ej.:\nInstalaciones eléctricas\nReparaciones\nUrgencias'} className={`${inputClassName} resize-y`}/><p className="mt-2 text-xs text-muted-foreground">Una prestación por línea. Se mostrarán como opciones claras en tu ficha.</p></div>
      <div><label htmlFor="serviceFeatures" className="text-sm font-semibold">Características destacadas</label><textarea id="serviceFeatures" name="serviceFeatures" rows={3} defaultValue={(value.features ?? []).join("\n")} placeholder={'Una por línea. Ej.:\nPresupuesto sin cargo\nAcepta transferencias\nAtención a domicilio'} className={`${inputClassName} resize-y`}/></div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex items-center gap-3 rounded-xl border p-4"><input type="checkbox" name="emergencyService" defaultChecked={value.emergencyService}/><span><strong className="block text-sm">Urgencias</strong><span className="text-xs text-muted-foreground">Indicá que aceptás consultas urgentes.</span></span></label>
        <label className="flex items-center gap-3 rounded-xl border p-4"><input type="checkbox" name="availableToday" defaultChecked={value.availableToday}/><span><strong className="block text-sm">Disponible hoy</strong><span className="text-xs text-muted-foreground">Destacá disponibilidad inmediata.</span></span></label>
      </div>
    </FormSection>
  );
}
