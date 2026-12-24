"""All the SQL for saving plans. The database address comes from DATABASE_URL."""
import atexit
import os
import secrets
from pathlib import Path
from threading import Lock

from dotenv import load_dotenv
from psycopg.types.json import Jsonb
from psycopg_pool import ConnectionPool

load_dotenv(Path(__file__).parent / ".env")
SCHEMA = (Path(__file__).parent / "schema.sql").read_text()
pool = None
pool_lock = Lock()


class NotSetUp(Exception):
    pass


def connect():
    """Borrow an open connection. Reusing connections makes saving much faster."""
    global pool
    url = os.environ.get("DATABASE_URL")
    if not url:
        raise NotSetUp
    with pool_lock:
        if pool is None:  # first time: open the pool and create the tables
            new_pool = ConnectionPool(url, min_size=1, max_size=4, timeout=10, open=True,
                                      check=ConnectionPool.check_connection)
            try:
                with new_pool.connection() as db:
                    db.execute(SCHEMA)
            except Exception:
                new_pool.close()
                raise
            pool = new_pool
            atexit.register(pool.close)  # close cleanly when the app stops
    return pool.connection()


def create_plan(score, extra_cost, details):
    """Create a plan with its first check-in."""
    code = secrets.token_urlsafe(16)  # long and random, so links can't be guessed
    with connect() as db:
        db.execute("INSERT INTO plans (link_code) VALUES (%s)", (code,))
        insert_checkin(db, code, score, extra_cost, details)
        return read_plan(db, code)


def update_plan(code, score, extra_cost, details):
    """Add a check-in. Returns None unless this is the owner's link."""
    with connect() as db:
        added = insert_checkin(db, code, score, extra_cost, details)
        return read_plan(db, code) if added else None


def get_plan(code):
    with connect() as db:
        return read_plan(db, code)


def delete_plan(code):
    """Deletes the plan. Its check-ins go too, because of ON DELETE CASCADE."""
    with connect() as db:
        return db.execute("DELETE FROM plans WHERE link_code = %s", (code,)).rowcount == 1


def insert_checkin(db, code, score, extra_cost, details):
    # Only link_code is checked here, so a view-only link can never change a plan
    result = db.execute(
        """INSERT INTO checkins (plan_id, score, extra_cost, details)
           SELECT id, %s, %s, %s FROM plans WHERE link_code = %s""",
        (score, extra_cost, Jsonb(details), code),
    )
    return result.rowcount == 1


def read_plan(db, code):
    """Find a plan by either link, with its latest 12 check-ins, newest first."""
    plan = db.execute(
        "SELECT id, link_code, view_code FROM plans WHERE link_code = %s OR view_code = %s", (code, code)
    ).fetchone()
    if not plan:
        return None
    plan_id, link_code, view_code = plan

    # LAG finds the score change from the check-in before
    rows = db.execute(
        """SELECT score, extra_cost, details, created_at,
                  score - LAG(score) OVER (ORDER BY id) AS change
           FROM checkins WHERE plan_id = %s
           ORDER BY id DESC LIMIT 12""",
        (plan_id,),
    ).fetchall()
    return {
        "can_edit": code == link_code,
        "code": code,
        "view_code": view_code,
        "checkins": [{"score": r[0], "extra_cost": r[1], "details": r[2],
                      "saved_at": r[3].isoformat(), "change": r[4]} for r in rows],
    }
