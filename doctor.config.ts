/** @see firestore.rules — auth boundaries enforced server-side; client SDK chunks are expected. */
export default {
  ignore: {
    rules: [
      "react-doctor/artifact-baas-authority-surface",
      // Admin SDK writes in modules marked with `import "server-only"`.
      "react-doctor/firebase-client-owned-authz-field",
      // shadcn/ui compound primitives and large form state are intentional here.
      "react-doctor/no-multi-comp",
      "react-doctor/prefer-useReducer",
      // Generation guards after Firestore reads intentionally discard stale responses.
      "react-doctor/async-defer-await",
      // Unknown fiat codes lazily populate the module-level formatter cache once.
      "react-doctor/js-hoist-intl",
    ],
  },
};
