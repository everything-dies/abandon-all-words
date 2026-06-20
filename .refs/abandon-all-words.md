Save a Delivery Fee component after a temporary failure.

Start with no Delivery Fee components.
The first attempt to save a Delivery Fee component fails because DPS is temporarily unavailable.
Retrying the save succeeds.

Open Price Schemes.
Open Components.
Choose Delivery Fee.
Create a new component.
Fill "Base Component Name" with "Retry Flat DF".
Check "Flat Delivery Fee".
Fill "Delivery Fee" with "2.50".
Save the component.

A temporary error notification should appear.
Press "Retry".

A saved confirmation should appear.
The Delivery Fee table should contain "Retry Flat DF".


```typescript
traverse(ast, {
    noun(path, meta) {
        // meta.page -> Playwright
    },

    verb(path, meta) {
        if (path.isIdentifier({ name: "Save" })) {
            // meta.page -> Playwright
        }
    },
});
```

```

```