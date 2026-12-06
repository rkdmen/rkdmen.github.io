export const TOPICS = [
  {
    id: 'frontend',
    label: '🎨 Frontend',
    guide: [
      {
        heading: 'JavaScript core',
        points: [
          'Event loop: run the call stack, then every microtask (promises), then one macrotask (timers, I/O), then render.',
          'Closure: a function keeps access to the variables of the scope it was created in.',
          'let/const are block-scoped and sit in the temporal dead zone until declared; var is function-scoped and hoisted as undefined.',
          'this is set by how a function is called; arrow functions take this from the surrounding scope.',
          'Objects inherit through the prototype chain; class is syntax over prototypes.',
          'Use === to skip type coercion.'
        ]
      },
      {
        heading: 'Async',
        points: [
          'A promise is pending, then fulfilled or rejected, once.',
          'async/await is promise syntax; wrap awaits in try/catch or handle the returned promise.',
          'Promise.all fails fast; allSettled waits for every result; race takes the first to settle; any takes the first success.',
          'Run independent requests in parallel instead of awaiting them one by one.',
          'Cancel stale requests with AbortController.'
        ]
      },
      {
        heading: 'React',
        points: [
          'A render is a pure function of props and state; React diffs the result and updates the DOM.',
          'Keys tell React which list item is which across renders; use stable ids, not indexes, for lists that reorder.',
          'useEffect syncs with outside systems; return a cleanup; list every value it reads in the deps.',
          'Derive values during render instead of copying props into state.',
          'useMemo caches a value, useCallback caches a function, React.memo skips re-rendering on equal props; use them when profiling shows a cost.',
          'Lift state to the closest common parent; use context for rarely changing shared values.'
        ]
      },
      {
        heading: 'CSS and layout',
        points: [
          'Box model: content + padding + border + margin; box-sizing: border-box includes padding and border in width.',
          'Specificity: inline > id > class/attribute/pseudo-class > element; later rules win ties.',
          'Flexbox lays out one direction; grid lays out rows and columns together.',
          'position, opacity < 1, transform and z-index on positioned elements create stacking contexts; z-index only competes inside one.',
          'Mobile first: base styles for small screens, media or container queries for larger.'
        ]
      },
      {
        heading: 'Browser and performance',
        points: [
          'Rendering: HTML to DOM, CSS to CSSOM, render tree, layout, paint, composite.',
          'Layout (reflow) is costlier than paint; animate transform and opacity, which only composite.',
          'Core Web Vitals: LCP (loading), INP (responsiveness), CLS (visual stability).',
          'Ship less JS: code split by route, lazy load below the fold, compress and cache with hashed file names.',
          'Rendering modes: CSR in the browser, SSR per request, SSG at build time, ISR rebuilds static pages on a schedule.'
        ]
      },
      {
        heading: 'Security and accessibility',
        points: [
          'XSS: escape output, avoid innerHTML with user data, add a Content Security Policy.',
          'CSRF: SameSite cookies plus CSRF tokens on state-changing requests.',
          'CORS is a browser rule the server relaxes with Access-Control-Allow-* headers; it is not server protection.',
          'Semantic HTML first: button, label, headings, landmarks. ARIA only fills gaps.',
          'Every action works by keyboard with a visible focus style.'
        ]
      }
    ],
    cards: [
      { q: 'Which logs first: setTimeout(fn, 0) or Promise.resolve().then(fn)?', a: 'The promise. Microtasks run as soon as the stack is empty, before the next macrotask such as a timer.' },
      { q: 'What is a closure? Give a use.', a: 'A function that remembers the variables of the scope it was created in. Used for private state, factories and callbacks like debounce.' },
      { q: 'let vs var?', a: 'let is block-scoped and cannot be used before its declaration (temporal dead zone). var is function-scoped and hoisted as undefined.' },
      { q: 'What decides the value of this?', a: 'The call site: obj.fn() gives obj, new gives the new object, call/apply/bind set it explicitly. Arrow functions use the outer this.' },
      { q: 'Debounce vs throttle?', a: 'Debounce runs once after events stop for N ms (search input). Throttle runs at most once every N ms (scroll, resize).' },
      { q: 'Promise.all vs Promise.allSettled?', a: 'all rejects on the first failure. allSettled waits for every promise and reports each result.' },
      { q: 'Why do React lists need keys?', a: 'Keys let React match items between renders so state and DOM stay with the right item. Index keys break when the list reorders.' },
      { q: 'When does useEffect run and clean up?', a: 'After the render is committed, and again when a dependency changes. The cleanup runs before the next effect and on unmount.' },
      { q: 'useMemo vs useCallback?', a: 'useMemo caches a computed value; useCallback caches a function. Both recompute only when deps change.' },
      { q: 'Controlled vs uncontrolled input?', a: 'Controlled: React state holds the value and onChange updates it. Uncontrolled: the DOM holds it and you read it with a ref.' },
      { q: 'Flexbox or grid?', a: 'Flexbox for one direction (a row of buttons). Grid for two-dimensional layouts (page, card gallery).' },
      { q: 'Why does a high z-index not bring an element to the front?', a: 'It is inside a different stacking context (from transform, opacity, position + z-index). z-index only compares siblings within one context.' },
      { q: 'Reflow vs repaint?', a: 'Reflow recalculates layout (size, position) and is costly. Repaint redraws pixels. transform and opacity skip both and only composite.' },
      { q: 'What are the Core Web Vitals?', a: 'LCP: largest content shown under 2.5s. INP: response to input under 200ms. CLS: layout shift under 0.1.' },
      { q: 'How do you prevent XSS?', a: 'Escape or encode output, never put user input into innerHTML, sanitize rich text, and add a CSP.' },
      { q: 'What is CORS?', a: 'A browser rule blocking cross-origin reads unless the server sends Access-Control-Allow-Origin. Preflight OPTIONS checks non-simple requests.' },
      { q: 'SSR vs CSR vs SSG?', a: 'SSR renders HTML per request (fresh, SEO). CSR renders in the browser (app-like, slower first paint). SSG renders at build time (fastest, static).' },
      { q: 'How is CSS specificity compared?', a: 'Count ids, then classes/attributes/pseudo-classes, then elements, and compare left to right. Inline styles beat all of them; !important overrides normal rules.' },
      { q: 'What does box-sizing: border-box change?', a: 'width and height include padding and border, so adding padding no longer widens the box. The default content-box sizes only the content.' },
      { q: 'What is hydration?', a: 'React attaches state and event handlers to server-rendered HTML so it becomes interactive. If the client render differs from the server HTML, you get a hydration mismatch.' },
      { q: 'How does React reconciliation work?', a: 'React compares the new element tree with the previous one. A different element type replaces the subtree; the same type updates props in place; keys match list items.' },
      { q: 'useRef vs useState?', a: 'Setting state triggers a re-render. A ref holds a mutable value or DOM node that persists across renders without re-rendering.' },
      { q: 'What is event delegation?', a: 'One listener on a parent handles events from its children using event.target. It works because most events bubble up the DOM.' },
      { q: 'Why use a <button> instead of a clickable <div>?', a: 'A button is focusable, fires on Enter and Space, and is announced as a button by screen readers. A div needs tabindex, key handlers and a role to match.' },
      { q: 'How do you prevent CSRF?', a: 'Use SameSite cookies and require a CSRF token or custom header on state-changing requests. Never change state on GET.' },
      { q: '== vs ===?', a: '=== compares value and type with no conversion. == converts types first, so 0 == "" is true. Use ===.' },
      { q: 'How does the prototype chain work?', a: 'If a property is not on an object, JS looks on its prototype, then that prototype’s prototype, until null. class methods live on the prototype.' }
    ]
  },
  {
    id: 'backend',
    label: '🗄️ Backend',
    guide: [
      {
        heading: 'HTTP and APIs',
        points: [
          'GET reads, POST creates, PUT replaces, PATCH updates part, DELETE removes.',
          'Idempotent: GET, PUT, DELETE. POST is not; add an idempotency key when retries are possible.',
          'Status codes: 2xx success, 4xx client error, 5xx server error.',
          'Resources are nouns (/users/42/orders); version the API (/v1) or by header.',
          'Pagination: offset is simple but slow and shifts on inserts; cursor (after=id) is stable and fast.'
        ]
      },
      {
        heading: 'Databases',
        points: [
          'SQL: schema, joins, transactions. NoSQL: flexible schema, scales out, access-pattern driven.',
          'Index (B-tree): faster reads on the indexed columns, slower writes, more storage. Leftmost prefix rule for composite indexes.',
          'ACID: atomic, consistent, isolated, durable.',
          'Isolation levels trade anomalies (dirty read, non-repeatable read, phantom) for speed.',
          'N+1: one query for the list plus one per item; fix with a join or batch load.',
          'Check the plan with EXPLAIN before adding indexes.',
          'Change schemas with expand and contract: add, backfill, switch reads, then drop the old column.'
        ]
      },
      {
        heading: 'Caching',
        points: [
          'Cache-aside: read the cache, on a miss read the DB and fill the cache.',
          'Write-through writes cache and DB together; write-back writes cache first and flushes later.',
          'Set a TTL and invalidate on writes; prefer deleting a key over updating it.',
          'Stampede: many misses at once hit the DB; use a lock, request coalescing or early refresh.'
        ]
      },
      {
        heading: 'Auth',
        points: [
          'Authentication is who you are; authorization is what you may do.',
          'Sessions: server stores state, cookie holds an id, easy to revoke. JWT: signed token, stateless, hard to revoke before expiry.',
          'OAuth 2.0 delegates access; OpenID Connect adds login on top.',
          'Hash passwords with bcrypt, scrypt or Argon2 (slow, salted). Never encrypt or plain-hash them.',
          'Cookies: HttpOnly, Secure, SameSite.'
        ]
      },
      {
        heading: 'Background work',
        points: [
          'Queues decouple slow work (email, image processing) from the request.',
          'Most queues deliver at least once, so consumers must be idempotent.',
          'Retry with exponential backoff and jitter; send repeated failures to a dead-letter queue.',
          'Use the outbox pattern to write to the DB and publish an event without losing either.'
        ]
      },
      {
        heading: 'Reliability',
        points: [
          'Set timeouts on every network call.',
          'Rate limit with a token bucket or sliding window, per user or key.',
          'Observe with logs, metrics and traces; alert on symptoms (error rate, latency) not causes.',
          'Prevent lost updates with row locks (SELECT … FOR UPDATE) or optimistic locking (version column).'
        ]
      }
    ],
    cards: [
      { q: 'Which HTTP methods are idempotent?', a: 'GET, HEAD, PUT, DELETE, OPTIONS. Repeating them leaves the same state. POST and PATCH are not by default.' },
      { q: '401 vs 403?', a: '401: not authenticated (missing or bad credentials). 403: authenticated but not allowed.' },
      { q: 'How does an index speed up a query, and what does it cost?', a: 'A B-tree lets the DB find rows in O(log n) instead of scanning. It slows inserts and updates and uses storage.' },
      { q: 'What is the N+1 query problem?', a: 'Loading a list with one query, then one more query per item. Fix with a join, an IN query or a batch loader.' },
      { q: 'What does ACID stand for?', a: 'Atomicity (all or nothing), Consistency (rules hold), Isolation (transactions do not see each other mid-way), Durability (committed data survives crashes).' },
      { q: 'SQL or NoSQL?', a: 'SQL for relational data, joins and transactions. NoSQL for huge scale with known access patterns or flexible documents.' },
      { q: 'Offset vs cursor pagination?', a: 'Offset (LIMIT 20 OFFSET 400) is simple but slows down and skips rows on inserts. Cursor (WHERE id > last) stays fast and stable.' },
      { q: 'Sessions vs JWT?', a: 'Sessions keep state on the server and revoke instantly. JWTs are stateless and scale easily but are hard to revoke; keep them short-lived with refresh tokens.' },
      { q: 'How should passwords be stored?', a: 'Hashed with a slow, salted algorithm: Argon2, bcrypt or scrypt. Never plain, encrypted, or fast-hashed (SHA-256).' },
      { q: 'Explain cache-aside.', a: 'App checks the cache; on a miss it reads the DB, writes the cache with a TTL, and returns. Writes update the DB and delete the cache key.' },
      { q: 'What is a cache stampede?', a: 'A hot key expires and many requests hit the DB at once. Fix with a lock so one request refills it, or refresh before expiry.' },
      { q: 'Why must queue consumers be idempotent?', a: 'Most queues deliver at least once, so a message can arrive twice. Track processed ids or make the operation safe to repeat.' },
      { q: 'How does a token bucket rate limiter work?', a: 'Tokens refill at a fixed rate up to a max. Each request takes one; with none left it is rejected (429). Allows short bursts.' },
      { q: 'Two users update the same row. How do you avoid a lost update?', a: 'Pessimistic: lock the row (SELECT … FOR UPDATE). Optimistic: a version column; update WHERE version = old and retry if 0 rows change.' },
      { q: 'REST vs GraphQL?', a: 'REST: simple, cacheable, one endpoint per resource. GraphQL: client picks fields in one request, avoids over-fetching, harder to cache and rate limit.' },
      { q: 'Authentication vs authorization?', a: 'Authentication proves identity (login). Authorization checks permissions (can this user delete this post).' },
      { q: 'How does an idempotency key work?', a: 'The client sends a unique key with a POST. The server stores the key with the result and returns that result on a retry instead of doing the work twice.' },
      { q: '400 vs 409 vs 422 vs 429?', a: '400: malformed request. 409: conflicts with current state (duplicate, version mismatch). 422: well-formed but fails validation. 429: too many requests.' },
      { q: '502 vs 503 vs 504?', a: '502: a gateway got a bad response from upstream. 503: the service is unavailable (down or overloaded). 504: the gateway timed out waiting for upstream.' },
      { q: 'Name the SQL isolation levels.', a: 'Read uncommitted allows dirty reads. Read committed prevents them. Repeatable read also prevents non-repeatable reads. Serializable prevents phantoms and behaves as if transactions ran one at a time.' },
      { q: 'An index on (a, b). Does WHERE b = 1 use it well?', a: 'Usually not. A composite index works left to right, so it helps filters on a, or a and b, but not b alone.' },
      { q: 'Why use a connection pool?', a: 'Opening a DB connection is slow and the DB allows only so many. A pool reuses a fixed set of open connections and queues requests when all are busy.' },
      { q: 'Why add jitter to exponential backoff?', a: 'Backoff doubles the wait after each failure. Jitter randomizes it so clients don’t all retry at the same moment and overload the service again.' },
      { q: 'What is a dead-letter queue?', a: 'Where a message goes after failing a set number of retries. It keeps one bad message from blocking the queue and saves it for inspection or replay.' },
      { q: 'What problem does the outbox pattern solve?', a: 'A DB write and a message publish can’t share one transaction. Write the event to an outbox table in the same transaction; a relay publishes it afterward.' },
      { q: 'How do you change a schema with zero downtime?', a: 'Expand and contract: add the new column, write to both, backfill, switch reads, then drop the old column in a later deploy.' },
      { q: 'OAuth 2.0 vs OpenID Connect?', a: 'OAuth 2.0 gives an app an access token to call an API on the user’s behalf. OpenID Connect adds an ID token that says who the user is, for login.' }
    ]
  },
  {
    id: 'system-design',
    label: '🏗️ System design',
    guide: [
      {
        heading: 'Interview flow',
        points: [
          'Clarify requirements: features, users, read/write ratio, latency, consistency needs.',
          'Estimate scale: requests per second, storage per year, bandwidth.',
          'Define the API and data model.',
          'Draw the high-level design, then deep dive on the hardest part.',
          'Close with bottlenecks, failure cases and trade-offs.'
        ]
      },
      {
        heading: 'Scaling',
        points: [
          'Vertical: a bigger machine, simple but capped. Horizontal: more machines, needs stateless services.',
          'Keep app servers stateless; put sessions in a shared store.',
          'Load balancers spread traffic (round robin, least connections) and drop unhealthy nodes.',
          'CDNs serve static files and cached pages from the edge.'
        ]
      },
      {
        heading: 'Data at scale',
        points: [
          'Replication copies data for reads and failover; replicas can lag.',
          'Sharding splits data by key; pick a key that spreads load and avoids hot spots.',
          'Consistent hashing moves only a small share of keys when nodes join or leave.',
          'Denormalize and precompute for read-heavy paths.'
        ]
      },
      {
        heading: 'Consistency',
        points: [
          'CAP: during a network partition, choose consistency or availability.',
          'Strong consistency: every read sees the latest write. Eventual: replicas converge over time.',
          'Pick per feature: payments need strong; likes and view counts can be eventual.'
        ]
      },
      {
        heading: 'Messaging',
        points: [
          'Queue: each message goes to one consumer (jobs). Pub/sub: every subscriber gets it (events).',
          'Logs like Kafka keep ordered, replayable events per partition.',
          'Async fan-out keeps the write path fast.'
        ]
      },
      {
        heading: 'Classic designs',
        points: [
          'URL shortener: base62 id from a counter or hash, key-value store, cache hot links, 301 vs 302 redirect.',
          'News feed: fan-out on write for most users, on read for celebrities.',
          'Chat: WebSockets, per-conversation ordering, store then push, presence via heartbeats.',
          'Rate limiter: token bucket in Redis keyed by user, with atomic scripts.'
        ]
      }
    ],
    cards: [
      { q: 'What do you do in the first 5 minutes?', a: 'Clarify scope and requirements, agree on scale numbers, and list what is out of scope before drawing anything.' },
      { q: '1M daily users, 10 requests each. Average RPS?', a: '10M / 86,400 s ≈ 116 RPS on average. Plan for peaks of 2–5×.' },
      { q: 'Vertical vs horizontal scaling?', a: 'Vertical adds CPU/RAM to one machine: simple, capped, single point of failure. Horizontal adds machines: needs stateless services and a load balancer.' },
      { q: 'Why keep services stateless?', a: 'Any instance can serve any request, so you can add, remove or restart instances freely.' },
      { q: 'L4 vs L7 load balancer?', a: 'L4 routes by IP and port (fast). L7 reads HTTP and can route by path, header or cookie.' },
      { q: 'Replication vs sharding?', a: 'Replication copies the same data for reads and failover. Sharding splits data across nodes to scale writes and storage.' },
      { q: 'Why consistent hashing?', a: 'Adding or removing a node remaps only about 1/N of keys instead of nearly all of them.' },
      { q: 'Explain CAP.', a: 'When the network partitions, a distributed system must choose: stay consistent (reject some requests) or stay available (serve possibly stale data).' },
      { q: 'Strong vs eventual consistency: example of each?', a: 'Strong: bank balance, inventory checkout. Eventual: like counts, follower lists, search index.' },
      { q: 'Queue vs pub/sub?', a: 'Queue: one consumer handles each message (work distribution). Pub/sub: every subscriber gets each message (event broadcast).' },
      { q: 'Design a URL shortener: key points?', a: 'Generate a short base62 id, store id → URL in a key-value DB, cache popular ids, use 302 if you need click analytics.' },
      { q: 'News feed: fan-out on write or read?', a: 'Write: push posts into followers’ feeds (fast reads). Read: pull at view time. Hybrid: write for most users, read for accounts with millions of followers.' },
      { q: 'Chat app: how do messages reach users in real time?', a: 'Clients keep a WebSocket to a gateway; the server stores the message, then routes it to the recipient’s gateway via pub/sub.' },
      { q: 'Where do you cache?', a: 'Browser, CDN, API gateway, app (in-memory), shared cache (Redis), DB buffer. Cache closest to the user that keeps data fresh enough.' },
      { q: 'Common load balancing algorithms?', a: 'Round robin rotates through servers. Least connections picks the least busy one. IP or consistent hashing keeps a client on the same server.' },
      { q: 'How do you pick a shard key?', a: 'High cardinality, spreads reads and writes evenly, and keeps common queries on one shard. Avoid keys like date or a celebrity user id that create hot spots.' },
      { q: 'A user saves a profile and then sees old data. Why, and the fix?', a: 'The read hit a lagging replica. Read the user’s own data from the leader for a short window after a write, or wait for a replica that has caught up.' },
      { q: 'Write-through vs write-back vs write-around?', a: 'Write-through writes cache and DB together (consistent, slower writes). Write-back writes the cache and flushes later (fast, can lose data). Write-around writes only the DB; the cache fills on read.' },
      { q: 'How do you keep a cache fresh?', a: 'Delete the key when the data changes, and set a TTL as a safety net. For data owned by another service, invalidate from its change events.' },
      { q: 'What does a CDN do?', a: 'Caches content on edge servers near users, cutting latency and origin load. Use long cache headers with hashed file names, and purge or version on change.' },
      { q: 'What is back-pressure?', a: 'A slow consumer makes producers slow down instead of being flooded. Done with bounded queues, rejecting with 429 or 503, or letting consumers pull.' },
      { q: 'Message queue vs event stream?', a: 'Queue (SQS, RabbitMQ): a message is removed once processed; good for jobs. Stream (Kafka): an ordered log kept for a retention period that many consumers read and replay at their own offsets.' },
      { q: 'How does Kafka keep events in order?', a: 'Order holds only within a partition. Use the entity id as the message key so all its events go to the same partition.' },
      { q: 'Is exactly-once delivery possible?', a: 'Not across a network in general. Use at-least-once delivery plus idempotent consumers or dedupe by message id to get exactly-once effects.' },
      { q: '100M new records a month at 500 bytes each. Storage per year?', a: '100M × 500 B = 50 GB a month, about 600 GB a year. Multiply by the replica count, often 3.' },
      { q: 'Design a rate limiter: key points?', a: 'Pick an algorithm (token bucket or sliding window) and a key (user, IP, API key). Keep counters in Redis with atomic updates, return 429 with Retry-After, and decide whether to fail open or closed.' }
    ]
  },
  {
    id: 'behavioral',
    label: '🧠 Behavioral + CS',
    guide: [
      {
        heading: 'STAR answers',
        points: [
          'Situation and Task in two sentences, Action in detail, Result with numbers.',
          'Say "I" for your part; name what you would do differently.',
          'Prepare 6–8 stories (conflict, failure, leadership, tight deadline, ambiguity, impact) and reuse them.',
          'Keep each answer to about two minutes.'
        ]
      },
      {
        heading: 'Common questions',
        points: [
          'Tell me about yourself: present role, past highlights, why this role next.',
          'A conflict with a teammate and how it was resolved.',
          'A mistake or failure and what changed after.',
          'A project you are proud of, and your exact part.',
          'Why this company and this team.'
        ]
      },
      {
        heading: 'Questions to ask them',
        points: [
          'What does success look like in the first 90 days?',
          'How does the team ship and review code?',
          'What is the hardest problem the team faces right now?'
        ]
      },
      {
        heading: 'Big-O cheat sheet',
        points: [
          'Array: index O(1), search O(n), insert in the middle O(n).',
          'Hash map: get/set O(1) average, O(n) worst case.',
          'Balanced BST: search/insert O(log n). Heap: push/pop O(log n), peek O(1).',
          'Sorting: O(n log n) for merge, heap and quick (quick is O(n²) worst case).',
          'BFS/DFS on a graph: O(V + E).'
        ]
      },
      {
        heading: 'Coding patterns',
        points: [
          'Hash map for counts, lookups and pairs (two sum).',
          'Two pointers on sorted arrays or from both ends.',
          'Sliding window for contiguous subarrays or substrings.',
          'Binary search on sorted data or on the answer.',
          'BFS for shortest path in unweighted graphs; DFS for exploring and backtracking.',
          'Dynamic programming when subproblems overlap: define the state, the transition and the base case.'
        ]
      }
    ],
    cards: [
      { q: 'How should "Tell me about yourself" go?', a: 'About 90 seconds: what you do now, one or two highlights that fit the role, and why this role is your next step.' },
      { q: 'What is the STAR method?', a: 'Situation, Task, Action, Result. Spend most time on your actions and end with a measurable result.' },
      { q: 'How do you answer "Tell me about a failure"?', a: 'Pick a real one, own your part, explain what you did to fix it and what you changed so it would not repeat.' },
      { q: 'How do you answer a conflict question?', a: 'Show you listened, found the shared goal, used data to decide, and kept the relationship good afterward.' },
      { q: 'How do you answer "What is your weakness"?', a: 'A real, non-critical weakness, the concrete steps you take to manage it, and evidence it is improving.' },
      { q: 'Hash map lookup complexity?', a: 'O(1) on average. O(n) worst case when many keys collide.' },
      { q: 'Array vs linked list?', a: 'Array: O(1) index access, O(n) middle insert, cache friendly. Linked list: O(1) insert with a node reference, O(n) access.' },
      { q: 'Stack vs queue?', a: 'Stack is last in, first out (undo, DFS, parsing). Queue is first in, first out (BFS, task scheduling).' },
      { q: 'BFS vs DFS?', a: 'BFS explores level by level with a queue and finds shortest paths in unweighted graphs. DFS goes deep with a stack or recursion; good for paths, cycles and backtracking.' },
      { q: 'When can you use binary search?', a: 'When the data is sorted or the condition is monotonic (false…false, true…true). O(log n).' },
      { q: 'When does a sliding window fit?', a: 'Longest or shortest contiguous subarray or substring meeting a condition. Grow the right edge, shrink the left when the condition breaks. O(n).' },
      { q: 'What is a heap good for?', a: 'Getting the min or max repeatedly: top-k, merging sorted lists, scheduling, Dijkstra.' },
      { q: 'When is dynamic programming the right tool?', a: 'When the problem has overlapping subproblems and optimal substructure: climbing stairs, coin change, longest common subsequence.' },
      { q: 'How do you answer a prioritization question?', a: 'Show how you weighed impact, urgency and effort, agreed on priorities with stakeholders, and said what you deferred and why.' },
      { q: 'What if you disagree with your manager?', a: 'Raise it privately with data and hear their reasons. Once the decision is made, commit to it fully.' },
      { q: 'How do you answer a tight-deadline question?', a: 'Explain how you cut scope to the must-haves, flagged the risk early, and delivered. Mention what you followed up on afterward.' },
      { q: 'How do you handle unclear requirements?', a: 'Ask clarifying questions, write down your assumptions, ship a small version for feedback, and adjust.' },
      { q: 'How do you answer "Why this company?"', a: 'Name something specific about the product, team or problem, connect it to your experience, and say what you want to build there.' },
      { q: 'How do hash tables handle collisions?', a: 'Chaining keeps colliding keys in a list per bucket. Open addressing probes for the next free slot. Both resize when the load factor gets high.' },
      { q: 'Stack vs heap memory?', a: 'The stack holds function frames and local values, freed automatically on return; fast but small. The heap holds dynamically allocated objects, freed by the GC or manually.' },
      { q: 'Process vs thread?', a: 'A process has its own memory space. Threads run inside a process and share its memory, so they are cheaper to create but need locks around shared data.' },
      { q: 'What causes a deadlock?', a: 'Four conditions at once: mutual exclusion, hold and wait, no preemption, circular wait. Prevent it by always taking locks in the same order or using lock timeouts.' },
      { q: 'Two sum in O(n)?', a: 'Walk the array with a hash map of value → index. For each number, check whether target − number is already in the map.' },
      { q: 'How do you detect a cycle in a linked list?', a: 'Floyd’s algorithm: a slow pointer moves one step, a fast pointer two. They meet only if there is a cycle. O(n) time, O(1) space.' },
      { q: 'When do two pointers fit?', a: 'Sorted arrays (pair sums, removing duplicates) or scanning from both ends (palindromes, container with most water). Often turns O(n²) into O(n).' }
    ]
  }
];
