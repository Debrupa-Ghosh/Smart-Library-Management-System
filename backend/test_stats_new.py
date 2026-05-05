import requests
from flask import Flask
from flask_jwt_extended import JWTManager, create_access_token

app = Flask(__name__)
app.config['JWT_SECRET_KEY'] = 'super-secret-key'
jwt = JWTManager(app)

def test_stats():
    with app.app_context():
        # Using the new format "id:role"
        token = create_access_token(identity="1:admin")
        print(f"Generated Token: {token}")
        
        headers = {'Authorization': f'Bearer {token}'}
        res = requests.get('http://127.0.0.1:5000/api/admin/stats', headers=headers)
        print(f"Status Code: {res.status_code}")
        print(f"Response: {res.text}")

if __name__ == "__main__":
    test_stats()
