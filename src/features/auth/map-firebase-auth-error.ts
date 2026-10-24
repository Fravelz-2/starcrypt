import { FirebaseError } from "firebase/app";

import { SessionSyncError } from "@/lib/auth/establish-server-session";

export function mapFirebaseAuthError(err: unknown, fallback: string): string {
  if (err instanceof SessionSyncError) {
    return "La cuenta entró, pero no se pudo guardar la sesión. Recarga e inténtalo de nuevo.";
  }
  if (err instanceof FirebaseError) {
    switch (err.code) {
      case "auth/email-already-in-use":
        return "Ese correo ya está registrado.";
      case "auth/invalid-email":
        return "Correo inválido.";
      case "auth/weak-password":
        return "La contraseña debe tener al menos 6 caracteres.";
      case "auth/invalid-credential":
      case "auth/wrong-password":
      case "auth/user-not-found":
        return "Correo o contraseña incorrectos.";
      case "auth/too-many-requests":
        return "Demasiados intentos. Espera un momento e inténtalo de nuevo.";
      case "auth/popup-blocked":
        return (
          "El navegador bloqueó la ventana de Google. " +
          "Permite ventanas emergentes e inténtalo de nuevo."
        );
      case "auth/unauthorized-domain":
        return (
          "Este dominio no está autorizado en Firebase Auth. " +
          "Añade localhost en la consola de Firebase."
        );
      case "auth/operation-not-allowed":
        return "El inicio de sesión con Google no está habilitado en Firebase.";
      case "auth/account-exists-with-different-credential":
        return "Ya existe una cuenta con ese correo usando otro método de acceso.";
      case "auth/requires-recent-login":
        return "Por seguridad, confirma tu contraseña actual antes de continuar.";
      case "auth/network-request-failed":
        return "Error de red. Comprueba tu conexión e inténtalo de nuevo.";
      default:
        break;
    }
  }
  return fallback;
}
