# Coding conventions

- In TypeScript, put each field on its own line in classes, interfaces, object types, and object literals.
- For TypeScript modules that group utility functions, export a namespace with the same name as the file. For example, `TxReceiptData.ts` exports `namespace TxReceiptData`.
- Export public functions from that namespace; keep implementation helpers private.
- In other files, import the namespace and call its functions through it, for example `TxReceiptData.decodeReceipt(...)`. Do not export or import these functions individually.
- Types and interfaces may remain named module exports. This convention does not require converting classes to namespaces.

## Mask template formatting

- Write elements containing multiple child nodes across multiple lines.
- Put each child on its own line, using four-space indentation.
- Put the closing brace on a separate line.
- Keep simple single-child chains such as `td > UiNumberLabel ...;` on one line.
- Do not compress table rows or other multi-child blocks into one line.
