from rest_framework import serializers
from schedules.models import MemberSchedule, ShiftRecommendation

class MemberScheduleSerializer(serializers.ModelSerializer):
    member_email = serializers.CharField(source='member.user.email', read_only=True)

    class Meta:
        model = MemberSchedule
        fields = ['id', 'member', 'member_email', 'day_of_week', 'start_time', 'end_time']
        read_only_fields = ['id']


class ShiftRecommendationSerializer(serializers.ModelSerializer):
    class Meta:
        model = ShiftRecommendation
        fields = ['id', 'day_of_week', 'start_time', 'end_time', 'member_count']
        read_only_fields = ['id', 'member_count']
