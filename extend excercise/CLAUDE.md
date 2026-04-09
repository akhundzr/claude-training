# Ground Rules — Extend Exercise

## 1. Always serve D3 + CSV projects via localhost
For any project that fetches local files (CSV, JSON, etc.), start a local server before opening — never assume `file://` will work.
```
python3 -m http.server 8080
```

## 2. Use `nohup` for background servers
Background servers started with bare `&` exit when the shell closes. Always use:
```
nohup python3 -m http.server 8080 > /tmp/server.log 2>&1 &
```

## 3. Specify file paths upfront
Vague folder references ("the extend folder") require clarifying questions and timed-out searches. Always provide the exact path or enough detail to find the file in one step.

## 4. Read before touching — carry forward what works
Before modifying any working implementation, read it fully. Then touch only what the new requirement actually changes. Don't re-derive or rewrite what already works.
