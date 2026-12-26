"""switch sign-in to Clerk

Revision ID: b8d1f0a9c2e4
Revises: c12614fc52d6
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "b8d1f0a9c2e4"
down_revision: Union[str, Sequence[str], None] = "c12614fc52d6"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("users", sa.Column("clerk_id", sa.String(64), nullable=True))
    op.create_index("ix_users_clerk_id", "users", ["clerk_id"], unique=True)
    op.drop_column("users", "password_hash")


def downgrade() -> None:
    op.add_column("users", sa.Column("password_hash", sa.String(255), nullable=True))
    op.drop_index("ix_users_clerk_id", table_name="users")
    op.drop_column("users", "clerk_id")
