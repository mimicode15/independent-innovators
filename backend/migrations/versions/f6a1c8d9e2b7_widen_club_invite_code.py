"""widen clubs.invite_code to fit 128-bit urlsafe tokens

Revision ID: f6a1c8d9e2b7
Revises: e5f9b2c3d4a6
Create Date: 2026-12-31 15:30:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "f6a1c8d9e2b7"
down_revision: Union[str, Sequence[str], None] = "e5f9b2c3d4a6"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    with op.batch_alter_table("clubs") as batch_op:
        batch_op.alter_column(
            "invite_code",
            existing_type=sa.String(length=20),
            type_=sa.String(length=64),
            existing_nullable=False,
        )


def downgrade() -> None:
    with op.batch_alter_table("clubs") as batch_op:
        batch_op.alter_column(
            "invite_code",
            existing_type=sa.String(length=64),
            type_=sa.String(length=20),
            existing_nullable=False,
        )
