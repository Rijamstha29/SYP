from users.models import User

admin_exists = User.objects.filter(email='admin@fittrack.com').exists()

if admin_exists:
    admin = User.objects.get(email='admin@fittrack.com')
    print("Admin user already exists: " + admin.email)
else:
    admin = User.objects.create_user(
        email='admin@fittrack.com',
        username='admin',
        password='admin123',
        first_name='Admin',
        last_name='Staff',
        role='admin',
        is_staff=True,
        is_superuser=True,
        is_active=True,
        is_verified=True
    )
    print("Admin user created successfully!")
    print("Email: admin@fittrack.com")
    print("Password: admin123")
