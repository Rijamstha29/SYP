from rest_framework import serializers
from members.models import Member, MembershipPlan, Attendance, Payment, Trainer, TrainerSession, LoginActivity, Notification
from users.serializers import UserSerializer

class MembershipPlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = MembershipPlan
        fields = ['id', 'name', 'description', 'price', 'duration_days', 'features', 'created_at']
        read_only_fields = ['id', 'created_at']

class MemberSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    membership_plan = serializers.SerializerMethodField()
    membership_plan_id = serializers.PrimaryKeyRelatedField(source='membership_plan', queryset=MembershipPlan.objects.all(), write_only=True, required=False, allow_null=True)
    user_id = serializers.IntegerField(source='user.id', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    user_first_name = serializers.CharField(source='user.first_name', required=False, allow_blank=True)
    user_last_name = serializers.CharField(source='user.last_name', required=False, allow_blank=True)
    full_name = serializers.SerializerMethodField()
    plan_name = serializers.CharField(source='membership_plan.name', read_only=True)
    membership_display_status = serializers.SerializerMethodField()
    days_remaining = serializers.SerializerMethodField()

    class Meta:
        model = Member
        fields = ['id', 'member_id', 'user', 'user_id', 'user_email', 'user_first_name', 'user_last_name', 'full_name',
                  'phone', 'dob', 'gender', 'address', 'membership_plan', 'plan_name', 'join_date',
                  'renewal_date', 'auto_renew', 'status', 'payment_status', 'membership_display_status', 'days_remaining',
                  'session_count', 'avatar', 'created_at', 'membership_plan_id']
        read_only_fields = ['id', 'member_id', 'join_date', 'created_at']

    def get_full_name(self, obj):
        if obj.user.first_name or obj.user.last_name:
            return f"{obj.user.first_name} {obj.user.last_name}".strip()
        return obj.user.username

    def get_membership_plan(self, obj):
        if obj.membership_plan:
            return MembershipPlanSerializer(obj.membership_plan).data
        return None

    def get_membership_display_status(self, obj):
        return obj.membership_display_status

    def get_days_remaining(self, obj):
        return obj.days_remaining

    def update(self, instance, validated_data):
        user_data = validated_data.pop('user', {})
        if user_data:
            if 'first_name' in user_data:
                instance.user.first_name = user_data['first_name']
            if 'last_name' in user_data:
                instance.user.last_name = user_data['last_name']
            instance.user.save()
        return super().update(instance, validated_data)


class LoginActivitySerializer(serializers.ModelSerializer):
    member_id = serializers.CharField(source='member.member_id', read_only=True)

    class Meta:
        model = LoginActivity
        fields = ['id', 'member', 'member_id', 'login_time', 'ip_address', 'user_agent', 'counted_attendance']
        read_only_fields = ['id', 'login_time']


class TrainerSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = Trainer
        fields = ['id', 'first_name', 'last_name', 'full_name', 'email', 'phone', 'specialty',
                  'rate', 'experience_years', 'is_available', 'bio', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_full_name(self, obj):
        return obj.full_name


class TrainerSessionSerializer(serializers.ModelSerializer):
    member_id = serializers.CharField(source='member.member_id', read_only=True)
    trainer_name = serializers.CharField(source='trainer.full_name', read_only=True)

    class Meta:
        model = TrainerSession
        fields = ['id', 'member', 'member_id', 'trainer', 'trainer_name', 'session_date',
                  'session_start_time', 'session_end_time', 'status', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']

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
                  'membership_plan', 'plan_name', 'transaction_id', 'status', 'purpose', 'notes']
        read_only_fields = ['id', 'payment_date']


class NotificationSerializer(serializers.ModelSerializer):
    member_name = serializers.CharField(source='member.user.email', read_only=True)

    class Meta:
        model = Notification
        fields = ['id', 'member', 'member_name', 'notification_type', 'title', 'message', 
                  'is_read', 'related_payment', 'related_trainer_session', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']
