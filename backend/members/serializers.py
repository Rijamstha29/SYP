from rest_framework import serializers
from members.models import Member, MembershipPlan, Attendance, Payment

class MembershipPlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = MembershipPlan
        fields = ['id', 'name', 'description', 'price', 'duration_days', 'features', 'created_at']
        read_only_fields = ['id', 'created_at']

class MemberSerializer(serializers.ModelSerializer):
    user_email = serializers.CharField(source='user.email', read_only=True)
    plan_name = serializers.CharField(source='membership_plan.name', read_only=True)

    class Meta:
        model = Member
        fields = ['id', 'member_id', 'user', 'user_email', 'phone', 'dob', 'gender', 'address',
                  'membership_plan', 'plan_name', 'join_date', 'renewal_date', 'status',
                  'session_count', 'avatar', 'created_at']
        read_only_fields = ['id', 'member_id', 'join_date', 'created_at']

class AttendanceSerializer(serializers.ModelSerializer):
    member_name = serializers.CharField(source='member.user.email', read_only=True)
    shift_name = serializers.CharField(source='shift.name', read_only=True)

    class Meta:
        model = Attendance
        fields = ['id', 'member', 'member_name', 'check_in_time', 'check_out_time',
                  'shift', 'shift_name', 'notes']
        read_only_fields = ['id']

class PaymentSerializer(serializers.ModelSerializer):
    member_name = serializers.CharField(source='member.user.email', read_only=True)
    plan_name = serializers.CharField(source='membership_plan.name', read_only=True)

    class Meta:
        model = Payment
        fields = ['id', 'member', 'member_name', 'amount', 'payment_date', 'payment_method',
                  'membership_plan', 'plan_name', 'transaction_id', 'notes']
        read_only_fields = ['id', 'payment_date']
