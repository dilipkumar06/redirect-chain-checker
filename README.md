# redirect-chain-checker

Shows every hop between the URL you give and the final page. Node 18+, no packages.

```bash
node chain.js http://example.com/old-page
```

More than one redirect is reported as a chain. Point the first URL straight at the last one to fix it. It follows HTTP redirects only, not meta refresh or JavaScript.
