import requests
import json
import sys
import time

# Test 1: Register a new user
print("=== Testing Registration ===")
email = f'testuser{int(time.time())}@example.com'
username = f'testuser{int(time.time())}'

data = {
    'email': email,
    'username': username,
    'password': 'password123',
    'first_name': 'Test',
    'last_name': 'User',
    'role': 'member'
}

try:
    response = requests.post('http://127.0.0.1:8000/api/auth/register/', json=data)
    print(f'Status: {response.status_code}')
    try:
        result = response.json()
        print(f'Response: {json.dumps(result, indent=2)}')
    except:
        print(f'Response Text: {response.text}')
except Exception as e:
    print(f'Error: {e}')
    import traceback
    traceback.print_exc()

# Test 2: Try login with just registered user
print("\n=== Testing Login ===")
login_data = {
    'email': email,
    'password': 'password123',
    'role': 'member'
}

try:
    response = requests.post('http://127.0.0.1:8000/api/auth/login/', json=login_data)
    print(f'Status: {response.status_code}')
    try:
        result = response.json()
        print(f'Response: {json.dumps(result, indent=2)}')
    except:
        print(f'Response Text: {response.text}')
except Exception as e:
    print(f'Error: {e}')
    import traceback
    traceback.print_exc()
