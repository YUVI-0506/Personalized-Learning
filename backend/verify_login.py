import json
import urllib.error
import urllib.request

ACCOUNTS = [
    ("yuvraj@learnova.ai", "student123", "student"),
    ("nikita@learnova.ai", "faculty123", "faculty"),
    ("karan@learnova.ai", "faculty123", "faculty"),
    ("gayan@learnova.ai", "faculty123", "faculty"),
    ("admin@learnova.ai", "admin123", "admin"),
]


def login(email, password):
    request = urllib.request.Request(
        "http://127.0.0.1:5000/api/auth/login",
        data=json.dumps({"email": email, "password": password}).encode(),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(request) as response:
        return json.loads(response.read().decode())


def main():
    for email, password, expected_role in ACCOUNTS:
        try:
            payload = login(email, password)
            user = payload["user"]
            status = "PASS" if user["role"] == expected_role else "ROLE_MISMATCH"
            print(f"{status} {email} -> {user['name']} ({user['role']}) csrf={bool(payload.get('csrfToken'))}")
        except urllib.error.HTTPError as error:
            body = error.read().decode()
            print(f"FAIL {email}: {error.code} {body}")


if __name__ == "__main__":
    main()
