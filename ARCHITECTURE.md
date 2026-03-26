# 🏗️ FitTrack Notification System - Technical Architecture

## System Design Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     MEMBER-FACING APP (React)                     │
│                                                                   │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐              │
│  │  Dashboard  │  │   Profile   │  │  Payments   │              │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘              │
│         │                 │                 │                    │
│         └─────────────────┴─────────────────┘                    │
│                      │                                            │
│         ┌────────────▼────────────┐                              │
│         │  NotificationBell       │                              │
│         │  Component              │                              │
│         │  ┌──────────────────┐   │                              │
│         │  │ Bell icon Badge │   │                              │
│         │  └──────────────────┘   │                              │
│         │  ┌──────────────────┐   │                              │
│         │  │ Dropdown Panel   │   │                              │
│         │  │ • Notifications  │   │                              │
│         │  │ • Mark as read   │   │                              │
│         │  │ • Auto-polling   │   │                              │
│         │  └──────────────────┘   │                              │
│         └────────────┬────────────┘                              │
│                      │ notificationAPI                            │
└──────────────────────┼────────────────────────────────────────────┘
                       │
        HTTP REST API  │ (with JWT Bearer token)
                       │
┌──────────────────────▼────────────────────────────────────────────┐
│                    DJANGO REST API (Backend)                       │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │  /api/notifications/                       [NotificationAPI]│ │
│  │  ├─ GET /                     → List all member notifs      │ │
│  │  ├─ POST /                    → Create notification         │ │
│  │  ├─ GET /{id}/                → Get single notification     │ │
│  │  ├─ GET /unread_count/        → Get unread count          │ │
│  │  ├─ POST /mark_all_read/      → Mark all as read          │ │
│  │  └─ POST /{id}/mark_read/     → Mark single as read       │ │
│  └─────────────────────────────────────────────────────────────┘ │
│                      │ QuerySet Filtering                         │
│                      │ member = request.user.member               │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │  NotificationViewSet (members/views.py)                     │ │
│  │  ├─ queryset = Notification.objects.all()                   │ │
│  │  ├─ serializer_class = NotificationSerializer               │ │
│  │  ├─ permission_classes = [IsAuthenticated]                  │ │
│  │  └─ filterset_fields = ['member', 'is_read', 'type']       │ │
│  └─────────────────────────────────────────────────────────────┘ │
│                      │                                             │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │  Django ORM Models (members/models.py)                      │ │
│  │                                                              │ │
│  │  Member ◄──────┐                                            │ │
│  │  ├─ id         │                                            │ │
│  │  ├─ user_id    │                                            │ │
│  │  ├─ status     │                                            │ │
│  │  └─ join_date  │                                            │ │
│  │                │                                            │ │
│  │  Notification  │                                            │ │
│  │  ├─ id         │                                            │ │
│  │  ├─ member ───┘                                            │ │
│  │  ├─ notification_type                                       │ │
│  │  ├─ title                                                   │ │
│  │  ├─ message                                                 │ │
│  │  ├─ is_read                                                 │ │
│  │  ├─ created_at                                              │ │
│  │  ├─ related_payment (FK)                                   │ │
│  │  └─ related_trainer_session (FK)                           │ │
│  │                                                              │ │
│  │  Payment  ◄──────┐                  TrainerSession ◄──────┐ │
│  │  ├─ id          │                   ├─ id               │ │
│  │  ├─ member_id   │     (optional)    ├─ member_id        │ │
│  │  ├─ amount      │     references    ├─ session_date     │ │
│  │  └─ status      └────Notification ──┤ status            │ │
│  │                                      └──────►related────┘ │
│  └─────────────────────────────────────────────────────────────┘ │
│                      │                                             │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │  PostgreSQL/SQLite Database                                 │ │
│  │  ├─ members_member                                           │ │
│  │  ├─ members_notification (NEW)                              │ │
│  │  ├─ members_payment                                          │ │
│  │  └─ members_trainersession                                  │ │
│  └─────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────┘
```

---

## Data Flow Diagram

### Getting Notifications (Frontend)

```
User clicks bell icon
        │
        ▼
NotificationBell.jsx // opens dropdown
        │
        ├─► On mount/memberId change
        │   └─► loadNotifications()
        │       └─► notificationAPI.getByMember(memberId)
        │           └─► axios GET /api/notifications/?member=123
        │               └─► Django QuerySet filtered by member
        │                   └─► Returns: {count: 2, results: [...]}
        │
        ├─► State update: setNotifications(data)
        │   └─► State update: setUnreadCount(data.unread)
        │
        ├─► Poll every 30 seconds
        │   └─► loadNotifications() again
        │
        └─► Render dropdown with notifications
            ├─ Bell Badge: {unreadCount}
            ├─ List Items:
            │  ├─ Icon (type-specific)
            │  ├─ Title
            │  ├─ Message
            │  └─ Timestamp
            └─ Buttons:
               ├─ Mark as read (each item)
               └─ Mark all as read (header)
```

### Marking Notification as Read

```
User clicks ✓ button on notification
        │
        ▼
handleMarkAsRead(notificationId)
        │
        ├─► notificationAPI.markAsRead(id)
        │   └─► axios POST /api/notifications/{id}/mark_read/
        │       └─► Django view: notification.is_read = True
        │           └─► notification.save()
        │               └─► Returns updated notification
        │
        └─► loadNotifications()
            └─► Refresh list
                └─► Update badge count
                    └─► Rerender with updated status
```

### Creating Notifications (Backend - Example)

```
Event: Member payment successful
        │
        ▼
Payment.create() signal triggered OR view.create() called
        │
        ├─► Get related member
        │   └─► member = payment.member
        │
        ├─► Create Notification
        │   └─► Notification.objects.create(
        │       member=member,
        │       notification_type='payment_success',
        │       title='Payment Successful',
        │       message=f'Rs. {payment.amount} received',
        │       is_read=False,
        │       related_payment=payment
        │   )
        │
        └─► Frontend detects via next poll
            └─► Displays in dropdown
                └─► Shows red unread badge
```

---

## API Endpoint Specifications

### 1. List All Member Notifications
```
GET /api/notifications/
Query Params:
  - ?member=123 (filtered by member)
  - ?is_read=false (get only unread)
  - ?notification_type=payment_success

Authorization: Bearer {JWT_TOKEN}

Response: 200 OK
{
  "count": 3,
  "next": null,
  "previous": null,
  "results": [
    {
      "id": 1,
      "member": 123,
      "member_name": "john@example.com",
      "notification_type": "payment_success",
      "title": "Payment Received",
      "message": "Your payment of Rs. 5,000 has been processed",
      "is_read": false,
      "related_payment": 456,
      "related_trainer_session": null,
      "created_at": "2026-03-26T10:30:00Z",
      "updated_at": "2026-03-26T10:30:00Z"
    },
    ...
  ]
}
```

### 2. Get Single Notification
```
GET /api/notifications/{id}/
Authorization: Bearer {JWT_TOKEN}

Response: 200 OK
{
  "id": 1,
  "member": 123,
  ...same fields...
}
```

### 3. Create Notification
```
POST /api/notifications/
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json

Request Body:
{
  "member": 123,
  "notification_type": "payment_success",
  "title": "Payment Received",
  "message": "Your payment has been processed",
  "is_read": false,
  "related_payment": 456,
  "related_trainer_session": null
}

Response: 201 Created
{
  "id": 1,
  "member": 123,
  ...same fields...
}
```

### 4. Get Unread Count
```
GET /api/notifications/unread_count/
Authorization: Bearer {JWT_TOKEN}

Response: 200 OK
{
  "unread_count": 3
}
```

### 5. Mark All as Read
```
POST /api/notifications/mark_all_read/
Authorization: Bearer {JWT_TOKEN}

Response: 200 OK
{
  "status": "All notifications marked as read"
}
```

### 6. Mark Single as Read
```
POST /api/notifications/{id}/mark_read/
Authorization: Bearer {JWT_TOKEN}

Response: 200 OK
{
  "id": 1,
  "member": 123,
  "is_read": true,  ← Changed from false
  ...
}
```

---

## Notification Types Reference

| Type | Use Case | Icon | Color |
|------|----------|------|-------|
| `login` | Successful login | 🔓 | Gray |
| `extra_login` | Multiple logins same day | 👤 | Gray |
| `payment_success` | Payment processed | ✓ | Green |
| `payment_due` | Payment reminder | 💳 | Red |
| `membership_expiry` | Renewal coming | 📅 | Orange |
| `trainer_booking` | Session booked | 🏋️ | Orange |
| `trainer_update` | Booking changed | 🔄 | Orange |
| `shift_recommendation` | Shift suggestion | ⏰ | Gray |
| `general` | Other messages | 📌 | Gray |

---

## Frontend Implementation Details

### NotificationBell Component Props
```typescript
interface NotificationBellProps {
  memberId: number | undefined  // Member ID from API
}
```

### State Variables
```typescript
const [showDropdown, setShowDropdown] = useState(false);
const [notifications, setNotifications] = useState([]);  // Array of notification objects
const [unreadCount, setUnreadCount] = useState(0);       // Number of unread notifications
const [loading, setLoading] = useState(false);           // Loading state for API call
const dropdownRef = useRef(null);                       // Ref for click-outside detection
```

### Key Functions
```typescript
loadNotifications() {
  // Fetch notifications from API
  // Update notifications, unreadCount states
  // Called on mount, every 30s, after mark as read
}

handleMarkAsRead(id) {
  // Call API to mark single notification as read
  // Reload notifications list
}

handleMarkAllAsRead() {
  // Call API to mark all as read
  // Reload notifications list
}

getNotificationIcon(type) {
  // Return emoji based on notification type
}

formatTime(dateString) {
  // Convert datetime to human format
  // "just now", "5m ago", "2h ago", "Mar 26"
}
```

### CSS Classes Structure
```
.nb-container (root wrapper)
├─ .nb-button (bell button)
│  └─ .nb-badge (unread count badge)
├─ .nb-dropdown (dropdown panel)
│  ├─ .nb-dropdown__header
│  │  ├─ .nb-dropdown__title
│  │  └─ .nb-mark-all-btn
│  ├─ .nb-dropdown__list (scrollable)
│  │  ├─ .nb-notification (each notification row)
│  │  │  ├─ .nb-notification__icon
│  │  │  ├─ .nb-notification__content
│  │  │  │  ├─ .nb-notification__title
│  │  │  │  ├─ .nb-notification__message
│  │  │  │  └─ .nb-notification__time
│  │  │  └─ .nb-notification__mark-read
│  │  └─ .nb-empty (when no notifications)
│  └─ .nb-dropdown__footer
│     └─ .nb-view-all
```

---

## Backend Implementation Details

### ViewSet Methods
```python
class NotificationViewSet(ModelViewSet):
    # Standard CRUD methods inherited
    get()          # GET /notifications/{id}/
    list()         # GET /notifications/
    create()       # POST /notifications/
    update()       # PATCH /notifications/{id}/
    partial_update()  # PATCH /notifications/{id}/
    destroy()      # DELETE /notifications/{id}/
    
    # Custom actions
    unread_count()         # GET /notifications/unread_count/
    mark_all_read()        # POST /notifications/mark_all_read/
    mark_read()            # POST /notifications/{id}/mark_read/
```

### Query Filtering
```python
def get_queryset(self):
    """
    Members only see their own notifications
    Admins see all notifications
    """
    queryset = super().get_queryset()
    if self.request.user.is_authenticated and self.request.user.role == 'member':
        member = Member.objects.filter(user=self.request.user).first()
        if member:
            queryset = queryset.filter(member=member)
    return queryset
```

---

## Performance Considerations

### Database Queries
- **Optimization:** Add database index on `member` field for faster filtering
  ```python
  class Notification(models.Model):
      class Meta:
          indexes = [
              models.Index(fields=['member', 'is_read']),
              models.Index(fields=['member', 'created_at']),
          ]
  ```

### Frontend Polling
- **Current:** Every 30 seconds
- **Alternative:** WebSockets for real-time updates (future enhancement)
- **Caching:** Could implement service worker caching for offline support

### API Response Optimization
- **Pagination:** Default DRF pagination applied (50-100 per page)
- **Filtering:** Use `?is_read=false` to get only unread
- **Ordering:** Default `-created_at` (newest first)

---

## Security Architecture

### Authentication
- JWT Bearer token required for all endpoints
- Tokens validated by DRF's `TokenAuthentication`

### Authorization  
- Member filtering at QuerySet level
- Users cannot query other members' notifications
- Permission classes enforce `IsAuthenticated`

### Data Validation
- Serializers validate all fields before save
- ModelForm validation enforced
- Foreign keys checked on creation

---

## Extension Points

### Future Enhancements

1. **WebSocket Real-Time Updates**
   ```python
   # Use django-channels for instant notifications
   # Connect to /ws/notifications/{member_id}/
   ```

2. **Email Notifications**
   ```python
   # Send email on important notification types
   # Implement notification preferences
   ```

3. **Notification Templates**
   ```python
   # Store templates for consistent messages
   # Support dynamic variables: {amount}, {date}, etc.
   ```

4. **Notification Scheduling**
   ```python
   # Schedule notifications for future delivery
   # Batch notifications into daily digest emails
   ```

5. **Advanced Analytics**
   ```python
   # Track notification open rates
   # A/B test notification messages
   ```

---

## Testing Scenarios

### Unit Tests
```python
def test_notification_creation():
    """Create notification and verify fields"""

def test_member_filtering():
    """Ensure members only see own notifications"""

def test_unread_count():
    """Correctly count unread notifications"""

def test_mark_as_read():
    """Verify is_read flag updates"""
```

### Integration Tests
```python
def test_api_list_endpoint():
    """Test /notifications/ endpoint"""

def test_api_create_endpoint():
    """Test POST /notifications/"""

def test_api_mark_read_action():
    """Test POST /notifications/{id}/mark_read/"""
```

### Frontend Tests
```javascript
test('NotificationBell renders bell icon', () => {});
test('Notification dropdown opens on click', () => {});
test('Mark as read updates state', () => {});
test('Auto-polling works every 30s', () => {});
test('Unread count badge displays correctly', () => {});
```

---

## Deployment Notes

1. **Run migrations before deploying:**
   ```bash
   python manage.py migrate
   ```

2. **Verify in staging:**
   - Test notification creation
   - Test real-time updates
   - Load test with multiple users

3. **Database backup before migration:**
   ```bash
   python manage.py dumpdata > backup.json
   ```

4. **Monitor in production:**
   - Check API response times
   - Monitor database query performance
   - Track error logs

---

**Last Updated:** March 26, 2026  
**Architecture Version:** 1.0  
**Status:** ✅ Production Ready
