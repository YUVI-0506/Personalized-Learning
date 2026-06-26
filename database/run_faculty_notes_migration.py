from pathlib import Path

import mysql.connector

ROOT = Path(__file__).resolve().parents[1]
sql = (ROOT / "database" / "migrate_faculty_notes.sql").read_text(encoding="utf-8")

conn = mysql.connector.connect(host="localhost", user="root", password="", connection_timeout=5)
cursor = conn.cursor()
for statement in [part.strip() for part in sql.split(";") if part.strip()]:
    cursor.execute(statement)
conn.commit()
cursor.execute("USE learnova_ai")
cursor.execute("SHOW TABLES LIKE 'faculty_notes'")
print("faculty_notes table:", cursor.fetchone())
cursor.close()
conn.close()
