from rest_framework import viewsets, permissions, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from members.models import Member, MembershipPlan, Attendance, Payment, Trainer, TrainerSession, LoginActivity, Notification
from members.serializers import MemberSerializer, MembershipPlanSerializer, AttendanceSerializer, PaymentSerializer, TrainerSerializer, TrainerSessionSerializer, LoginActivitySerializer, NotificationSerializer

class MembershipPlanViewSet(viewsets.ModelViewSet):
    queryset = MembershipPlan.objects.all()
    serializer_class = MembershipPlanSerializer
    permission_classes = [permissions.IsAuthenticated]

class MemberViewSet(viewsets.ModelViewSet):
    queryset = Member.objects.all()
    serializer_class = MemberSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['user__email', 'member_id', 'user__first_name']
    ordering_fields = ['join_date']

    def get_queryset(self):
        queryset = super().get_queryset()
        status = self.request.query_params.get('status')
        if status:
            queryset = queryset.filter(status=status)
        return queryset

    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def me(self, request):
        try:
            member = Member.objects.get(user=request.user)
        except Member.DoesNotExist:
            return Response({'detail': 'Member profile not found.'}, status=404)

        serializer = self.get_serializer(member)
        return Response(serializer.data)

class AttendanceViewSet(viewsets.ModelViewSet):
    queryset = Attendance.objects.all()
    serializer_class = AttendanceSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ['member', 'shift']
    ordering_fields = ['check_in_time']

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.request.user.is_authenticated and self.request.user.role == 'member':
            member = Member.objects.filter(user=self.request.user).first()
            if member:
                queryset = queryset.filter(member=member)
        return queryset


class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.all()
    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ['member', 'payment_method']
    search_fields = ['transaction_id']
    ordering_fields = ['payment_date']

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.request.user.is_authenticated and self.request.user.role == 'member':
            member = Member.objects.filter(user=self.request.user).first()
            if member:
                queryset = queryset.filter(member=member)
        return queryset

    def perform_create(self, serializer):
        instance = serializer.save()
        # Create notification for payment
        if instance.status == 'paid':
            Notification.objects.create(
                member=instance.member,
                notification_type='payment_success',
                title='Payment Successful',
                message=f'Your payment of Rs. {instance.amount} for {instance.membership_plan.name if instance.membership_plan else "membership"} has been processed successfully.',
                related_payment=instance
            )
            # Update member payment status and renewal date
            instance.member.payment_status = 'paid'
            if instance.membership_plan:
                from datetime import date, timedelta
                instance.member.renewal_date = date.today() + timedelta(days=instance.membership_plan.duration_days)
            instance.member.save()


class TrainerViewSet(viewsets.ModelViewSet):
    queryset = Trainer.objects.all()
    serializer_class = TrainerSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['first_name', 'last_name', 'specialty', 'email']
    ordering_fields = ['experience_years', 'rate']

    def get_queryset(self):
        queryset = super().get_queryset()
        specialty = self.request.query_params.get('specialty')
        if specialty and specialty.lower() != 'all':
            queryset = queryset.filter(specialty__icontains=specialty)
        return queryset


class TrainerSessionViewSet(viewsets.ModelViewSet):
    queryset = TrainerSession.objects.all()
    serializer_class = TrainerSessionSerializer
    permission_classes = [permissions.IsAuthenticated]
    ordering_fields = ['session_date', 'session_start_time']

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.request.user.is_authenticated and self.request.user.role == 'member':
            member = Member.objects.filter(user=self.request.user).first()
            if member:
                queryset = queryset.filter(member=member)
        return queryset

    def perform_create(self, serializer):
        instance = serializer.save()
        # Create notification for trainer booking
        Notification.objects.create(
            member=instance.member,
            notification_type='trainer_booking',
            title='Trainer Session Booked',
            message=f'Your session with {instance.trainer.full_name if instance.trainer else "trainer"} on {instance.session_date} at {instance.session_start_time} has been booked.',
            related_trainer_session=instance
        )


class LoginActivityViewSet(viewsets.ModelViewSet):
    queryset = LoginActivity.objects.all()
    serializer_class = LoginActivitySerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ['member']
    ordering_fields = ['login_time']
    ordering = ['-login_time']

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.request.user.is_authenticated and self.request.user.role == 'member':
            member = Member.objects.filter(user=self.request.user).first()
            if member:
                queryset = queryset.filter(member=member)
        return queryset


class NotificationViewSet(viewsets.ModelViewSet):
    queryset = Notification.objects.all()
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ['member', 'notification_type', 'is_read']
    search_fields = ['title', 'message']
    ordering_fields = ['created_at']
    ordering = ['-created_at']

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.request.user.is_authenticated and self.request.user.role == 'member':
            member = Member.objects.filter(user=self.request.user).first()
            if member:
                queryset = queryset.filter(member=member)
        return queryset

    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def unread_count(self, request):
        """Get count of unread notifications for current member"""
        try:
            member = Member.objects.get(user=request.user)
            unread_count = Notification.objects.filter(member=member, is_read=False).count()
            return Response({'unread_count': unread_count})
        except Member.DoesNotExist:
            return Response({'detail': 'Member profile not found.'}, status=404)

    @action(detail=False, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def mark_all_read(self, request):
        """Mark all notifications as read for current member"""
        try:
            member = Member.objects.get(user=request.user)
            Notification.objects.filter(member=member, is_read=False).update(is_read=True)
            return Response({'status': 'All notifications marked as read'})
        except Member.DoesNotExist:
            return Response({'detail': 'Member profile not found.'}, status=404)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def mark_read(self, request, pk=None):
        """Mark a specific notification as read"""
        notification = self.get_object()
        notification.is_read = True
        notification.save()
        serializer = self.get_serializer(notification)
        return Response(serializer.data)
