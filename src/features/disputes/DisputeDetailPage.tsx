"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";

import { useAuth } from "@/contexts/auth-context";
import { DisputeDetailHeader } from "@/features/disputes/DisputeDetailHeader";
import { DisputeMessagePanel } from "@/features/disputes/DisputeMessagePanel";
import { PageContainer } from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/button";
import {
  createDisputeProposal,
  escalateDispute,
  fetchDispute,
  respondDisputeProposal,
  sendDisputeMessage,
} from "@/lib/disputes/client-api";
import { getDb } from "@/lib/firebase/client";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import type { Dispute, DisputeMessage, DisputeProposalKind } from "@/types/dispute";
import type { Order } from "@/types/order";

type DisputeDetailPageProps = {
  disputeId: string;
  order?: Order;
};

type DisputeLoadState = {
  dispute: Dispute | null;
  loading: boolean;
  error: string | null;
};

type DisputeLoadAction =
  { type: "loaded"; dispute: Dispute } | { type: "failed"; error: string };

function disputeLoadReducer(
  state: DisputeLoadState,
  action: DisputeLoadAction,
): DisputeLoadState {
  switch (action.type) {
    case "loaded":
      return { dispute: action.dispute, loading: false, error: null };
    case "failed":
      return { ...state, loading: false, error: action.error };
    default:
      return state;
  }
}

export function DisputeDetailPage({ disputeId, order }: DisputeDetailPageProps) {
  const { user, isLoading: authLoading, hasPermission } = useAuth();
  const [loadState, dispatchLoad] = useReducer(disputeLoadReducer, {
    dispute: null,
    loading: true,
    error: null,
  });
  const [messages, setMessages] = useState<DisputeMessage[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { dispute, loading, error: loadError } = loadState;

  useEffect(() => {
    if (!isFirebaseConfigured()) return;
    let cancelled = false;

    void fetchDispute(disputeId)
      .then((data) => {
        if (cancelled) return;
        dispatchLoad({ type: "loaded", dispute: data.dispute });
        setMessages(data.messages);
      })
      .catch((err) => {
        if (!cancelled) {
          dispatchLoad({
            type: "failed",
            error: err instanceof Error ? err.message : "Error al cargar",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [disputeId]);

  useEffect(() => {
    if (!isFirebaseConfigured()) return;

    let unsub: (() => void) | undefined;
    void getDb().then((db) => {
      const q = query(
        collection(db, "disputes", disputeId, "messages"),
        orderBy("createdAt", "asc"),
      );
      unsub = onSnapshot(q, (snap) => {
        setMessages(
          snap.docs.map((d) => ({ id: d.id, ...d.data() }) as DisputeMessage),
        );
      });
    });

    return () => unsub?.();
  }, [disputeId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (authLoading) {
    return <p className="text-sc-text-muted">Cargando…</p>;
  }

  if (!user) {
    return <p className="text-sc-text-muted">Inicia sesión para ver esta disputa.</p>;
  }

  if (loading) {
    return <p className="text-sc-text-muted">Cargando disputa…</p>;
  }

  if (!dispute) {
    return (
      <p className="text-sc-text-muted">{loadError ?? "Disputa no encontrada."}</p>
    );
  }

  const isBuyer = dispute.buyerId === user.id;
  const isSeller = user.sellerId === dispute.sellerId;
  const isStaff = hasPermission("escrows.resolve");
  const isClosed = dispute.status === "resolved" || dispute.status === "cancelled";
  const activeProposal = messages.find(
    (m) => m.id === dispute.activeProposalId && m.proposalStatus === "pending",
  );

  const viewerRole = isStaff ? "staff" : isBuyer ? "buyer" : isSeller ? "seller" : null;
  if (!viewerRole) {
    return <p className="text-sc-text-muted">No tienes acceso a esta disputa.</p>;
  }

  async function handleSend() {
    if (!text.trim()) return;
    setSending(true);
    setError(null);
    try {
      await sendDisputeMessage(disputeId, text.trim());
      setText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo enviar");
    } finally {
      setSending(false);
    }
  }

  async function handleProposal(kind: DisputeProposalKind, amount?: number) {
    setSending(true);
    setError(null);
    try {
      await createDisputeProposal(disputeId, { kind, amount });
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear propuesta");
    } finally {
      setSending(false);
    }
  }

  async function handleRespondProposal(
    proposalId: string,
    action: "accept" | "reject",
  ) {
    setSending(true);
    setError(null);
    try {
      const result = await respondDisputeProposal(disputeId, proposalId, action);
      dispatchLoad({ type: "loaded", dispute: result.dispute });
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo responder");
    } finally {
      setSending(false);
    }
  }

  async function handleEscalate() {
    setSending(true);
    try {
      const updated = await escalateDispute(disputeId);
      dispatchLoad({ type: "loaded", dispute: updated });
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo escalar");
    } finally {
      setSending(false);
    }
  }

  return (
    <PageContainer maxWidth="3xl" className="space-y-6">
      <DisputeDetailHeader dispute={dispute} order={order} />

      <DisputeMessagePanel
        messages={messages}
        userId={user.id}
        isClosed={isClosed}
        activeProposal={activeProposal}
        viewerRole={viewerRole}
        text={text}
        sending={sending}
        error={error}
        bottomRef={bottomRef}
        onTextChange={setText}
        onSend={() => void handleSend()}
        onProposal={(kind, amount) => void handleProposal(kind, amount)}
        onRespondProposal={(id, action) => void handleRespondProposal(id, action)}
      />

      {isBuyer && !isClosed && dispute.status !== "escalated" && (
        <Button
          variant="secondary"
          onClick={() => void handleEscalate()}
          disabled={sending}
        >
          Solicitar mediación de Starcrypt
        </Button>
      )}
    </PageContainer>
  );
}
