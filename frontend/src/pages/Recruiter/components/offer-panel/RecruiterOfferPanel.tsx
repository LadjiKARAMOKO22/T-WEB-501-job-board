import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "cn";
import { Eye, Users } from "lucide-react";
import type { RecruiterOffer } from "../../../../types";
import { RecruiterApplicationsList } from "../applications/RecruiterApplicationsList";
import { toOfferForm } from "../offerForm";
import { RecruiterOfferPreview } from "../RecruiterOfferPreview";
import { OfferDetailsCard } from "./OfferDetailsCard";
import { OfferPanelHeader } from "./OfferPanelHeader";

export type OfferPanelView = "applications" | "preview";

interface RecruiterOfferPanelProps {
  offer: RecruiterOffer;
  view: OfferPanelView;
  onViewChange: (view: OfferPanelView) => void;
  onEdit: () => void;
  onDuplicate: () => void;
  onDeleted: () => void;
  /** Affiché sur mobile pour revenir à la liste */
  onBack?: () => void;
}

const tabTriggerClassName =
  "flex-none! rounded-none! border-0! border-b-2! border-transparent px-3 py-3 font-medium text-slate-500 hover:text-slate-900 data-active:border-black data-active:text-black data-active:shadow-none! data-active:bg-transparent!";

export function RecruiterOfferPanel({
  offer,
  view,
  onViewChange,
  onEdit,
  onDuplicate,
  onDeleted,
  onBack,
}: RecruiterOfferPanelProps) {
  return (
    <Card className="gap-0 overflow-hidden border-slate-200 p-0 shadow-sm">
      <OfferPanelHeader
        offer={offer}
        onEdit={onEdit}
        onDuplicate={onDuplicate}
        onDeleted={onDeleted}
        onBack={onBack}
      />

      <Tabs
        value={view}
        onValueChange={(value: OfferPanelView) => onViewChange(value)}
        className="gap-0"
      >
        <TabsList className="h-auto! w-full justify-start! gap-2 rounded-none border-b border-slate-200 bg-transparent! px-5 py-0">
          <TabsTrigger value="applications" className={tabTriggerClassName}>
            <Users className="h-4 w-4" />
            Candidats
            <span
              className={cn(
                "rounded-full px-1.5 text-xs",
                offer.pending_count > 0
                  ? "bg-amber-100 text-amber-700"
                  : "bg-slate-100 text-slate-600",
              )}
            >
              {offer.applications_count}
            </span>
          </TabsTrigger>
          <TabsTrigger value="preview" className={tabTriggerClassName}>
            <Eye className="h-4 w-4" />
            Aperçu de l'annonce
          </TabsTrigger>
        </TabsList>

        <TabsContent value="applications" className="p-5">
          <RecruiterApplicationsList
            offerId={offer.id}
            offerTitle={offer.title}
          />
        </TabsContent>

        <TabsContent value="preview" className="p-5">
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_260px]">
            <RecruiterOfferPreview
              form={toOfferForm(offer)}
              companyName={offer.company_name}
              logo={offer.logo}
            />
            <OfferDetailsCard offer={offer} />
          </div>
        </TabsContent>
      </Tabs>
    </Card>
  );
}
