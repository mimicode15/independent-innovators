"""Usage, from the backend folder:  python -m scripts.make_admin you@example.com"""

import sys

from sqlalchemy import select

import app.main  # noqa: F401  (loads every model)
from app.core.db import engine
from app.models.user import User
from sqlalchemy.orm import Session

if len(sys.argv) != 2:
    sys.exit(__doc__)
with Session(engine) as db:
    user = db.scalar(select(User).where(User.email == sys.argv[1].lower()))
    if not user:
        sys.exit("No member with that email. Sign up on the site first.")
    user.role = "admin"
    db.commit()
    print(f"{user.username} is now an admin")
