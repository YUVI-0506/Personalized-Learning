import json
import urllib.error
import urllib.request

BASE = "http://127.0.0.1:5000/api"

ACCOUNTS = [
    ("yuvraj@learnova.ai", "student123", "student"),
    ("nikita@learnova.ai", "faculty123", "faculty"),
    ("admin@learnova.ai", "admin123", "admin"),
]

ENDPOINTS = [
    ("student", "GET", "/students/me/dashboard", None),
    ("faculty", "GET", "/faculty/dashboard", None),
    ("admin", "GET", "/admin/dashboard", None),
    ("student", "POST", "/ai/tutor", {"message": "Explain DSA"}),
    ("student", "POST", "/ai/voice-tutor", {"message": "Explain OS scheduling", "voiceEnabled": True}),
    ("student", "POST", "/ai/progress-prediction", {"studentProfile": {"subjects": [{"name": "DBMS", "mastery": 62}]}}),
    ("student", "POST", "/ai/coding-assistant", {"code": "for i in range(3): print(i)", "language": "Python"}),
    ("faculty", "POST", "/ai/question-paper", {"topic": "DBMS", "totalMarks": 50}),
]


def request(method, path, token=None, csrf=None, body=None):
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    if csrf and method != "GET":
        headers["X-CSRF-Token"] = csrf
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(f"{BASE}{path}", data=data, headers=headers, method=method)
    with urllib.request.urlopen(req) as response:
        return json.loads(response.read().decode())


def login(email, password):
    return request("POST", "/auth/login", body={"email": email, "password": password})


def main():
    sessions = {}
    print("=== Login Verification ===")
    for email, password, expected_role in ACCOUNTS:
        try:
            payload = login(email, password)
            user = payload["user"]
            ok = user["role"] == expected_role
            sessions[expected_role] = payload
            print(f"{'PASS' if ok else 'FAIL'} {email} -> {user['role']} dept={user.get('department')}")
        except urllib.error.HTTPError as error:
            print(f"FAIL {email}: {error.code} {error.read().decode()}")

    print("\n=== API Verification ===")
    for role, method, path, body in ENDPOINTS:
        session = sessions.get(role)
        if not session:
            print(f"SKIP {path} ({role} session missing)")
            continue
        try:
            result = request(method, path, session["token"], session.get("csrfToken"), body)
            keys = list(result.keys())[:4]
            print(f"PASS {method} {path} -> keys={keys}")
        except urllib.error.HTTPError as error:
            print(f"FAIL {method} {path}: {error.code} {error.read().decode()[:180]}")

    print("\n=== Health ===")
    try:
        health = request("GET", "/health")
        print(f"PASS /health status={health.get('status')} db={health.get('database')}")
    except urllib.error.HTTPError as error:
        print(f"FAIL /health: {error.code}")


if __name__ == "__main__":
    main()
