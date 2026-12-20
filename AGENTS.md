# Coding conventions

- For TypeScript modules that group utility functions, export a namespace with the same name as the file. For example, `TxReceiptData.ts` exports `namespace TxReceiptData`.
- Export public functions from that namespace; keep implementation helpers private.
- In other files, import the namespace and call its functions through it, for example `TxReceiptData.decodeReceipt(...)`. Do not export or import these functions individually.
- Types and interfaces may remain named module exports. This convention does not require converting classes to namespaces.
