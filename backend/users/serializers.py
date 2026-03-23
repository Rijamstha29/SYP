from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from users.models import User
from members.models import Member

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'email', 'username', 'role', 'is_verified', 'created_at']
        read_only_fields = ['id', 'created_at']

from members.models import Member

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    role = serializers.CharField(default='member')
    first_name = serializers.CharField(required=False, allow_blank=True)
    last_name = serializers.CharField(required=False, allow_blank=True)
    phone = serializers.CharField(required=False, allow_blank=True)
    dob = serializers.DateField(required=False, allow_null=True)
    gender = serializers.CharField(required=False, allow_blank=True)
    address = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ['email', 'username', 'password', 'role', 'first_name', 'last_name', 'phone', 'dob', 'gender', 'address']

    def create(self, validated_data):
        # Extract member fields
        member_fields = ['phone', 'dob', 'gender', 'address']
        member_data = {k: validated_data.pop(k) for k in member_fields if k in validated_data}
        
        user = User.objects.create_user(**validated_data)
        user.is_verified = True
        user.save()
        # Create Member profile for non-admin users
        if user.role == 'member':
            member_id = f"MEM-{user.id:04d}"
            Member.objects.create(
                user=user,
                member_id=member_id,
                join_date=user.created_at.date(),
                status='active',
                **member_data
            )
        return user

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        data['user'] = UserSerializer(self.user).data
        return data

class PasswordResetSerializer(serializers.Serializer):
    email = serializers.EmailField()

class PasswordResetConfirmSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.CharField(max_length=6)
    new_password = serializers.CharField(min_length=6)
