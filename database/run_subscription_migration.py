from pathlib import Path

import mysql.connector
from mysql.connector import Error as MySQLError

ROOT = Path(__file__).resolve().parents[1]
MIGRATION = ROOT / "database" / "migrate_subscriptions.sql"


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
            print(f"Error executing statement: {error}")
            raise
    conn.commit()
    cursor.execute("USE learnova_ai")
    cursor.execute("SHOW TABLES LIKE 'subscriptions'")
    result = cursor.fetchone()
    print(f"Subscriptions table exists: {bool(result)}")
    cursor.execute("SELECT COUNT(*) FROM subscriptions")
    count = cursor.fetchone()[0]
    print(f"Total subscriptions: {count}")
    cursor.execute("SELECT plan, COUNT(*) FROM subscriptions GROUP BY plan")
    print("Plan breakdown:")
    for row in cursor.fetchall():
        print(f"  {row[0]}: {row[1]}")
    cursor.close()
    conn.close()
    print("Subscription migration complete")


if __name__ == "__main__":
    main()
