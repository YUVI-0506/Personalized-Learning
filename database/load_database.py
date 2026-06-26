from pathlib import Path

import mysql.connector
from mysql.connector import Error as MySQLError


ROOT = Path(__file__).resolve().parents[1]
SCRIPTS = [
    ROOT / "database" / "schema.sql",
    ROOT / "database" / "seed.sql",
    ROOT / "database" / "migrate_auth_departments.sql",
    ROOT / "database" / "migrate_faculty_notes.sql",
]


def run_script(cursor, script_path):
    sql = script_path.read_text(encoding="utf-8")
    statements = [statement.strip() for statement in sql.split(";") if statement.strip()]
    for statement in statements:
        try:
            cursor.execute(statement)
        except MySQLError as error:
            if error.errno in {1050, 1060, 1061, 1062, 1452}:
                continue
            raise


def main():
    connection = mysql.connector.connect(
        host="localhost",
        port=3306,
        user="root",
        password="",
        connection_timeout=5,
    )
    cursor = connection.cursor()
    for script in SCRIPTS:
        run_script(cursor, script)
        connection.commit()
        print(f"loaded {script.name}")

    cursor.execute("USE learnova_ai")
    for table in ["users", "departments", "academic_subjects", "study_materials"]:
        cursor.execute(f"SELECT COUNT(*) FROM {table}")
        print(f"{table}: {cursor.fetchone()[0]}")

    cursor.close()
    connection.close()


if __name__ == "__main__":
    main()
