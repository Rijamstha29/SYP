from django.utils import timezone
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from users.models import User
from members.models import Member


class UserSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "username",
            "first_name",
            "last_name",
            "full_name",
            "role",
            "is_verified",
            "created_at",
        ]
        read_only_fields = ["id", "created_at", "role", "is_verified"]

    def get_full_name(self, obj):
        if obj.first_name or obj.last_name:
            return f"{obj.first_name} {obj.last_name}".strip()
        return obj.username


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    role = serializers.CharField(default="member")
    first_name = serializers.CharField(required=False, allow_blank=True)
    last_name = serializers.CharField(required=False, allow_blank=True)
    phone = serializers.CharField(required=False, allow_blank=True)
    dob = serializers.DateField(required=False, allow_null=True)
    gender = serializers.CharField(required=False, allow_blank=True)
    address = serializers.CharField(required=False, allow_blank=True)
    membership_plan = serializers.IntegerField(required=False, allow_null=True)

    class Meta:
        model = User
        fields = [
            "email",
            "username",
            "password",
            "role",
            "first_name",
            "last_name",
            "phone",
            "dob",
            "gender",
            "address",
            "membership_plan",
        ]

    def create(self, validated_data):
        from members.models import MembershipPlan
        member_fields = ["phone", "dob", "gender", "address", "membership_plan"]
        member_data = {k: validated_data.pop(k) for k in member_fields if k in validated_data}

        first_name = validated_data.pop("first_name", "").strip()
        last_name = validated_data.pop("last_name", "").strip()

        user = User.objects.create_user(**validated_data)
        user.first_name = first_name
        user.last_name = last_name
        user.is_verified = True
        user.save()

        if user.role == "member":
            last_member = Member.objects.order_by("-id").first()
            next_no = (last_member.id + 1) if last_member else 1
            member_id = f"{next_no:02d}"

            membership_plan = None
            payment_status = 'pending'
            if member_data.get("membership_plan"):
                try:
                    membership_plan = MembershipPlan.objects.get(id=member_data["membership_plan"])
                except MembershipPlan.DoesNotExist:
                    membership_plan = None

            Member.objects.create(
                user=user,
                member_id=member_id,
                phone=member_data.get("phone", ""),
                dob=member_data.get("dob"),
                gender=member_data.get("gender", ""),
                address=member_data.get("address", ""),
                membership_plan=membership_plan,
                join_date=user.created_at.date(),
                status="active",
                payment_status=payment_status,
            )

        return user


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)

        request = self.context.get("request")
        selected_role = None

        if request:
            selected_role = request.data.get("role")

        if selected_role:
            if selected_role.strip().lower() != self.user.role.strip().lower():
                raise serializers.ValidationError({
                    "role": "Role mismatch: this account does not match the selected role."
                })

        data["user"] = UserSerializer(self.user).data
        return data


class PasswordResetSerializer(serializers.Serializer):
    email = serializers.EmailField()


class PasswordResetConfirmSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.CharField(max_length=6)
    new_password = serializers.CharField(min_length=6)