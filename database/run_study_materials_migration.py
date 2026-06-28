from pathlib import Path

import mysql.connector
from mysql.connector import Error as MySQLError

ROOT = Path(__file__).resolve().parents[1]
MIGRATION = ROOT / "database" / "migrate_study_materials.sql"


def main():
    sql = MIGRATION.read_text(encoding="utf-8")
    conn = mysql.connector.connect(
        host="localhost",
        port=3306,
        user="root",
        password="",
        connection_timeout=5,
    )
    cursor = conn.cursor()
    cursor.execute("USE learnova_ai")
    for statement in [part.strip() for part in sql.split(";") if part.strip()]:
        try:
            cursor.execute(statement)
        except MySQLError as error:
            if error.errno in {1062, 1452}:
                continue
            print(f"Error executing statement: {error}")
            raise
    conn.commit()
    
    # Verify tables
    tables = ["lectures", "study_materials", "assignments", "assignment_submissions", 
              "question_bank", "announcements", "student_progress", "bookmarks", "notifications"]
    
    print("Study Materials Migration Complete")
    print("=" * 50)
    for table in tables:
        cursor.execute(f"SHOW TABLES LIKE '{table}'")
        result = cursor.fetchone()
        print(f"{table}: {'✓ Created' if result else '✗ Missing'}")
        if result:
            cursor.execute(f"SELECT COUNT(*) FROM {table}")
            count = cursor.fetchone()[0]
            print(f"  Records: {count}")
    
    cursor.close()
    conn.close()


if __name__ == "__main__":
    main()
