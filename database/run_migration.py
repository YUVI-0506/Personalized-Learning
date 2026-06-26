from pathlib import Path

import mysql.connector
from mysql.connector import Error as MySQLError

ROOT = Path(__file__).resolve().parents[1]
MIGRATION = ROOT / "database" / "migrate_auth_departments.sql"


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
    for statement in [part.strip() for part in sql.split(";") if part.strip()]:
        try:
            cursor.execute(statement)
        except MySQLError as error:
            if error.errno in {1062, 1452}:
                continue
            raise
    conn.commit()
    cursor.execute("USE learnova_ai")
    cursor.execute("SELECT COUNT(*) FROM departments")
    print(f"departments: {cursor.fetchone()[0]}")
    cursor.execute(
        """
        SELECT email
        FROM users
        WHERE email IN (
          'yuvraj@learnova.ai',
          'nikita@learnova.ai',
          'karan@learnova.ai',
          'gayan@learnova.ai',
          'admin@learnova.ai'
        )
        ORDER BY email
        """
    )
    print(f"accounts: {[row[0] for row in cursor.fetchall()]}")
    cursor.close()
    conn.close()
    print("Migration complete")


if __name__ == "__main__":
    main()
