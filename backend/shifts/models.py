from django.db import models
from members.models import Member

# Model 1: Available time slots at the gym
class Shift(models.Model):
    """Different time slots available for gym workouts"""
    name = models.CharField(max_length=50)  # Example: "6-7 AM", "6-7 PM"
    start_time = models.TimeField()  # Example: 06:00
    end_time = models.TimeField()    # Example: 07:00
    max_capacity = models.IntegerField(default=20)  # Max members per slot

    def __str__(self):
        return f"{self.name} ({self.start_time}-{self.end_time})"

    def get_current_members_count(self):
        """Returns how many members are currently in this shift"""
        return self.member_shifts.filter(is_active=True).count()


# Model 2: Member assigned to a shift
class MemberShift(models.Model):
    """Tracks which shift each member is assigned to"""
    member = models.OneToOneField(Member, on_delete=models.CASCADE, related_name='shift_assignment')
    shift = models.ForeignKey(Shift, on_delete=models.SET_NULL, null=True, related_name='member_shifts')
    is_active = models.BooleanField(default=True)  # Whether this assignment is active
    assigned_date = models.DateTimeField(auto_now_add=True)
    updated_date = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.member.user.email} - {self.shift.name}"

