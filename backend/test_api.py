import requests
import json
import sys
import time

# Test 1: Try registration with a new unique email
data = {
    'email': f'testuser{int(time.time())}@example.com',
    'username': f'testuser{int(time.time())}',
    'password': 'password123',
    'first_name': 'Test',
    'last_name': 'User',
    'role': 'member'
}

print("=== Testing Registration ===")
try:
    response = requests.post('http://127.0.0.1:8000/api/auth/register/', json=data)
    print(f'Status: {response.status_code}')
    try:
        print(f'Response: {json.dumps(response.json(), indent=2)}')
    except:
        print(f'Response Text: {response.text}')
except Exception as e:
    print(f'Error: {e}')
    import traceback
    traceback.print_exc()

# Test 2: Try login
print("\n=== Testing Login ===")
login_data = {
    'email': 'admin@example.com',
    'password': 'admin123',
    'role': 'admin'
}

try:
    response = requests.post('http://127.0.0.1:8000/api/auth/login/', json=login_data)
    print(f'Status: {response.status_code}')
    try:
        print(f'Response: {json.dumps(response.json(), indent=2)}')
    except:
        print(f'Response Text: {response.text}')
except Exception as e:
    print(f'Error: {e}')
    import traceback
    traceback.print_exc()
