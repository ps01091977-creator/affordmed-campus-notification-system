# Afford Medical Notification System Evaluation

## Stage 1: Notification System REST APIs

### Core Actions Identified
1. **Fetch Notifications**: Retrieve a user's notifications, optionally filtered by read/unread status.
2. **Mark Notification as Read**: Update a specific notification's status to read.
3. **Mark All as Read**: Update all unread notifications for a user to read.
4. **Create Notification** (Internal/Admin): Send a new notification to a specific user or topic.

### REST Endpoints

#### 1. Fetch Notifications
- **Endpoint**: `GET /api/v1/notifications`
- **Description**: Fetches the recent notifications for the authenticated user.
- **Request Headers**:
  - `Authorization: Bearer <token>`
- **Query Parameters**:
  - `isRead` (boolean, optional)
  - `limit` (integer, default=20)
  - `offset` (integer, default=0)
- **Status Codes**: `200 OK`, `401 Unauthorized`
- **Response Body**:
  ```json
  {
    "data": [
      {
        "id": "uuid",
        "type": "Placement",
        "title": "Interview Scheduled",
        "message": "Your interview with Google is scheduled for tomorrow.",
        "isRead": false,
        "createdAt": "2026-06-08T10:00:00Z"
      }
    ],
    "pagination": {
      "total": 5,
      "limit": 20,
      "offset": 0
    }
  }
  ```

#### 2. Mark Notification as Read
- **Endpoint**: `PATCH /api/v1/notifications/:id/read`
- **Request Headers**:
  - `Authorization: Bearer <token>`
- **Status Codes**: `200 OK`, `404 Not Found`
- **Response Body**:
  ```json
  {
    "success": true,
    "message": "Notification marked as read."
  }
  ```

#### 3. Mark All as Read
- **Endpoint**: `PATCH /api/v1/notifications/read-all`
- **Request Headers**:
  - `Authorization: Bearer <token>`
- **Status Codes**: `200 OK`
- **Response Body**:
  ```json
  {
    "success": true,
    "message": "All notifications marked as read."
  }
  ```

### Real-Time Notification Mechanism
To deliver real-time notifications to users currently online, we will utilize **Server-Sent Events (SSE)** or **WebSockets**. SSE is ideal if the communication is strictly one-way (server to client), as it is simpler and works well over standard HTTP/2. If the client needs to frequently push events back, WebSockets are preferred. When a notification is created via the internal API, the backend will publish it to an event broker (e.g., Redis Pub/Sub), which the WebSocket/SSE servers will subscribe to and push the payload directly to the connected user.

---

## Stage 2: Database Recommendation

### Recommended Database: MongoDB (NoSQL Database)
Given the requirements of a high-throughput notification system, **MongoDB** is highly recommended over a traditional SQL database.

**SQL vs NoSQL Comparison & Justification for MongoDB:**
1. **Schema Flexibility**: Notifications often have varying payload structures (e.g., an 'Event' notification might contain a location link, while a 'Placement' notification contains an interview schedule). MongoDB's schemaless document model handles this unstructured data seamlessly, unlike SQL which requires rigid schema migrations.
2. **Horizontal Scalability**: NoSQL databases like MongoDB scale out horizontally using sharding, making it much easier to distribute high-volume writes (like system-wide broadcasts) across multiple servers compared to SQL's vertically scaled architectures.
3. **Read/Write Performance**: MongoDB is optimized for high-speed writes and fast document retrieval (e.g., fetching a user's embedded notification feed). SQL often suffers from complex JOIN overhead.
4. **Data Locality**: We can store all data required to render a notification in a single document, avoiding the need for relational joins.

### Database Schema (Mongoose Model)
```javascript
const NotificationSchema = new mongoose.Schema({
    userId: { type: String, required: true, index: true },
    type: { type: String, required: true, enum: ['Placement', 'Result', 'Event'] },
    title: { type: String, required: true },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now, index: true }
});
```

### Scaling Issues & Solutions
As data volume increases, a single MongoDB replica set will face bottlenecks during writes and slow reads for pagination.
**Solutions:**
1. **Sharding**: Shard the `notifications` collection using a hashed `userId` shard key to distribute load evenly.
2. **TTL Indexes**: Since older notifications lose relevance, use MongoDB's Time-To-Live (TTL) index to automatically delete notifications older than 30 days.
3. **Compound Indexes**: Create optimized compound indexes for the most frequent query patterns: `db.notifications.createIndex({ userId: 1, isRead: 1, createdAt: -1 })`.

### Queries Corresponding to Stage 1 APIs
**Fetch Notifications:**
```javascript
db.notifications.find({ userId: "1042" })
  .sort({ createdAt: -1 })
  .skip(0)
  .limit(20);
```
**Mark as Read:**
```javascript
db.notifications.updateOne(
  { _id: ObjectId("noti_id"), userId: "1042" },
  { $set: { isRead: true } }
);
```
**Mark All as Read:**
```javascript
db.notifications.updateMany(
  { userId: "1042", isRead: false },
  { $set: { isRead: true } }
);
```



---

## Stage 3: Query Analysis

**Analyzed Query:**
```sql
SELECT * FROM notifications
WHERE studentID = 1042 AND isRead = false
ORDER BY createdAt ASC;
```

1. **Accuracy**: The query is logically accurate for fetching unread notifications for a specific student, sorted by the oldest first. However, typically, user-facing systems order by `createdAt DESC` to show the newest notifications first.
2. **Why it is slow**: Without appropriate indexes, the database must perform a full table scan or a heavy index filter to find matching rows. If there are millions of notifications, scanning rows where `studentID = 1042` and then filtering `isRead = false`, followed by an `ORDER BY` sort operation in memory, takes significant time.
3. **Indexing Strategy**: We should create a **composite index** on `(studentID, isRead, createdAt)`. Even better, a **partial index**:
   ```sql
   CREATE INDEX idx_student_unread ON notifications (studentID, createdAt) WHERE isRead = false;
   ```
4. **Computational Complexity**: 
   - Without index: `O(N) + O(M log M)` where N is total rows and M is matching rows.
   - With B-Tree index: `O(log N + M)` to find and return the already-sorted rows.
5. **Why Indexing Every Column is Bad**: Indexes consume disk space and slow down `INSERT`, `UPDATE`, and `DELETE` operations because every index must be synchronously updated. Indexing every column leads to extreme write degradation.
6. **SQL Query for Placements in Last 7 Days**:
   ```sql
   SELECT DISTINCT studentID 
   FROM notifications 
   WHERE type = 'Placement' 
   AND createdAt >= CURRENT_DATE - INTERVAL '7 days';
   ```

---

## Stage 4: Architecture Analysis (Fetching on Every Page Load)

### Performance Problems
Fetching notifications on every page load causes **high server load**, **unnecessary database hits**, and **increased latency**. If a user refreshes the page 10 times, 10 redundant API calls are made, even if no new notifications exist.

### Better Architecture
Instead of pulling blindly on every page load, the frontend should keep a local state of notifications and only ask the server when absolutely necessary or when the server pushes an update.

### Caching Strategy
- **Redis Cache**: Store the Top N latest notifications for each active user in Redis (`List` or `Sorted Set`). When a user requests notifications, fetch from Redis (`O(1)` or `O(log N)`). Only fallback to the database on cache miss.
- **Cache Invalidation**: Whenever a new notification is generated or a user marks one as read, update the database and update/invalidate the Redis cache.

### Polling vs WebSocket vs SSE
- **Polling (Short/Long)**: Client continuously asks the server "Any new notifications?". Wasteful and causes HTTP overhead. Not recommended.
- **WebSockets**: Bi-directional, persistent connection. Excellent for low-latency, high-frequency interactive applications.
- **SSE (Server-Sent Events)**: Uni-directional (Server -> Client) persistent connection over standard HTTP. Perfect for notification systems since the client only needs to listen for incoming event payloads.

**Tradeoffs**: SSE is easier to set up, native to HTTP infrastructure (works well with proxies/load balancers), and automatically reconnects. WebSockets are more complex to load balance but allow pushing complex client events back to the server on the same socket.

### Scalability Improvements
Adopt **Server-Sent Events (SSE)** coupled with a Redis Pub/Sub mechanism. The database solely acts as the source of truth, Redis handles caching the current state, and the server pushes incremental updates to connected clients via SSE.

---

## Stage 5: Pseudocode Analysis

### Analyzed Naive Pseudocode:
```
function notify_all(message):
  users = db.get_all_users()
  for user in users:
    email_service.send(user.email, message)
    db.save_notification(user.id, message)
```

### Shortcomings & Reliability Issues
1. **Memory Exhaustion**: `db.get_all_users()` attempts to load potentially millions of users into RAM simultaneously.
2. **Synchronous Blocking**: Network requests (`email_service.send`) are performed sequentially. If sending an email takes 500ms, notifying 100,000 users will take 13.8 hours, blocking the thread entirely.
3. **Failure Recovery & No Idempotency**: If the script crashes at user 50,000, there is no way to resume. Restarting the script will re-send emails to the first 50,000 users.
4. **Partial Failures**: If the email sends successfully but the DB save fails, the system becomes inconsistent.

### Queue-Based Architecture Solution
We must decouple the process. The main process should merely schedule the notifications, and background workers should process them asynchronously.

### Improved Pseudocode
```python
function trigger_notify_all(message):
  # 1. Create a broad event ID for idempotency tracking
  event_id = generate_uuid()
  
  # 2. Paginate over users to avoid memory blowout
  batch_size = 1000
  offset = 0
  
  while True:
    users_batch = db.get_users(limit=batch_size, offset=offset)
    if not users_batch:
      break
      
    # 3. Push jobs to a message queue (e.g., RabbitMQ, SQS)
    for user in users_batch:
      message_queue.push({
        "event_id": event_id,
        "user_id": user.id,
        "email": user.email,
        "message": message
      })
      
    offset += batch_size

# --- Executed by parallel Background Workers ---
function process_notification_job(job_payload):
  # 1. Idempotency Check: Did we already process this exact notification?
  if db.has_notification(job_payload.user_id, job_payload.event_id):
    return # Already processed
    
  # 2. Separation of concerns: Write to DB first
  # Writing to DB is fast and controllable.
  db.save_notification(job_payload.user_id, job_payload.message, job_payload.event_id)
  
  # 3. Deliver email with built-in retry mechanisms
  try:
    email_service.send(job_payload.email, job_payload.message)
  except TransientError:
    # Queue handles exponential backoff and retries
    throw RetryJobException() 
```

---

## Stage 6: Implementation Explaination

The implementation in TypeScript uses a **Min Heap (Priority Queue)** to efficiently maintain the Top 10 unread notifications.

### Priority Calculation
According to the requirements, `Priority = notification weight + recency`.
- Weights: `Placement > Result > Event`. We map these to constants: Placement=3, Result=2, Event=1.
- Recency: To combine recency and weight intelligently, the Min Heap uses a custom comparator. It first compares the weight. If weights are equal, it compares the timestamp (`createdAt`). This ensures higher weighted notifications always surface above lower weighted ones, but among identical weights, the newer one takes precedence.

### Time Complexity
- **Inserting a notification**: `O(log K)` where `K` is the maximum size of the heap (K=10).
- **Processing N notifications**: `O(N log K)`. Since `K` is a constant (10), this reduces to `O(N)` time complexity and `O(K)` space complexity.
This is drastically faster and highly scalable compared to sorting the entire array `O(N log N)`.

### System Structure
- `index.ts`: The main application orchestrator.
- `priorityQueue.ts`: Contains the MinHeap logic optimized for notification objects.
- `api.ts`: Responsible for fetching notifications from the external endpoint.

*(See the `src/` directory for the actual implementation)*
