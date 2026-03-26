# Generated migration for Notification model

from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ('members', '0005_trainer_member_auto_renew_payment_purpose_and_more'),
    ]

    operations = [
        migrations.CreateModel(
            name='Notification',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('notification_type', models.CharField(choices=[('login', 'Successful Login'), ('extra_login', 'Same Day Extra Login'), ('membership_expiry', 'Membership Expiry Reminder'), ('payment_due', 'Payment Due Reminder'), ('payment_success', 'Payment Successful'), ('trainer_booking', 'Trainer Booking Confirmation'), ('trainer_update', 'Trainer Booking Update'), ('shift_recommendation', 'Shift Recommendation'), ('general', 'General Notification')], max_length=50)),
                ('title', models.CharField(max_length=255)),
                ('message', models.TextField()),
                ('is_read', models.BooleanField(default=False)),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('member', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='notifications', to='members.member')),
                ('related_payment', models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='notifications', to='members.payment')),
                ('related_trainer_session', models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='notifications', to='members.trainersession')),
            ],
            options={
                'ordering': ['-created_at'],
            },
        ),
    ]
