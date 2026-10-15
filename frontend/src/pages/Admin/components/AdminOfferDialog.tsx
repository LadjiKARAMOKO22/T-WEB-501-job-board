import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "cn";
import {
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Clock,
  Eye,
  EyeOff,
  Hash,
  Inbox,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Save,
  Trash2,
  Users,
  Wallet,
} from "lucide-react";
import {
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import type {
  AdminOffer,
  AdminOfferUpdatePayload,
  ContractType,
} from "../../../types";
import { AdminOfferDeleteDialog } from "./AdminOfferDeleteDialog";
import {
  applicationStatusClass,
  applicationStatusLabel,
  contractTypeClass,
  contractTypeLabel,
  countPendingApplications,
  formatDateTime,
  formatSalary,
  getApiErrorMessage,
  getInitials,
  getOwnerName,
  type ApplicationStatus,
} from "./offerFormatters";

export type AdminOfferDialogView = "overview" | "applications" | "edit";

interface AdminOfferDialogProps {
  offer: AdminOffer;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialView?: AdminOfferDialogView;
  onUpdateOffer: (id: number, data: AdminOfferUpdatePayload) => Promise<void>;
  onDeleteOffer: (id: number) => Promise<void>;
}

interface EditOfferForm {
  title: string;
  description: string;
  city: string;
  contract_type: ContractType;
  salary_min: string;
  salary_max: string;
  working_time: string;
  isAvailable: boolean;
}

const EDIT_FORM_ID = "admin-offer-edit-form";

const toEditForm = (offer: AdminOffer): EditOfferForm => ({
  title: offer.title,
  description: offer.description || "",
  city: offer.city || "",
  contract_type: offer.contract_type,
  salary_min: offer.salary_min?.toString() || "",
  salary_max: offer.salary_max?.toString() || "",
  working_time: offer.working_time || "",
  isAvailable: offer.isAvailable,
});

const isSameForm = (a: EditOfferForm, b: EditOfferForm) =>
  (Object.keys(a) as (keyof EditOfferForm)[]).every((key) => a[key] === b[key]);

const fieldClassName =
  "flex w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

const APPLICATION_FILTERS: {
  value: "ALL" | ApplicationStatus;
  label: string;
}[] = [
  { value: "ALL", label: "Toutes" },
  { value: "PENDING", label: "En attente" },
  { value: "ACCEPTED", label: "Acceptées" },
  { value: "REJECTED", label: "Refusées" },
];

const tabTriggerClassName =
  "flex-none! rounded-none! border-0! border-b-2! border-transparent px-3 py-2.5 font-medium text-slate-500 hover:text-slate-900 data-active:border-black data-active:text-black data-active:shadow-none! data-active:bg-transparent!";

export function AdminOfferDialog({
  offer,
  open,
  onOpenChange,
  initialView = "overview",
  onUpdateOffer,
  onDeleteOffer,
}: AdminOfferDialogProps) {
  const [view, setView] = useState<AdminOfferDialogView>(initialView);
  const [form, setForm] = useState<EditOfferForm>(() => toEditForm(offer));
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [applicationFilter, setApplicationFilter] = useState<
    "ALL" | ApplicationStatus
  >("ALL");

  const ownerName = getOwnerName(offer);
  const pendingCount = countPendingApplications(offer);
  const isDirty = !isSameForm(form, toEditForm(offer));

  const salaryMin = form.salary_min ? Number(form.salary_min) : null;
  const salaryMax = form.salary_max ? Number(form.salary_max) : null;
  const salaryError =
    salaryMin !== null && salaryMax !== null && salaryMin > salaryMax
      ? "Le salaire minimum doit être inférieur ou égal au maximum."
      : null;

  const filteredApplications =
    applicationFilter === "ALL"
      ? offer.applications
      : offer.applications.filter(
          (application) => application.status === applicationFilter,
        );

  const handleChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value, type } = event.target;
    setForm((current) => ({
      ...current,
      [name]:
        type === "checkbox"
          ? (event.target as HTMLInputElement).checked
          : value,
    }));
  };

  const resetForm = () => {
    setForm(toEditForm(offer));
    setFormError(null);
  };

  const handleCancelEdit = () => {
    resetForm();
    setView("overview");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.title.trim() || salaryError || !isDirty) return;

    setIsSaving(true);
    setFormError(null);
    try {
      await onUpdateOffer(offer.id, {
        title: form.title.trim(),
        description: form.description.trim(),
        city: form.city.trim(),
        contract_type: form.contract_type,
        salary_min: salaryMin,
        salary_max: salaryMax,
        working_time: form.working_time.trim(),
        isAvailable: form.isAvailable,
      });
      setView("overview");
    } catch (err) {
      setFormError(getApiErrorMessage(err, "L'enregistrement a échoué."));
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleAvailability = async () => {
    setIsToggling(true);
    try {
      await onUpdateOffer(offer.id, { isAvailable: !offer.isAvailable });
      setForm((current) => ({ ...current, isAvailable: !offer.isAvailable }));
    } catch (err) {
      console.error(err);
    } finally {
      setIsToggling(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-4xl">
        {/* En-tête */}
        <DialogHeader className="gap-3 border-b border-slate-200 p-5 pr-12">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <BriefcaseBusiness className="h-5 w-5" />
            </div>
            <div className="min-w-0 space-y-1.5">
              <DialogTitle className="text-lg leading-tight font-semibold text-slate-900">
                {offer.title}
              </DialogTitle>
              <DialogDescription className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-500">
                <span className="flex items-center gap-1">
                  <Building2 className="h-3.5 w-3.5" />
                  {offer.company_name}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {offer.city || "Lieu non renseigné"}
                </span>
                <span className="flex items-center gap-1">
                  <CalendarDays className="h-3.5 w-3.5" />
                  Publiée le {formatDateTime(offer.created_at)}
                </span>
              </DialogDescription>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="secondary"
              className={
                offer.isAvailable
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-slate-100 text-slate-600"
              }
            >
              {offer.isAvailable ? "Active" : "Fermée"}
            </Badge>
            <Badge
              variant="secondary"
              className={contractTypeClass[offer.contract_type]}
            >
              {contractTypeLabel[offer.contract_type]}
            </Badge>
            {pendingCount > 0 && (
              <Badge
                variant="secondary"
                className="bg-amber-100 text-amber-700"
              >
                {pendingCount} candidature{pendingCount > 1 ? "s" : ""} à
                traiter
              </Badge>
            )}
          </div>
        </DialogHeader>

        <Tabs
          value={view}
          onValueChange={(value: AdminOfferDialogView) => setView(value)}
          className="min-h-0 flex-1 gap-0"
        >
          <TabsList className="h-auto! w-full justify-start! gap-2 rounded-none border-b border-slate-200 bg-transparent! px-5 py-0">
            <TabsTrigger value="overview" className={tabTriggerClassName}>
              <Eye className="h-4 w-4" />
              Aperçu
            </TabsTrigger>
            <TabsTrigger value="applications" className={tabTriggerClassName}>
              <Users className="h-4 w-4" />
              Candidatures
              <span className="rounded-full bg-slate-100 px-1.5 text-xs text-slate-600">
                {offer.applications.length}
              </span>
            </TabsTrigger>
            <TabsTrigger value="edit" className={tabTriggerClassName}>
              <Pencil className="h-4 w-4" />
              Modifier
              {isDirty && (
                <span
                  className="h-1.5 w-1.5 rounded-full bg-blue-600"
                  aria-label="Modifications non enregistrées"
                />
              )}
            </TabsTrigger>
          </TabsList>

          <div className="min-h-0 flex-1 overflow-y-auto">
            {/* Aperçu */}
            <TabsContent value="overview" className="space-y-5 p-5">
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <StatTile
                  icon={<Users className="h-4 w-4" />}
                  label="Candidatures"
                  value={offer.applications.length.toString()}
                />
                <StatTile
                  icon={<Inbox className="h-4 w-4" />}
                  label="En attente"
                  value={pendingCount.toString()}
                  highlight={pendingCount > 0}
                />
                <StatTile
                  icon={<Wallet className="h-4 w-4" />}
                  label="Salaire"
                  value={formatSalary(offer)}
                />
                <StatTile
                  icon={<Clock className="h-4 w-4" />}
                  label="Temps de travail"
                  value={offer.working_time || "Non renseigné"}
                />
              </div>

              <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
                <section className="space-y-2">
                  <SectionTitle>Description</SectionTitle>
                  <p className="text-sm leading-6 whitespace-pre-line text-slate-700">
                    {offer.description || (
                      <span className="text-slate-400 italic">
                        Aucune description.
                      </span>
                    )}
                  </p>
                </section>

                <aside className="space-y-4">
                  <div className="space-y-3 rounded-xl border border-slate-200 p-4">
                    <SectionTitle>Auteur de l'annonce</SectionTitle>
                    <div className="flex items-center gap-3">
                      <Avatar
                        firstname={offer.owner.firstname}
                        lastname={offer.owner.lastname}
                      />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-900">
                          {ownerName}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {offer.company_name}
                        </p>
                      </div>
                    </div>
                    <a
                      href={`mailto:${offer.owner.email}`}
                      className="flex items-center gap-2 truncate text-sm text-blue-600 hover:underline"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0" />
                      {offer.owner.email}
                    </a>
                  </div>

                  <dl className="space-y-2.5 rounded-xl border border-slate-200 p-4 text-sm">
                    <SectionTitle>Informations</SectionTitle>
                    <InfoRow label="Contrat">
                      {contractTypeLabel[offer.contract_type]}
                    </InfoRow>
                    <InfoRow label="Ville">{offer.city || "—"}</InfoRow>
                    <InfoRow label="Publication">
                      {formatDateTime(offer.created_at)}
                    </InfoRow>
                    <InfoRow label="Référence">
                      <span className="flex items-center gap-0.5">
                        <Hash className="h-3 w-3" />
                        {offer.id}
                      </span>
                    </InfoRow>
                  </dl>
                </aside>
              </div>
            </TabsContent>

            {/* Candidatures */}
            <TabsContent value="applications" className="space-y-4 p-5">
              <div className="flex flex-wrap gap-2">
                {APPLICATION_FILTERS.map((filter) => {
                  const count =
                    filter.value === "ALL"
                      ? offer.applications.length
                      : offer.applications.filter(
                          (application) => application.status === filter.value,
                        ).length;
                  const isActive = applicationFilter === filter.value;
                  return (
                    <button
                      key={filter.value}
                      type="button"
                      onClick={() => setApplicationFilter(filter.value)}
                      className={cn(
                        "flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                        isActive
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
                      )}
                    >
                      {filter.label}
                      <span
                        className={
                          isActive ? "text-white/70" : "text-slate-400"
                        }
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {filteredApplications.length > 0 ? (
                <ul className="space-y-2">
                  {filteredApplications.map((application) => (
                    <li
                      key={application.id}
                      className="rounded-xl border border-slate-200 p-4"
                    >
                      <div className="flex items-start gap-3">
                        <Avatar
                          firstname={application.firstname}
                          lastname={application.lastname}
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-medium text-slate-900">
                              {application.firstname} {application.lastname}
                            </p>
                            <Badge
                              variant="secondary"
                              className={
                                applicationStatusClass[application.status]
                              }
                            >
                              {applicationStatusLabel[application.status]}
                            </Badge>
                          </div>
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                            <a
                              href={`mailto:${application.email}`}
                              className="flex items-center gap-1 text-blue-600 hover:underline"
                            >
                              <Mail className="h-3.5 w-3.5" />
                              {application.email}
                            </a>
                            {application.phone && (
                              <a
                                href={`tel:${application.phone}`}
                                className="flex items-center gap-1 text-slate-600 hover:underline"
                              >
                                <Phone className="h-3.5 w-3.5" />
                                {application.phone}
                              </a>
                            )}
                          </div>
                          {application.message && (
                            <p className="mt-2 rounded-lg bg-slate-50 p-3 text-sm whitespace-pre-line text-slate-700">
                              {application.message}
                            </p>
                          )}
                          <p className="pt-1 text-xs text-slate-400">
                            Reçue le {formatDateTime(application.created_at)}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
                  <Inbox className="h-6 w-6 text-slate-400" />
                  {offer.applications.length === 0
                    ? "Aucune candidature reçue pour cette offre."
                    : "Aucune candidature avec ce statut."}
                </div>
              )}
            </TabsContent>

            {/* Modification */}
            <TabsContent value="edit" className="p-5">
              <form
                id={EDIT_FORM_ID}
                onSubmit={handleSubmit}
                className="space-y-5"
                noValidate
              >
                <div className="grid gap-4 md:grid-cols-2">
                  <Field label="Titre" htmlFor="offer-title" required>
                    <Input
                      id="offer-title"
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      required
                      aria-invalid={!form.title.trim() || undefined}
                    />
                  </Field>
                  <Field label="Ville" htmlFor="offer-city">
                    <Input
                      id="offer-city"
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                      placeholder="Paris (75)"
                    />
                  </Field>
                  <Field label="Type de contrat" htmlFor="offer-contract">
                    <select
                      id="offer-contract"
                      name="contract_type"
                      value={form.contract_type}
                      onChange={handleChange}
                      className={cn(fieldClassName, "h-8 cursor-pointer")}
                    >
                      {(Object.keys(contractTypeLabel) as ContractType[]).map(
                        (type) => (
                          <option key={type} value={type}>
                            {contractTypeLabel[type]}
                          </option>
                        ),
                      )}
                    </select>
                  </Field>
                  <Field label="Temps de travail" htmlFor="offer-working-time">
                    <Input
                      id="offer-working-time"
                      name="working_time"
                      value={form.working_time}
                      onChange={handleChange}
                      placeholder="Temps plein, 35h..."
                    />
                  </Field>
                  <Field label="Salaire minimum (€)" htmlFor="offer-salary-min">
                    <Input
                      id="offer-salary-min"
                      name="salary_min"
                      type="number"
                      min="0"
                      value={form.salary_min}
                      onChange={handleChange}
                      aria-invalid={!!salaryError || undefined}
                    />
                  </Field>
                  <Field
                    label="Salaire maximum (€)"
                    htmlFor="offer-salary-max"
                    error={salaryError}
                  >
                    <Input
                      id="offer-salary-max"
                      name="salary_max"
                      type="number"
                      min="0"
                      value={form.salary_max}
                      onChange={handleChange}
                      aria-invalid={!!salaryError || undefined}
                    />
                  </Field>
                </div>

                <Field label="Description" htmlFor="offer-description">
                  <textarea
                    id="offer-description"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={8}
                    className={cn(fieldClassName, "min-h-32 resize-y py-2")}
                  />
                </Field>

                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 hover:bg-slate-50">
                  <input
                    name="isAvailable"
                    type="checkbox"
                    checked={form.isAvailable}
                    onChange={handleChange}
                    className="mt-0.5 h-4 w-4 accent-blue-600"
                  />
                  <span>
                    <span className="block text-sm font-medium text-slate-900">
                      Offre visible et ouverte aux candidatures
                    </span>
                    <span className="block text-xs text-slate-500">
                      Une offre fermée n'apparaît plus dans les résultats de
                      recherche.
                    </span>
                  </span>
                </label>

                {formError && (
                  <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                    {formError}
                  </p>
                )}
              </form>
            </TabsContent>
          </div>
        </Tabs>

        {/* Pied de modale : actions contextuelles */}
        <DialogFooter className="m-0 items-center rounded-none sm:justify-between">
          {view === "edit" ? (
            <>
              <p className="text-xs text-slate-500">
                {isDirty
                  ? "Modifications non enregistrées"
                  : "Aucune modification"}
              </p>
              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancelEdit}
                  disabled={isSaving}
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  form={EDIT_FORM_ID}
                  disabled={
                    isSaving || !isDirty || !form.title.trim() || !!salaryError
                  }
                >
                  <Save className="h-4 w-4" />
                  {isSaving ? "Enregistrement..." : "Enregistrer"}
                </Button>
              </div>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="ghost"
                className="text-red-600 hover:bg-red-50 hover:text-red-700"
                onClick={() => setIsDeleteOpen(true)}
              >
                <Trash2 className="h-4 w-4" />
                Supprimer
              </Button>
              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleToggleAvailability}
                  disabled={isToggling}
                >
                  {offer.isAvailable ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                  {offer.isAvailable ? "Fermer l'offre" : "Réactiver l'offre"}
                </Button>
                <Button type="button" onClick={() => setView("edit")}>
                  <Pencil className="h-4 w-4" />
                  Modifier
                </Button>
              </div>
            </>
          )}
        </DialogFooter>

        <AdminOfferDeleteDialog
          offer={offer}
          open={isDeleteOpen}
          onOpenChange={setIsDeleteOpen}
          onConfirm={onDeleteOffer}
        />
      </DialogContent>
    </Dialog>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
      {children}
    </p>
  );
}

function StatTile({
  icon,
  label,
  value,
  highlight = false,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={cn(
        "space-y-1 rounded-xl border p-3",
        highlight
          ? "border-amber-200 bg-amber-50"
          : "border-slate-200 bg-slate-50",
      )}
    >
      <p className="flex items-center gap-1.5 text-xs text-slate-500">
        {icon}
        {label}
      </p>
      <p className="truncate text-sm font-semibold text-slate-900">{value}</p>
    </div>
  );
}

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-slate-500">{label}</dt>
      <dd className="text-right font-medium text-slate-900">{children}</dd>
    </div>
  );
}

function Avatar({
  firstname,
  lastname,
}: {
  firstname?: string;
  lastname?: string;
}) {
  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
      {getInitials(firstname, lastname)}
    </div>
  );
}

function Field({
  label,
  htmlFor,
  required = false,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  error?: string | null;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-slate-700">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
