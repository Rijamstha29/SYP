"""
URL configuration for fittrack project.
"""
from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from users.views import AuthViewSet, CustomTokenObtainPairView
from members.views import MemberViewSet, MembershipPlanViewSet, AttendanceViewSet, PaymentViewSet, TrainerViewSet, TrainerSessionViewSet, LoginActivityViewSet, NotificationViewSet
from schedules.views import MemberScheduleViewSet, ShiftRecommendationViewSet
from shifts.views import ShiftViewSet, MemberShiftViewSet

# Create a router and register viewsets
router = DefaultRouter()
router.register(r'auth', AuthViewSet, basename='auth')
router.register(r'members', MemberViewSet, basename='members')
router.register(r'membership-plans', MembershipPlanViewSet, basename='membership-plans')
router.register(r'schedules', MemberScheduleViewSet, basename='schedules')
router.register(r'shift-recommendations', ShiftRecommendationViewSet, basename='shift-recommendations')
router.register(r'shifts', ShiftViewSet, basename='shifts')
router.register(r'member-shifts', MemberShiftViewSet, basename='member-shifts')
router.register(r'attendance', AttendanceViewSet, basename='attendance')
router.register(r'payments', PaymentViewSet, basename='payments')
router.register(r'trainers', TrainerViewSet, basename='trainers')
router.register(r'trainer-sessions', TrainerSessionViewSet, basename='trainer-sessions')
router.register(r'login-activities', LoginActivityViewSet, basename='login-activities')
router.register(r'notifications', NotificationViewSet, basename='notifications')

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include(router.urls)),
    path('api/auth/login/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]


