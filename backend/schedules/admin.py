from django.contrib import admin
from schedules.models import MemberSchedule, ShiftRecommendation


@admin.register(MemberSchedule)
class MemberScheduleAdmin(admin.ModelAdmin):
    list_display = ['member', 'day_of_week', 'start_time', 'end_time']
    list_filter = ['day_of_week']
    search_fields = ['member__user__email']


@admin.register(ShiftRecommendation)
class ShiftRecommendationAdmin(admin.ModelAdmin):
    list_display = ['day_of_week', 'start_time', 'end_time', 'member_count']
    list_filter = ['day_of_week']
