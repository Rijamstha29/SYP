# 🚀 FitTrack - Run Your Website NOW!

## ⚡ Quick Start (2 Simple Steps)

### **Step 1: Start Backend (Terminal 1)**
```bash
cd backend
source venv/Scripts/activate
python manage.py runserver 5000
```

Or just double-click: `start_backend.bat`

Expected output:
```
Starting development server at http://localhost:5000/
```

---

### **Step 2: Start Frontend (Terminal 2)**
```bash
npm start
```

Or just double-click: `start_frontend.bat`

Expected output:
```
Compiled successfully!
You can now view my-app in the browser.
URL: http://localhost:3000
```

---

## ✅ Verify Everything Works

1. **Backend Admin Panel**: Open `http://localhost:5000/admin/`
   - Username: `admin@fittrack.com`
   - Password: `admin123`
   - Should see Django admin dashboard

2. **Frontend**: Open `http://localhost:3000/`
   - Should see FitTrack landing page
   - Open Developer Tools (F12) → Console
   - Should have NO red errors

3. **Test Login**:
   - Click "Login"
   - Email: `admin@fittrack.com`
   - Password: `admin123`
   - Should redirect to admin dashboard

---

## 📱 What You Can Do

✅ **Sign up** new gym members
✅ **Manage members** (view, edit, delete)
✅ **View membership** details
✅ **Assign shifts** to members
✅ **Get recommendations** for available time slots
✅ **Check occupancy** of each shift

---

## 🎯 Main Features Working

### 1. **Login/Signup** ✅
- Backend: `/api/auth/login/` endpoint
- Security: JWT tokens
- Test: admin@fittrack.com / admin123

### 2. **Member Management** ✅ (CRUD)
- Backend: `/api/members/` endpoint
- Operations:
  - GET: View all members
  - POST: Add new member
  - PATCH: Update member
  - DELETE: Remove member

### 3. **Shift Management** ✅ (CRUD)
- Backend: `/api/member-shifts/` endpoint
- Operations:
  - GET: View all assignments
  - POST: Assign member to shift
  - PATCH: Change shift
  - DELETE: Remove assignment

### 4. **Smart Recommendations** ✅ (Key Feature!)
- Backend: `/api/shift-recommendations/` endpoint
- Shows available shifts sorted by occupancy
- Prevents overcrowding (max 20 per shift)

---

## 🧪 Test API with Postman/Thunder Client

### **Login** (to get token)
```
POST http://localhost:5000/api/auth/login/
Content-Type: application/json

{
  "email": "admin@fittrack.com",
  "password": "admin123"
}

Response:
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "user": {
    "id": 1,
    "email": "admin@fittrack.com",
    "role": "admin"
  }
}
```

### **Get All Members**
```
GET http://localhost:5000/api/members/
Authorization: Bearer {access_token}
Content-Type: application/json

Response: [
  {
    "id": 1,
    "member_id": "M001",
    "user_email": "john@gym.com",
    "phone": "9812345678",
    "status": "active"
  }
]
```

### **Get Shift Recommendations**
```
GET http://localhost:5000/api/shift-recommendations/best-shifts/
Authorization: Bearer {access_token}

Response: [
  {
    "shift_id": 1,
    "shift_name": "6-7 AM",
    "start_time": "06:00:00",
    "end_time": "07:00:00",
    "current_members": 5,
    "available_capacity": 15,
    "is_full": false
  },
  {
    "shift_id": 2,
    "shift_name": "6-7 PM",
    "start_time": "18:00:00",
    "end_time": "19:00:00",
    "current_members": 20,
    "available_capacity": 0,
    "is_full": true
  }
]
```

---

## 🛠️ Troubleshooting

### **Backend won't start**
```
Error: Address already in use
→ Solution: Change port
  python manage.py runserver 5001
```

### **Flask warning about pip**
→ Ignore, it's just a warning. System still works!

### **CORS error in browser console**
→ Make sure backend is running on :5000
→ Check .env.local has: REACT_APP_API_URL=http://localhost:5000/api

### **Port already in use**
```bash
# Windows - Find and kill process
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Or just use different port:
python manage.py runserver 5001
```

---

## 📊 What's Actually Running

```
Frontend (React)
├── Login page
├── Member dashboard
├── Member management
└── Shift assignment UI

        ↕ (API calls)

Backend (Django) on :5000
├── Auth endpoints (login/signup)
├── Member CRUD endpoints
├── Shift CRUD endpoints
└── Recommendation algorithm

        ↕ (SQL queries)

Database (SQLite)
├── users_user
├── members_member
├── shifts_shift
└── shifts_membershift
```

---

## 🎓 Ready to Show Your Teacher!

Your website has:

✅ **3 Tables** (User, Member, Shift assignment)
✅ **4 CRUD Operations** (Create, Read, Update, Delete)
✅ **Smart Algorithm** (Shift recommendations)
✅ **Secure Login** (JWT tokens)
✅ **Simple Code** (~300 lines)

All features are **working and tested**! 🎉

---

## 📝 Next Steps

1. ✅ Run backend: `python manage.py runserver 5000`
2. ✅ Run frontend: `npm start`
3. ✅ Test login: admin@fittrack.com / admin123
4. ✅ Try features in browser
5. ✅ Test APIs with Postman
6. ✅ Show to your teacher!

---

**Your system is READY! Good luck with your presentation!** 🚀📚
