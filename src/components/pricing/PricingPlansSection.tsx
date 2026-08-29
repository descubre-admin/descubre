"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Building2,
  Check,
  Minus,
  Plus,
  Store,
  Trash2,
  Wrench,
} from "lucide-react";

import { buildCustomPlanRegisterUrl, isCustomBillingPeriod, parseCustomPlan } from "@/lib/customPlan";
import { cn } from "@/lib/utils";

type ModuleType = "individual" | "complex" | "camping" | "business" | "service";
type BillingPeriod = "monthly" | "annual";
type IndividualLocation = "same" | "different";
type BusinessRelation = "same-brand" | "different";
type ServiceRelation = "same-provider" | "different";
type FlowStep = "start" | "configure" | "add" | "review";

type PlanModule = {
  id: string;
  type: ModuleType;
  units: number;
  individualLocation?: IndividualLocation;
  businessRelation?: BusinessRelation;
  serviceRelation?: ServiceRelation;
};

type ModuleDefinition = {
  id: ModuleType;
  label: string;
  description: string;
  basePrice: number;
  includedUnits: number;
  extraUnitPrice: number;
  unitLabel: string;
  unitHint?: string;
  icon: typeof BedDouble;
};

const MODULES: ModuleDefinition[] = [
  {
    id: "individual",
    label: "Alojamiento",
    description: "Una casa, departamento o cabaña individual",
    basePrice: 7000,
    includedUnits: 1,
    extraUnitPrice: 1500,
    unitLabel: "Alojamientos individuales",
    unitHint: "Si publicás más de uno, te preguntamos si están en la misma ubicación.",
    icon: BedDouble,
  },
  {
    id: "complex",
    label: "Complejo",
    description: "Varias unidades de alojamiento en un mismo lugar",
    basePrice: 12000,
    includedUnits: 3,
    extraUnitPrice: 1500,
    unitLabel: "Unidades del complejo",
    unitHint: "Las primeras 3 unidades están incluidas.",
    icon: Building2,
  },
  {
    id: "camping",
    label: "Camping",
    description: "Camping con parcelas y unidades dentro del predio",
    basePrice: 12000,
    includedUnits: 3,
    extraUnitPrice: 1500,
    unitLabel: "Bungalows, cabañas o unidades",
    unitHint: "Las parcelas están incluidas y no se cobran por cantidad.",
    icon: Building2,
  },
  {
    id: "business",
    label: "Negocio",
    description: "Comercio, gastronomía, local o emprendimiento",
    basePrice: 6000,
    includedUnits: 1,
    extraUnitPrice: 1500,
    unitLabel: "Sucursales del mismo negocio",
    unitHint: "Indicá cuántas fichas necesitás. Después te preguntamos si son sucursales de la misma marca o negocios diferentes.",
    icon: Store,
  },
  {
    id: "service",
    label: "Servicio",
    description: "Profesional o prestador de servicios",
    basePrice: 4000,
    includedUnits: 1,
    extraUnitPrice: 2000,
    unitLabel: "Perfiles o ubicaciones",
    unitHint: "No cobramos por cantidad de servicios ofrecidos. Indicá sólo si necesitás más de un perfil o ubicación.",
    icon: Wrench,
  },
];

const STEP_ORDER: FlowStep[] = ["start", "configure", "add", "review"];
const STEP_LABELS = ["Empezá", "Configurá", "Agregá", "Revisá"];

const formatPrice = (value: number) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value);

function getDefinition(type: ModuleType) {
  return MODULES.find((module) => module.id === type)!;
}

function getModulePrice(module: PlanModule) {
  if (module.type === "individual") {
    if (module.units <= 1) return 7000;
    if (module.individualLocation === "same") return 10000;
    return module.units * 7000;
  }
  if (module.type === "business") {
    if (module.units <= 1) return 6000;
    return module.businessRelation === "same-brand" ? 6000 + (module.units - 1) * 3000 : module.units * 6000;
  }
  if (module.type === "service") {
    if (module.units <= 1) return 4000;
    return module.serviceRelation === "same-provider" ? 4000 + (module.units - 1) * 2000 : module.units * 4000;
  }

  const definition = getDefinition(module.type);
  const extras = Math.max(module.units - definition.includedUnits, 0);
  return definition.basePrice + extras * definition.extraUnitPrice;
}

function newModule(type: ModuleType): PlanModule {
  const definition = getDefinition(type);
  return {
    id: `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    units: definition.includedUnits,
    individualLocation: type === "individual" ? "different" : undefined,
    businessRelation: type === "business" ? "different" : undefined,
    serviceRelation: type === "service" ? "different" : undefined,
  };
}

function restoreModules(config?: string): PlanModule[] {
  const restored = parseCustomPlan(config);
  if (!restored) return [];

  return restored.map((module, index) => ({
    id: `${module.type}-restored-${index}`,
    type: module.type,
    units: module.units,
    individualLocation: module.individualLocation,
    businessRelation: module.businessRelation,
    serviceRelation: module.serviceRelation,
  }));
}

export function PricingPlansSection({
  initialConfig,
  initialBilling,
  source,
  legacyChoice = false,
}: {
  initialConfig?: string;
  initialBilling?: string;
  source?: string;
  legacyChoice?: boolean;
}) {
  const restoredModules = useMemo(() => restoreModules(initialConfig), [initialConfig]);
  const hasRestoredPlan = restoredModules.length > 0;

  const [billing, setBilling] = useState<BillingPeriod>(
    isCustomBillingPeriod(initialBilling) ? initialBilling : "monthly",
  );
  const [step, setStep] = useState<FlowStep>(hasRestoredPlan ? "review" : "start");
  const [modules, setModules] = useState<PlanModule[]>(() => restoredModules);
  const [activeModuleId, setActiveModuleId] = useState<string | null>(null);
  const flowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = flowRef.current;
    if (!element) return;

    const frame = window.requestAnimationFrame(() => {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
      element.focus({ preventScroll: true });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [step, activeModuleId]);

  const activeModule = modules.find((module) => module.id === activeModuleId) ?? null;
  const rawMonthly = useMemo(
    () => modules.reduce((total, module) => total + getModulePrice(module), 0),
    [modules],
  );
  const monthly = rawMonthly;
  const annual = monthly * 8;
  const annualEquivalentMonthly = annual / 12;
  const availableModules = MODULES.filter(
    (definition) => !modules.some((module) => module.type === definition.id),
  );

  const chooseModule = (type: ModuleType) => {
    if (type === "camping") return;
    const created = newModule(type);
    setModules((current) => [...current, created]);
    setActiveModuleId(created.id);
    setStep("configure");
  };

  const updateActiveUnits = (units: number) => {
    if (!activeModuleId) return;
    setModules((current) =>
      current.map((module) => {
        if (module.id !== activeModuleId) return module;
        if (module.type === "individual" && module.individualLocation === "same" && units >= 3) {
          return { ...module, type: "complex" as ModuleType, units: Math.max(3, units), individualLocation: undefined };
        }
        return { ...module, units };
      }),
    );
  };

  const updateIndividualLocation = (location: IndividualLocation) => {
    if (!activeModuleId) return;
    setModules((current) =>
      current.map((module) => {
        if (module.id !== activeModuleId || module.type !== "individual") return module;
        if (location === "same" && module.units >= 3) {
          return { ...module, type: "complex" as ModuleType, units: module.units, individualLocation: undefined };
        }
        return { ...module, individualLocation: location };
      }),
    );
  };

  const updateBusinessRelation = (relation: BusinessRelation) => {
    if (!activeModuleId) return;
    setModules((current) => current.map((module) => module.id === activeModuleId && module.type === "business" ? { ...module, businessRelation: relation } : module));
  };

  const updateServiceRelation = (relation: ServiceRelation) => {
    if (!activeModuleId) return;
    setModules((current) => current.map((module) => module.id === activeModuleId && module.type === "service" ? { ...module, serviceRelation: relation } : module));
  };

  const removeModule = (moduleId: string) => {
    setModules((current) => current.filter((module) => module.id !== moduleId));
    if (activeModuleId === moduleId) setActiveModuleId(null);
  };

  const continueFromConfigure = () => {
    setActiveModuleId(null);
    setStep("add");
  };

  const goBackFromConfigure = () => {
    if (!activeModuleId) return;
    const isOnlyModule = modules.length === 1;
    removeModule(activeModuleId);
    setStep(isOnlyModule ? "start" : "add");
  };

  const currentStepIndex = STEP_ORDER.indexOf(step);

  const continueToRegister = () => {
    if (modules.length === 0) return;

    const selectedModules = modules.map(
      ({ type, units, individualLocation, businessRelation, serviceRelation }) => ({
        type,
        units,
        individualLocation,
        businessRelation,
        serviceRelation,
      }),
    );

    if (source === "dashboard") {
      const params = new URLSearchParams({
        config: selectedModules
          .map((module) => {
            const detail =
              module.type === "individual"
                ? module.individualLocation ?? "different"
                : module.type === "business"
                  ? module.businessRelation ?? "different"
                  : module.type === "service"
                    ? module.serviceRelation ?? "different"
                    : undefined;

            return `${module.type}:${module.units}${detail ? `:${detail}` : ""}`;
          })
          .join(","),
        billing,
      });

      window.location.assign(`/dashboard/plan/review?${params.toString()}`);
      return;
    }

    window.location.assign(
      buildCustomPlanRegisterUrl(selectedModules, billing),
    );
  };

  return (
    <section
      id="planes"
      className="mx-auto w-full max-w-7xl px-3 pb-20 pt-10 sm:px-6 sm:pb-20 sm:pt-12 lg:px-8 lg:pb-14 lg:pt-10"
      aria-label="Armá tu plan Descubre"
    >
      <div className="mx-auto mb-6 max-w-3xl text-center sm:mb-7 lg:mb-5">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary">
          Un plan hecho para vos
        </p>
        <h2 className="mt-2 text-[1.75rem] font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-[2.35rem]">
          Armá tu plan Descubre
        </h2>
        <p className="mt-3 text-muted-foreground lg:mt-2">
          Sumá sólo lo que necesitás. Podés combinar alojamientos, complejos,
          campings, negocios y servicios en una misma cuenta.
        </p>
      </div>

      {source === "legacy-dashboard" ? (
        <div className="mx-auto mb-5 max-w-3xl rounded-2xl border border-primary/20 bg-primary/5 p-4 text-left">
          <p className="font-semibold text-foreground">Precargamos tu plan anterior</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Revisá las opciones antes de continuar. Podés agregar, quitar o modificar lo que necesites.
          </p>
          {legacyChoice ? (
            <p className="mt-2 text-sm font-medium text-primary">
              Tu plan anterior permitía hasta 5 alojamientos, pero no indicaba si eran individuales o un complejo. Te cargamos 5 alojamientos individuales como punto de partida: elegí la organización que corresponda antes de confirmar.
            </p>
          ) : null}
        </div>
      ) : null}

      <Progress currentStepIndex={currentStepIndex} />

      <div className="mx-auto mt-6 max-w-5xl sm:mt-8">
        {modules.length > 0 && step !== "review" && (
          <div className="sticky top-3 z-30 mb-4 flex items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-background/95 px-4 py-3 shadow-lg backdrop-blur sm:top-4 sm:px-5">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">Tu plan hasta ahora</p>
              <p className="mt-0.5 text-xl font-black text-primary sm:text-2xl">{formatPrice(monthly)}<span className="ml-1 text-sm font-semibold text-muted-foreground">/mes</span></p>
            </div>
            <button type="button" onClick={() => setStep("review")} className="shrink-0 rounded-xl border border-primary px-3 py-2 text-sm font-bold text-primary hover:bg-primary/5 sm:px-4">Ver detalle</button>
          </div>
        )}
        <div ref={flowRef} tabIndex={-1} className="min-w-0 scroll-mt-24 rounded-[1.5rem] border border-border bg-card p-4 shadow-sm outline-none sm:min-h-[500px] sm:scroll-mt-28 sm:rounded-[2rem] sm:p-8">
          {step === "start" && (
            <ModulePicker
              title="¿Qué querés publicar primero?"
              description="Elegí una opción para empezar. Después vas a poder agregar todas las que necesites."
              modules={MODULES}
              onSelect={chooseModule}
            />
          )}

          {step === "configure" && activeModule && (
            <ConfigureModule
              module={activeModule}
              onUnitsChange={updateActiveUnits}
              onIndividualLocationChange={updateIndividualLocation}
              onBusinessRelationChange={updateBusinessRelation}
              onServiceRelationChange={updateServiceRelation}
              onBack={goBackFromConfigure}
              onContinue={continueFromConfigure}
            />
          )}

          {step === "add" && (
            <AddMoreStep
              modules={modules}
              availableModules={availableModules}
              onAdd={chooseModule}
              onRemove={removeModule}
              onReview={() => setStep("review")}
            />
          )}

          {step === "review" && (
            <ReviewStep
              modules={modules}
              monthly={monthly}
              annual={annual}
              billing={billing}
              onBillingChange={setBilling}
              annualEquivalentMonthly={annualEquivalentMonthly}
              onBack={() => setStep("add")}
              onContinue={continueToRegister}
            />
          )}
        </div>
      </div>
    </section>
  );
}

function Progress({ currentStepIndex }: { currentStepIndex: number }) {
  const progress = (currentStepIndex / (STEP_LABELS.length - 1)) * 100;

  return (
    <div className="mx-auto w-full max-w-5xl overflow-visible px-0 sm:px-6">
      <div className="relative overflow-visible">
        <div
          className="absolute left-[12.5%] right-[12.5%] top-[18px] h-px bg-border"
          aria-hidden="true"
        >
          <div
            className="h-px bg-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="relative z-10 grid grid-cols-4 gap-0">
          {STEP_LABELS.map((label, index) => {
            const done = index < currentStepIndex;
            const active = index === currentStepIndex;
            return (
              <div key={label} className="flex min-w-0 flex-col items-center overflow-visible text-center">
                <div
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full border text-sm font-bold transition-colors",
                    done && "border-primary bg-primary text-primary-foreground",
                    active && "border-primary bg-background text-primary",
                    !done && !active && "border-border bg-background text-muted-foreground",
                  )}
                >
                  {done ? <Check className="h-4 w-4" /> : index + 1}
                </div>
                <p
                  className={cn(
                    "mt-2 max-w-full truncate px-0.5 text-[10px] font-semibold leading-tight min-[360px]:text-xs sm:text-sm",
                    active || done ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {label}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ModulePicker({
  title,
  description,
  modules,
  onSelect,
}: {
  title: string;
  description: string;
  modules: ModuleDefinition[];
  onSelect: (type: ModuleType) => void;
}) {
  return (
    <div>
      <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary">Paso 1</p>
      <h3 className="mt-2 text-xl font-bold leading-tight text-foreground sm:text-2xl">{title}</h3>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>

      <div className="mt-7 grid gap-4 sm:grid-cols-2">
        {modules.map(({ id, label, description: moduleDescription, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => id !== "camping" && onSelect(id)}
            disabled={id === "camping"}
            className={cn("group min-w-0 rounded-2xl border border-border p-4 text-left transition-all sm:p-5", id === "camping" ? "cursor-not-allowed opacity-60" : "hover:border-primary/50 hover:bg-primary/[0.03] hover:shadow-sm")}
          >
            {id === "camping" ? (
              <CampingIcon className="h-7 w-7 text-muted-foreground transition-colors group-hover:text-primary" />
            ) : (
              <Icon className="h-7 w-7 text-muted-foreground transition-colors group-hover:text-primary" />
            )}
            <div className="mt-4 flex items-center justify-between gap-3">
              <p className="font-bold text-foreground">{label}</p>
              {id === "camping" && <span className="rounded-full bg-primary/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-primary">Próximamente</span>}
              <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
            </div>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">{moduleDescription}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

function ConfigureModule({
  module,
  onUnitsChange,
  onIndividualLocationChange,
  onBusinessRelationChange,
  onServiceRelationChange,
  onBack,
  onContinue,
}: {
  module: PlanModule;
  onUnitsChange: (units: number) => void;
  onIndividualLocationChange: (location: IndividualLocation) => void;
  onBusinessRelationChange: (relation: BusinessRelation) => void;
  onServiceRelationChange: (relation: ServiceRelation) => void;
  onBack: () => void;
  onContinue: () => void;
}) {
  const definition = getDefinition(module.type);
  const price = getModulePrice(module);
  const showCounter = true;

  return (
    <div>
      <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary">Paso 2</p>
      <h3 className="mt-2 text-xl font-bold leading-tight text-foreground sm:text-2xl">Configurá {definition.label.toLowerCase()}</h3>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Ajustá esta parte de tu cuenta. Después vas a poder sumar otro tipo de publicación.
      </p>

      <div className="mt-7 rounded-2xl border border-border bg-muted/20 p-4 sm:p-5">
        <div className="flex min-w-0 flex-wrap items-start gap-3 sm:flex-nowrap sm:gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            {module.type === "camping" ? (
              <CampingIcon className="h-6 w-6" />
            ) : (
              <definition.icon className="h-6 w-6" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-bold text-foreground">{definition.label}</p>
            <p className="mt-1 text-sm text-muted-foreground">{definition.description}</p>
          </div>
          <p className="w-full text-right font-bold text-foreground sm:w-auto sm:shrink-0">{formatPrice(price)}</p>
        </div>
      </div>

      {showCounter && (
        <div className="mt-5">
          <Counter
            label={definition.unitLabel}
            hint={definition.unitHint}
            value={module.units}
            min={module.type === "complex" || module.type === "camping" ? definition.includedUnits : 1}
            onChange={onUnitsChange}
          />
        </div>
      )}

      {module.type === "individual" && module.units > 1 && (
        <div className="mt-5 rounded-2xl border border-border bg-primary/5 p-4">
          <p className="font-semibold text-foreground">¿Están en la misma ubicación?</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Esto define cómo calculamos el precio. Dos unidades en el mismo lugar tienen una tarifa especial.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <button type="button" onClick={() => onIndividualLocationChange("same")} className={cn("rounded-xl border p-4 text-left transition", module.individualLocation === "same" ? "border-primary bg-primary/10" : "border-border hover:border-primary/40")}>
              <span className="block font-semibold text-foreground">Sí, misma ubicación</span>
              <span className="mt-1 block text-sm text-muted-foreground">2 unidades: $10.000. Con 3 o más pasa a Complejo.</span>
            </button>
            <button type="button" onClick={() => onIndividualLocationChange("different")} className={cn("rounded-xl border p-4 text-left transition", module.individualLocation === "different" ? "border-primary bg-primary/10" : "border-border hover:border-primary/40")}>
              <span className="block font-semibold text-foreground">No, ubicaciones diferentes</span>
              <span className="mt-1 block text-sm text-muted-foreground">Cada alojamiento independiente vale $7.000.</span>
            </button>
          </div>
        </div>
      )}

      {module.type === "business" && module.units > 1 && (
        <RelationChoice title="¿Son sucursales del mismo negocio o negocios diferentes?" firstLabel="Misma marca / negocio" firstHint="La primera ficha vale $6.000 y cada sucursal adicional $3.000." secondLabel="Negocios diferentes" secondHint="Cada negocio independiente vale $6.000." selected={module.businessRelation === "same-brand" ? "first" : "second"} onFirst={() => onBusinessRelationChange("same-brand")} onSecond={() => onBusinessRelationChange("different")} />
      )}

      {module.type === "service" && module.units > 1 && (
        <RelationChoice title="¿Es el mismo prestador o son prestadores diferentes?" firstLabel="Mismo prestador / empresa" firstHint="El perfil principal vale $4.000 y cada ubicación o equipo adicional $2.000." secondLabel="Prestadores diferentes" secondHint="Cada prestador o empresa independiente vale $4.000." selected={module.serviceRelation === "same-provider" ? "first" : "second"} onFirst={() => onServiceRelationChange("same-provider")} onSecond={() => onServiceRelationChange("different")} />
      )}

      {module.type === "camping" && (
        <p className="mt-4 rounded-2xl bg-primary/5 p-4 text-sm leading-6 text-muted-foreground">
          Las parcelas están incluidas en el precio base del camping. Sólo ajustás aquí bungalows,
          cabañas u otras unidades publicables.
        </p>
      )}

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-border px-5 font-semibold text-foreground hover:bg-muted sm:w-auto"
        >
          <ArrowLeft className="h-4 w-4" /> Atrás
        </button>
        <button
          type="button"
          onClick={onContinue}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 font-bold text-primary-foreground shadow-md transition hover:opacity-90 sm:w-auto sm:px-6"
        >
          Continuar <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function AddMoreStep({
  modules,
  availableModules,
  onAdd,
  onRemove,
  onReview,
}: {
  modules: PlanModule[];
  availableModules: ModuleDefinition[];
  onAdd: (type: ModuleType) => void;
  onRemove: (id: string) => void;
  onReview: () => void;
}) {
  return (
    <div>
      <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary">Paso 3</p>
      <h3 className="mt-2 text-xl font-bold leading-tight text-foreground sm:text-2xl">¿Querés agregar algo más?</h3>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Tu cuenta puede combinar distintos tipos de publicación. Sumá todo lo que administrás desde Descubre.
      </p>

      <div className="mt-7 space-y-3">
        {modules.map((module) => {
          const definition = getDefinition(module.type);
          return (
            <div key={module.id} className="flex min-w-0 items-center gap-3 rounded-2xl border border-border p-3.5 sm:gap-4 sm:p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                {module.type === "camping" ? (
                  <CampingIcon className="h-5 w-5" />
                ) : (
                  <definition.icon className="h-5 w-5" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-foreground">{definition.label}</p>
                <p className="text-xs text-muted-foreground">
                  {module.units > 1 ? `${module.units} ${definition.unitLabel.toLowerCase()}` : definition.description}
                </p>
              </div>
              <p className="hidden font-bold text-foreground sm:block">{formatPrice(getModulePrice(module))}</p>
              <button
                type="button"
                onClick={() => onRemove(module.id)}
                aria-label={`Eliminar ${definition.label}`}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition hover:border-destructive/40 hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>

      {availableModules.length > 0 ? (
        <div className="mt-8">
          <p className="font-bold text-foreground">Agregar otro tipo de publicación</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {availableModules.map((definition) => (
              <button
                key={definition.id}
                type="button"
                onClick={() => definition.id !== "camping" && onAdd(definition.id)}
                disabled={definition.id === "camping"}
                className={cn("flex items-center gap-3 rounded-2xl border border-dashed border-border p-4 text-left transition", definition.id === "camping" ? "cursor-not-allowed opacity-60" : "hover:border-primary/50 hover:bg-primary/[0.03]")}
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <Plus className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2"><p className="font-semibold text-foreground">{definition.label}</p>{definition.id === "camping" && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase text-primary">Próximamente</span>}</div>
                  <p className="text-xs text-muted-foreground">{definition.description}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <p className="mt-8 rounded-2xl bg-muted/60 p-4 text-sm text-muted-foreground">
          Ya agregaste todos los tipos de publicación disponibles.
        </p>
      )}

      <div className="mt-8 flex justify-stretch sm:justify-end">
        <button
          type="button"
          onClick={onReview}
          disabled={modules.length === 0}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 font-bold text-primary-foreground shadow-md transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto sm:px-6"
        >
          Revisar mi plan <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function ReviewStep({
  modules,
  monthly,
  annual,
  billing,
  onBillingChange,
  annualEquivalentMonthly,
  onBack,
  onContinue,
}: {
  modules: PlanModule[];
  monthly: number;
  annual: number;
  billing: BillingPeriod;
  onBillingChange: (billing: BillingPeriod) => void;
  annualEquivalentMonthly: number;
  onBack: () => void;
  onContinue: () => void;
}) {
  return (
    <div>
      <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary">Paso 4</p>
      <h3 className="mt-2 text-xl font-bold leading-tight text-foreground sm:text-2xl">Revisá tu plan Descubre</h3>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Esto es lo que configuraste. Todavía podés volver y agregar o quitar módulos.
      </p>

      <div className="mt-5 divide-y divide-border rounded-2xl border border-border">
        {modules.map((module) => {
          const definition = getDefinition(module.type);
          return (
            <div key={module.id} className="flex min-w-0 flex-wrap items-center gap-3 p-4 sm:flex-nowrap sm:gap-4 sm:p-4">
              <div className="min-w-0 flex-1">
                <p className="font-bold text-foreground">{definition.label}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {module.units > 1 ? `${module.units} ${definition.unitLabel.toLowerCase()}` : definition.description}
                </p>
              </div>
              <p className="ml-auto whitespace-nowrap font-bold text-foreground">{formatPrice(getModulePrice(module))}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-6">
        <p className="font-bold text-foreground">¿Cómo preferís pagar?</p>
        <p className="mt-1 text-sm text-muted-foreground">Elegí la modalidad recién ahora, con tu plan ya armado.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={() => onBillingChange("monthly")} className={cn("rounded-2xl border p-5 text-left transition", billing === "monthly" ? "border-primary bg-primary/[0.06] ring-1 ring-primary" : "border-border hover:border-primary/40")}>
            <div className="flex items-center justify-between gap-3"><span className="font-bold text-foreground">Mensual</span>{billing === "monthly" && <Check className="h-5 w-5 text-primary" />}</div>
            <p className="mt-3 text-2xl font-black text-primary">{formatPrice(monthly)}<span className="text-sm font-semibold text-muted-foreground"> / mes</span></p>
            <p className="mt-2 text-xs text-muted-foreground">Pagás mes a mes.</p>
          </button>
          <button type="button" onClick={() => onBillingChange("annual")} className={cn("relative rounded-2xl border p-5 text-left transition", billing === "annual" ? "border-primary bg-primary/[0.06] ring-1 ring-primary" : "border-border hover:border-primary/40")}>
            <span className="absolute -top-2.5 right-3 rounded-full bg-primary px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-primary-foreground">Recomendado</span>
            <div className="flex items-center justify-between gap-3"><span className="font-bold text-foreground">Anual</span>{billing === "annual" && <Check className="h-5 w-5 text-primary" />}</div>
            <p className="mt-3 text-2xl font-black text-primary">{formatPrice(annual)}<span className="text-sm font-semibold text-muted-foreground"> / año</span></p>
            <p className="mt-2 text-sm font-semibold text-foreground">Pagás 8 meses y usás 12</p>
            <p className="mt-1 text-xs text-muted-foreground">Ahorrás 4 meses · equivale a {formatPrice(Math.round(annualEquivalentMonthly))}/mes.</p>
          </button>
        </div>
      </div>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-border px-5 font-semibold text-foreground hover:bg-muted sm:w-auto"
        >
          <ArrowLeft className="h-4 w-4" /> Modificar
        </button>
        <button
          type="button"
          onClick={onContinue}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 font-bold text-primary-foreground shadow-md transition hover:opacity-90 sm:w-auto sm:px-6"
        >
          Continuar con este plan <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function RelationChoice({ title, firstLabel, firstHint, secondLabel, secondHint, selected, onFirst, onSecond }: { title: string; firstLabel: string; firstHint: string; secondLabel: string; secondHint: string; selected: "first" | "second"; onFirst: () => void; onSecond: () => void; }) {
  return <div className="mt-5 rounded-2xl border border-border bg-primary/5 p-4"><p className="font-semibold text-foreground">{title}</p><div className="mt-4 grid gap-3 sm:grid-cols-2"><button type="button" onClick={onFirst} className={cn("rounded-xl border p-4 text-left transition", selected === "first" ? "border-primary bg-primary/10" : "border-border hover:border-primary/40")}><span className="block font-semibold text-foreground">{firstLabel}</span><span className="mt-1 block text-sm text-muted-foreground">{firstHint}</span></button><button type="button" onClick={onSecond} className={cn("rounded-xl border p-4 text-left transition", selected === "second" ? "border-primary bg-primary/10" : "border-border hover:border-primary/40")}><span className="block font-semibold text-foreground">{secondLabel}</span><span className="mt-1 block text-sm text-muted-foreground">{secondHint}</span></button></div></div>;
}

function Counter({
  label,
  hint,
  value,
  min,
  onChange,
}: {
  label: string;
  hint?: string;
  value: number;
  min: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex flex-col items-stretch gap-4 rounded-2xl border border-border p-4 min-[380px]:flex-row min-[380px]:items-center min-[380px]:justify-between">
      <div>
        <p className="font-semibold text-foreground">{label}</p>
        {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
      </div>
      <div className="flex shrink-0 items-center justify-between gap-3 min-[380px]:justify-start">
        <button
          type="button"
          aria-label={`Quitar ${label}`}
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-border disabled:opacity-30"
        >
          <Minus className="h-4 w-4" />
        </button>
        <span className="w-7 text-center font-bold tabular-nums text-foreground">{value}</span>
        <button
          type="button"
          aria-label={`Agregar ${label}`}
          onClick={() => onChange(value + 1)}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-border"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function CampingIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 20 12 5l9 15" />
      <path d="M7.5 20 12 13l4.5 7" />
      <path d="M12 5v15" />
    </svg>
  );
}
