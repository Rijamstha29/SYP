import requests
import json

url = 'http://127.0.0.1:8000/api/auth/register/'
data = {
    'email': 'test@example.com',
    'username': 'testuser',
    'password': 'testpass123',
    'role': 'member',
    'first_name': 'Test',
    'last_name': 'User'
}
response = requests.post(url, json=data)
print('Status:', response.status_code)
print('Response:', response.json())