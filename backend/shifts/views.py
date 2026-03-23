from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from shifts.models import Shift, MemberShift
from shifts.serializers import ShiftSerializer, MemberShiftSerializer


class ShiftViewSet(viewsets.ModelViewSet):
    """
    CRUD Operations for gym shifts (time slots)
    - GET /shifts/ - List all available shifts
    - POST /shifts/ - Create new shift
    - GET /shifts/{id}/ - Get specific shift
    - PUT /shifts/{id}/ - Update shift
    - DELETE /shifts/{id}/ - Delete shift
    """
    queryset = Shift.objects.all()
    serializer_class = ShiftSerializer
    permission_classes = [permissions.IsAuthenticated]


class MemberShiftViewSet(viewsets.ModelViewSet):
    """
    CRUD Operations for member shift assignments
    - GET /shifts/ - List all shifts
    - POST /shifts/ - Create new member assignment
    - GET /shifts/{id}/ - Get specific shift assignment
    - PUT /shifts/{id}/ - Update shift assignment
    - DELETE /shifts/{id}/ - Delete shift assignment
    """
    queryset = MemberShift.objects.all()
    serializer_class = MemberShiftSerializer
    permission_classes = [permissions.IsAuthenticated]


class ShiftRecommendationViewSet(viewsets.ViewSet):
    """
    Endpoint to recommend best shifts based on current availability
    - GET /shift-recommendations/ - Get recommendations
    """
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=False, methods=['get'])
    def best_shifts(self, request):
        """
        Returns available shifts sorted by occupancy
        (Less busy shifts recommended first)
        """
        shifts = Shift.objects.all()
        recommendations = []

        for shift in shifts:
            occupancy = shift.get_current_members_count()
            availability = shift.max_capacity - occupancy

            recommendations.append({
                'shift_id': shift.id,
                'shift_name': shift.name,
                'start_time': shift.start_time,
                'end_time': shift.end_time,
                'current_members': occupancy,
                'available_capacity': availability,
                'is_full': occupancy >= shift.max_capacity
            })

        # Sort by availability (most available first)
        recommendations.sort(key=lambda x: x['available_capacity'], reverse=True)

        return Response(recommendations, status=status.HTTP_200_OK)

