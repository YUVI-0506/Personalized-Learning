import io
import json
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__)))

from app import create_app


def login(client, email, password):
    response = client.post("/api/auth/login", json={"email": email, "password": password})
    assert response.status_code == 200, response.get_json()
    payload = response.get_json()
    token = payload["token"]
    csrf = payload.get("csrfToken", "")
    return token, csrf, payload["user"]


def auth_headers(token, csrf=""):
    headers = {"Authorization": f"Bearer {token}"}
    if csrf:
        headers["X-CSRF-Token"] = csrf
    return headers


def main():
    app = create_app()
    client = app.test_client()

    faculty_token, faculty_csrf, _faculty = login(client, "nikita@learnova.ai", "faculty123")
    student_token, _student_csrf, _student = login(client, "yuvraj@learnova.ai", "student123")

    pdf_bytes = b"%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\nxref\n0 1\ntrailer\n<< /Root 1 0 R >>\nstartxref\n0\n%%EOF"
    data = {
        "title": "Compiler Design Unit 1 Notes",
        "description": "Lexical analysis and parsing fundamentals",
        "subjectId": "compiler-design",
        "semester": "5",
    }
    upload = client.post(
        "/api/faculty/notes",
        data={
            "title": data["title"],
            "description": data["description"],
            "subjectId": data["subjectId"],
            "semester": data["semester"],
            "file": (io.BytesIO(pdf_bytes), "compiler-unit1.pdf"),
        },
        headers=auth_headers(faculty_token, faculty_csrf),
    )
    print("upload status:", upload.status_code, upload.get_json())

    notes = client.get("/api/students/me/notes?semester=5", headers=auth_headers(student_token))
    print("student notes status:", notes.status_code)
    body = notes.get_json()
    print("student notes count:", len(body.get("notes", [])))
    if body.get("notes"):
        note = body["notes"][0]
        print("first note:", json.dumps({k: note[k] for k in ["title", "subjectName", "facultyName", "fileType"]}, indent=2))
        file_path = f"/api{note['fileUrl']}"
        file_response = client.get(file_path, headers=auth_headers(student_token))
        print("download status:", file_response.status_code, "bytes:", len(file_response.data))
        preview_response = client.get(file_path, headers=auth_headers(student_token))
        print("preview status:", preview_response.status_code)

    other_dept = client.get("/api/students/me/notes?semester=5&search=Compiler", headers=auth_headers(student_token))
    assert other_dept.status_code == 200

    print("workflow verification complete")


if __name__ == "__main__":
    main()
