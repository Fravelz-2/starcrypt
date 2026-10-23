"use client";

import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";

import { UserAuthorizationEditor } from "@/features/admin/components/UserAuthorizationEditor";
import { useAuth } from "@/contexts/auth-context";
import { getDb } from "@/lib/firebase/client";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { User } from "@/types/user";

export function AdminUsersPage() {
  const { hasPermission } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const canAssignRoles = hasPermission("users.assign_roles");
  const canView = hasPermission("users.view") || canAssignRoles;

  useEffect(() => {
    if (!isFirebaseConfigured() || !canView) return;

    let cancelled = false;
    let unsub: (() => void) | undefined;

    void getDb().then((db) => {
      if (cancelled) return;
      unsub = onSnapshot(collection(db, "users"), (snap) => {
        setUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as User));
      });
    });

    return () => {
      cancelled = true;
      unsub?.();
    };
  }, [canView]);

  if (!canView) {
    return <p className="p-8 text-sc-text-muted">Acceso restringido.</p>;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-sc-text">Usuarios</h1>
      <div className="mt-8 space-y-3">
        {users.map((profile) => (
          <Card key={profile.id}>
            <CardHeader className="flex flex-col items-stretch gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <CardTitle className="text-base">{profile.name}</CardTitle>
                <CardDescription>{profile.email}</CardDescription>
              </div>
              {canAssignRoles && <UserAuthorizationEditor profile={profile} />}
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
}
