"""Add profile stickers column

Revision ID: d4e8a1b2c3f5
Revises: b8d1f0a9c2e4
Create Date: 2026-12-30 11:30:00.000000

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "d4e8a1b2c3f5"
down_revision: Union[str, Sequence[str], None] = "b8d1f0a9c2e4"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "profiles",
        sa.Column("stickers", sa.JSON(), nullable=False, server_default="[]"),
    )


def downgrade() -> None:
    op.drop_column("profiles", "stickers")
