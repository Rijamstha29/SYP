from rest_framework import serializers
from shifts.models import Shift, MemberShift

# Serializer for Shift model
class ShiftSerializer(serializers.ModelSerializer):
    """Serializer to convert Shift model to JSON"""
    current_members_count = serializers.SerializerMethodField()

    class Meta:
        model = Shift
        fields = ['id', 'name', 'start_time', 'end_time', 'max_capacity', 'current_members_count']

    def get_current_members_count(self, obj):
        """Get how many members are in this shift"""
        return obj.get_current_members_count()


# Serializer for MemberShift model
class MemberShiftSerializer(serializers.ModelSerializer):
    """Serializer to convert MemberShift model to JSON"""
    member_email = serializers.CharField(source='member.user.email', read_only=True)
    shift_name = serializers.CharField(source='shift.name', read_only=True)

    class Meta:
        model = MemberShift
        fields = ['id', 'member', 'member_email', 'shift', 'shift_name', 'is_active', 'assigned_date', 'updated_date']
        read_only_fields = ['id', 'assigned_date', 'updated_date']
