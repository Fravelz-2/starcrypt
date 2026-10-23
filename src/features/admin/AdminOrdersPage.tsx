"use client";

import { useEffect, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";

import {
  AdminPageRestricted,
  useAdminPageAccess,
} from "@/features/admin/hooks/use-admin-page-access";
import { getDb } from "@/lib/firebase/client";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatFiatPrice } from "@/lib/format-price";
import type { Order } from "@/types/order";

export function AdminOrdersPage() {
  const { allowed } = useAdminPageAccess("orders.view.any");
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (!isFirebaseConfigured() || !allowed) return;

    let cancelled = false;
    let unsub: (() => void) | undefined;

    void getDb().then((db) => {
      if (cancelled) return;
      const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));
      unsub = onSnapshot(q, (snap) => {
        setOrders(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Order));
      });
    });

    return () => {
      cancelled = true;
      unsub?.();
    };
  }, [allowed]);

  if (!allowed) return <AdminPageRestricted />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-sc-text">Órdenes</h1>
      <p className="mt-2 text-sc-text-muted">{orders.length} órdenes totales</p>

      <div className="mt-8 space-y-3">
        {orders.map((order) => (
          <Card key={order.id}>
            <CardHeader>
              <CardTitle className="text-base">{order.listingTitle}</CardTitle>
              <CardDescription>
                {order.status} · {order.paymentType} ·{" "}
                {formatFiatPrice({
                  amount: order.amountFiat * order.quantity,
                  currency: order.currencyFiat,
                })}
              </CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
}
