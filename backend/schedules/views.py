from rest_framework import viewsets, permissions
from schedules.models import MemberSchedule, ShiftRecommendation
from schedules.serializers import MemberScheduleSerializer, ShiftRecommendationSerializer

class MemberScheduleViewSet(viewsets.ModelViewSet):
    """
    API for member schedules - what time each member wants to work out

    - GET /api/schedules/ - Get all schedules
    - POST /api/schedules/ - Create new schedule
    - PATCH /api/schedules/{id}/ - Update schedule
    - DELETE /api/schedules/{id}/ - Delete schedule
    """
    queryset = MemberSchedule.objects.all()
    serializer_class = MemberScheduleSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ['member', 'day_of_week']


class ShiftRecommendationViewSet(viewsets.ReadOnlyModelViewSet):
    """
    API for shift recommendations - peak hours when most members available

    - GET /api/shift-recommendations/ - Get all peak shift times

    Shows when most members prefer to work out (e.g., Monday 6-7 PM has 15 members)
    """
    queryset = ShiftRecommendation.objects.all()
    serializer_class = ShiftRecommendationSerializer
    permission_classes = [permissions.IsAuthenticated]
    ordering_fields = ['member_count']  # Can sort by how busy each shift is
