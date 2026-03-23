from django.db import models
from members.models import Member

class MemberSchedule(models.Model):
    """Member's preferred workout times"""
    DAY_CHOICES = [
        ('Monday', 'Monday'),
        ('Tuesday', 'Tuesday'),
        ('Wednesday', 'Wednesday'),
        ('Thursday', 'Thursday'),
        ('Friday', 'Friday'),
        ('Saturday', 'Saturday'),
        ('Sunday', 'Sunday'),
    ]

    member = models.ForeignKey(Member, on_delete=models.CASCADE, related_name='schedules')
    day_of_week = models.CharField(max_length=10, choices=DAY_CHOICES)
    start_time = models.TimeField()
    end_time = models.TimeField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['day_of_week', 'start_time']

    def __str__(self):
        return f"{self.member.user.email} - {self.day_of_week} {self.start_time}-{self.end_time}"


class ShiftRecommendation(models.Model):
    """Peak hours - when most members are available"""
    day_of_week = models.CharField(max_length=10, unique=True)
    start_time = models.TimeField()
    end_time = models.TimeField()
    member_count = models.IntegerField(default=0)  # How many members want this slot
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['day_of_week']

    def __str__(self):
        return f"{self.day_of_week}: {self.start_time}-{self.end_time} ({self.member_count} members)"
