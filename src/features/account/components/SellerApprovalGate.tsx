import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type SellerApprovalGateProps = {
  title?: string;
  description?: string;
  children?: React.ReactNode;
};

export function SellerApprovalGate({
  title = "Aprobación de vendedor requerida",
  description = "Un administrador debe revisar y aprobar tu cuenta de vendedor antes de publicar productos y solicitar cobros.",
  children,
}: SellerApprovalGateProps) {
  return (
    <Card className="border-sc-yellow/40 bg-sc-bg-elevated">
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      {children ? <CardContent>{children}</CardContent> : null}
    </Card>
  );
}
