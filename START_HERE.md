# 🎯 EXACTLY WHAT TO DO TO RUN YOUR WEBSITE

## Copy-Paste Commands (Just Follow Step by Step!)

---

## **STEP 1: Open First Terminal**

### Copy this entire command and paste it:

```bash
cd "c:/Users/Rijam Shrestha/FitTrack/backend" && source venv/Scripts/activate && python manage.py runserver 5000
```

**Expected Output:**
```
Starting development server at http://127.0.0.1:5000/
Quit the server with CTRL-BREAK.
```

**✅ Leave this terminal running!**

---

## **STEP 2: Open NEW Terminal (Don't close first one!)**

### Copy this command:

```bash
cd "c:/Users/Rijam Shrestha/FitTrack" && npm start
```

**Expected Output:**
```
Compiled successfully!

You can now view my-app in the browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.x.x:3000
```

**✅ Leave this terminal running too!**

---

## **STEP 3: Open Browser**

Navigate to: **http://localhost:3000**

You should see your FitTrack website! 🎉

---

## **STEP 4: Test Login**

1. Click **"Login"** button
2. Enter:
   - Email: `admin@fittrack.com`
   - Password: `admin123`
3. Click **"Login"**
4. You should see **Admin Dashboard**! ✅

---

## **That's It!**

Your website is now **FULLY RUNNING** with:

✅ Working backend (Django on port 5000)
✅ Working frontend (React on port 3000)
✅ Database with all data
✅ Login/Signup system
✅ Member management
✅ Shift assignment
✅ Smart recommendations

---

## **What You Can Try**

1. **View Admin Dashboard**: See member stats
2. **Manage Members**: Add/Edit/Delete members
3. **View Shifts**: See available time slots
4. **Assign Shifts**: Assign members to shifts
5. **Get Recommendations**: See best available times

---

## **If Something Doesn't Work**

### Error: `Address already in use`
Use different port:
```bash
python manage.py runserver 5001
```

### Error: `npm: not found`
Install Node.js from: https://nodejs.org/

### Error: `CORS error in browser console`
- Make sure backend is running (Terminal 1)
- Make sure port is 5000
- Check .env.local file exists

### Error: `Cannot find module...`
Run in second terminal:
```bash
npm install
```

---

## **Browser URLs**

| URL | Purpose |
|-----|---------|
| http://localhost:3000 | Your website |
| http://localhost:5000/admin/ | Admin panel (Django) |
| http://localhost:5000/api/ | API docs |

---

## **Quick Ref: Test Credentials**

| Field | Value |
|-------|-------|
| Email | admin@fittrack.com |
| Password | admin123 |
| Role | Admin |

---

## **To Stop the Website**

1. **In Terminal 1**: Press `Ctrl + C` (stops backend)
2. **In Terminal 2**: Press `Ctrl + C` (stops frontend)

---

## **Summary**

✅ Run terminal 1: Backend (Django)
✅ Run terminal 2: Frontend (React)
✅ Open: http://localhost:3000
✅ Login with admin@fittrack.com / admin123
✅ Enjoy your working website! 🚀

**Total time to setup and run: ~2 minutes**
