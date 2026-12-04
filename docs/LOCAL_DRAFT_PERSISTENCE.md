# Same-device application draft persistence

Signed-in users and the fictional feedback account use account-scoped encrypted device storage. Anonymous guests retain the existing temporary session storage. No draft-sync server or new backend service is used.

## Lifecycle

- Autosave preserves the source, translation, structured fields, sentence drafts and review state. The UI confirms completion after the storage transaction succeeds.
- Logout hides/unmounts the previous account's draft but retains its encrypted record. Signing back into the same account on the same installation/browser restores it.
- Account changes use separate storage scopes. Delayed saves keep their original account; loads wait for earlier saves. Authentication profile responses from an older session cannot restore that session's screen after logout.
- Successful account deletion also removes that account's local ciphertext/key; it does not remove another account's draft. Old repository writers are revoked.
- Existing session answers are migrated only to the same account, with read-back verification before the temporary record is removed. Guest answers are never silently copied into an account. A draft already lost when an older app session ended cannot be recovered.
- Read/decryption errors preserve the original record and block automatic overwriting. Storage errors are visible; there is no fallback to plaintext persistent storage.

## Storage

- **Android:** AES-256-GCM with a fresh IV, account scope as authenticated data, per-account Android Keystore keys, and atomic ciphertext files in `getNoBackupFilesDir()`. App backup is disabled. Keys are not exported to JavaScript.
- **Web/iPhone web demo:** AES-256-GCM via Web Crypto. IndexedDB stores a non-exportable origin-local CryptoKey and authenticated ciphertext atomically. No encryption key is stored as a plaintext string in localStorage. HTTPS or localhost is required.

The app's existing authentication controls which account repository is shown. Local encryption is not a substitute for authentication and does not protect against malicious code executing inside the app/origin, a compromised OS, or a person controlling an unlocked debugging environment. The feedback version uses a shared fictional test identity rather than real email authentication and must be tested with fictional data.

## Limits

No cross-device sync or recovery after uninstall, app-data reset, browser-data deletion or loss of the local key. A different browser/container on the same phone may have separate storage. Browser storage can be evicted; it is not a guaranteed backup. Exported PDF/HWP files and scheduler/community records are outside this encrypted application-draft store. Optional legacy narrative-workspace conversations remain session-only.

References: [Android Keystore AES-GCM](https://developer.android.com/reference/android/security/keystore/KeyGenParameterSpec), [Web Crypto](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API), [CryptoKey persistence](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto).
