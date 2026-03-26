#!/usr/bin/env python
"""
Script to populate initial data for FitTrack gym automation system
Run with: python manage.py shell < populate_data.py
"""

from members.models import MembershipPlan
from shifts.models import Shift

def populate_membership_plans():
    """Create default membership plans"""
    plans = [
        {
            'name': 'Basic Monthly',
            'description': 'Access to gym facilities',
            'price': 29.99,
            'duration_days': 30,
            'features': ['Gym access', 'Locker room', 'Basic equipment']
        },
        {
            'name': 'Premium Monthly',
            'description': 'Full access with personal training',
            'price': 49.99,
            'duration_days': 30,
            'features': ['Gym access', 'Locker room', 'All equipment', '1 PT session/week']
        },
        {
            'name': '6-Month Plan',
            'description': '6 months membership',
            'price': 149.99,
            'duration_days': 180,
            'features': ['Gym access', 'Locker room', 'All equipment', '2 PT sessions/week']
        },
        {
            'name': 'Annual Plan',
            'description': '1 year membership',
            'price': 299.99,
            'duration_days': 365,
            'features': ['Gym access', 'Locker room', 'All equipment', '4 PT sessions/week', 'Nutrition consultation']
        }
    ]

    for plan_data in plans:
        plan, created = MembershipPlan.objects.get_or_create(
            name=plan_data['name'],
            defaults=plan_data
        )
        if created:
            print(f"Created membership plan: {plan.name}")

def populate_shifts():
    """Create default gym shifts"""
    shifts = [
        {'name': 'Early Morning', 'start_time': '05:00', 'end_time': '07:00', 'max_capacity': 15},
        {'name': 'Morning', 'start_time': '07:00', 'end_time': '09:00', 'max_capacity': 20},
        {'name': 'Late Morning', 'start_time': '09:00', 'end_time': '11:00', 'max_capacity': 25},
        {'name': 'Afternoon', 'start_time': '14:00', 'end_time': '16:00', 'max_capacity': 25},
        {'name': 'Evening', 'start_time': '16:00', 'end_time': '18:00', 'max_capacity': 20},
        {'name': 'Late Evening', 'start_time': '18:00', 'end_time': '20:00', 'max_capacity': 15},
        {'name': 'Night', 'start_time': '20:00', 'end_time': '22:00', 'max_capacity': 10},
    ]

    for shift_data in shifts:
        shift, created = Shift.objects.get_or_create(
            name=shift_data['name'],
            defaults=shift_data
        )
        if created:
            print(f"Created shift: {shift.name}")


def populate_trainers():
    """Create default trainers"""
    from members.models import Trainer

    trainers = [
        {
            'first_name': 'Steve',
            'last_name': 'Rogers',
            'email': 'steve.rogers@fittrack.local',
            'phone': '555-0101',
            'specialty': 'Mobility & Boxing',
            'rate': 55.00,
            'experience_years': 15,
            'is_available': True,
            'bio': 'Veteran program for disciplined strength, conditioning, and leadership.',
        },
        {
            'first_name': 'Thor',
            'last_name': 'Odinson',
            'email': 'thor.odinson@fittrack.local',
            'phone': '555-0102',
            'specialty': 'Bodybuilding',
            'rate': 58.00,
            'experience_years': 8,
            'is_available': True,
            'bio': 'Asgardian-level power training with hammer-strength mechanics.',
        },
        {
            'first_name': 'Natasha',
            'last_name': 'Romanoff',
            'email': 'natasha.romanoff@fittrack.local',
            'phone': '555-0103',
            'specialty': 'Yoga & Calisthenics',
            'rate': 62.00,
            'experience_years': 10,
            'is_available': True,
            'bio': 'Stealthy, precise body control training with flexibility and combat agility.',
        },
        {
            'first_name': 'Bruce',
            'last_name': 'Banner',
            'email': 'bruce.banner@fittrack.local',
            'phone': '555-0104',
            'specialty': 'Strength',
            'rate': 65.00,
            'experience_years': 14,
            'is_available': True,
            'bio': 'Scientifically driven mass-building for huge gains and controlled power.',
        },
    ]

    for trainer_data in trainers:
        trainer, created = Trainer.objects.get_or_create(
            email=trainer_data['email'],
            defaults=trainer_data
        )
        if created:
            print(f"Created trainer: {trainer.first_name} {trainer.last_name}")


def ensure_admin_user():
    from users.models import User
    admin_email = 'admin@fittrack.local'
    admin_username = 'admin'
    admin_password = 'Admin123!'

    if not User.objects.filter(email=admin_email).exists():
        User.objects.create_superuser(username=admin_username, email=admin_email, password=admin_password, role='admin')
        print(f"Created default admin user: {admin_email} / {admin_password}")
    else:
        print("Default admin user already exists")


if __name__ == '__main__':
    print("Populating initial data...")
    populate_membership_plans()
    populate_shifts()
    populate_trainers()
    ensure_admin_user()
    print("Done!")

# Also call functions when imported/executed
populate_membership_plans()
populate_shifts()
populate_trainers()