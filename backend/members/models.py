from django.db import models
from django.conf import settings

class MembershipPlan(models.Model):
    """Membership plan options"""
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    duration_days = models.IntegerField(help_text="Duration in days")
    features = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['price']

    def __str__(self):
        return f"{self.name} - ${self.price}"


class Member(models.Model):
    """Member profile extending from User"""
    STATUS_CHOICES = (
        ('active', 'Active'),
        ('expired', 'Expired'),
        ('suspended', 'Suspended'),
    )
    PAYMENT_STATUS_CHOICES = (
        ('paid', 'Paid'),
        ('pending', 'Pending'),
        ('overdue', 'Overdue'),
    )

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    member_id = models.CharField(max_length=50, unique=True)
    phone = models.CharField(max_length=20, blank=True)
    dob = models.DateField(null=True, blank=True)
    gender = models.CharField(max_length=20, choices=[('M', 'Male'), ('F', 'Female'), ('O', 'Other')], blank=True)
    address = models.TextField(blank=True)

    membership_plan = models.ForeignKey(MembershipPlan, on_delete=models.SET_NULL, null=True)
    join_date = models.DateField(auto_now_add=True)
    renewal_date = models.DateField(null=True)
    auto_renew = models.BooleanField(default=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    payment_status = models.CharField(max_length=20, choices=PAYMENT_STATUS_CHOICES, default='pending')

    session_count = models.IntegerField(default=0)
    avatar = models.URLField(blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-join_date']

    @property
    def full_name(self):
        if self.user.first_name or self.user.last_name:
            return f"{self.user.first_name} {self.user.last_name}".strip()
        return self.user.username

    @property
    def membership_display_status(self):
        """Display status based on payment and membership"""
        if not self.membership_plan:
            return "No Plan"
        if self.payment_status == 'paid':
            return "Active"
        elif self.payment_status == 'pending':
            return "Pending Activation"
        elif self.payment_status == 'overdue':
            return "Payment Overdue"
        return "Inactive"

    @property
    def days_remaining(self):
        """Calculate days remaining in membership"""
        if not self.renewal_date or self.payment_status != 'paid':
            return 0
        from datetime import date
        today = date.today()
        if self.renewal_date < today:
            return 0
        return (self.renewal_date - today).days

    def __str__(self):
        return f"{self.user.email} - {self.member_id}"


class Attendance(models.Model):
    """Track member attendance/check-ins"""
    member = models.ForeignKey(Member, on_delete=models.CASCADE, related_name='attendances')
    check_in_time = models.DateTimeField()
    check_out_time = models.DateTimeField(null=True, blank=True)
    shift = models.ForeignKey('shifts.Shift', on_delete=models.SET_NULL, null=True, related_name='attendances')
    notes = models.TextField(blank=True)

    class Meta:
        ordering = ['-check_in_time']

    def __str__(self):
        return f"{self.member.user.email} - {self.check_in_time.date()}"


class LoginActivity(models.Model):
    member = models.ForeignKey(Member, on_delete=models.CASCADE, related_name='login_activities')
    login_time = models.DateTimeField(auto_now_add=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(blank=True)
    counted_attendance = models.BooleanField(default=False)

    class Meta:
        ordering = ['-login_time']

    def __str__(self):
        return f"{self.member.user.email} - {self.login_time.isoformat()}"


class Trainer(models.Model):
    first_name = models.CharField(max_length=80)
    last_name = models.CharField(max_length=80, blank=True)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=30, blank=True)
    specialty = models.CharField(max_length=120, default='General')
    rate = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    experience_years = models.IntegerField(default=0)
    is_available = models.BooleanField(default=True)
    bio = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-experience_years', 'first_name']

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}".strip()

    def __str__(self):
        return f"{self.full_name} ({self.specialty})"


class TrainerSession(models.Model):
    STATUS_CHOICES = (
        ('scheduled', 'Scheduled'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    )

    member = models.ForeignKey(Member, on_delete=models.CASCADE, related_name='trainer_sessions')
    trainer = models.ForeignKey(Trainer, on_delete=models.SET_NULL, null=True, related_name='sessions')
    session_date = models.DateField()
    session_start_time = models.TimeField()
    session_end_time = models.TimeField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='scheduled')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['session_date', 'session_start_time']

    def __str__(self):
        tname = self.trainer.full_name if self.trainer else 'Unassigned'
        return f"{self.member.member_id} – {tname} on {self.session_date}"


class Payment(models.Model):
    """Track membership payments"""
    PAYMENT_METHOD_CHOICES = (
        ('cash', 'Cash'),
        ('card', 'Card'),
        ('online', 'Online'),
    )
    STATUS_CHOICES = (
        ('paid', 'Paid'),
        ('pending', 'Pending'),
        ('failed', 'Failed'),
        ('refunded', 'Refunded'),
    )

    member = models.ForeignKey(Member, on_delete=models.CASCADE, related_name='payments')
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    payment_date = models.DateTimeField(auto_now_add=True)
    payment_method = models.CharField(max_length=20, choices=PAYMENT_METHOD_CHOICES, default='cash')
    membership_plan = models.ForeignKey(MembershipPlan, on_delete=models.SET_NULL, null=True)
    transaction_id = models.CharField(max_length=100, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='paid')
    purpose = models.CharField(max_length=150, blank=True)
    notes = models.TextField(blank=True)

    class Meta:
        ordering = ['-payment_date']

    def __str__(self):
        return f"{self.member.user.email} - Rs. {self.amount} - {self.payment_date.date()}"


class Notification(models.Model):
    """Track member notifications"""
    NOTIFICATION_TYPE_CHOICES = (
        ('login', 'Successful Login'),
        ('extra_login', 'Same Day Extra Login'),
        ('membership_expiry', 'Membership Expiry Reminder'),
        ('payment_due', 'Payment Due Reminder'),
        ('payment_success', 'Payment Successful'),
        ('trainer_booking', 'Trainer Booking Confirmation'),
        ('trainer_update', 'Trainer Booking Update'),
        ('shift_recommendation', 'Shift Recommendation'),
        ('general', 'General Notification'),
    )

    member = models.ForeignKey(Member, on_delete=models.CASCADE, related_name='notifications')
    notification_type = models.CharField(max_length=50, choices=NOTIFICATION_TYPE_CHOICES)
    title = models.CharField(max_length=255)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    # Optional foreign keys for linking to related objects
    related_payment = models.ForeignKey(Payment, on_delete=models.SET_NULL, null=True, blank=True, related_name='notifications')
    related_trainer_session = models.ForeignKey(TrainerSession, on_delete=models.SET_NULL, null=True, blank=True, related_name='notifications')

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.member.user.email} - {self.notification_type} - {self.created_at.date()}"

