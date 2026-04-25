import os
from contextlib import contextmanager

import psycopg2
from psycopg2.extras import RealDictCursor
from dotenv import load_dotenv

load_dotenv()


def _conn_params():
    return {
        "host": os.getenv("DB_HOST", "localhost"),
        "port": int(os.getenv("DB_PORT", "5432")),
        "dbname": os.getenv("DB_NAME", "clubfunding"),
        "user": os.getenv("DB_USER", "clubfund"),
        "password": os.getenv("DB_PASS", "clubfund"),
    }


@contextmanager
def get_cursor():
    conn = psycopg2.connect(**_conn_params())
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            yield cur
            conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def row_to_jsonable(row):
    if row is None:
        return None
    out = dict(row)
    for k, v in out.items():
        if hasattr(v, "isoformat"):
            out[k] = v.isoformat()
        elif hasattr(v, "quantize"):
            out[k] = float(v)
    return out
