"""uploaded_images table for upload ownership, quotas, and admin review

Revision ID: e5f9b2c3d4a6
Revises: d4e8a1b2c3f5
Create Date: 2026-12-30
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "e5f9b2c3d4a6"
down_revision: Union[str, Sequence[str], None] = "d4e8a1b2c3f5"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "uploaded_images",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column(
            "owner_id",
            sa.Integer(),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("url", sa.String(length=300), nullable=False, unique=True),
        sa.Column(
            "status",
            sa.String(length=20),
            nullable=False,
            server_default="pending",
        ),
        sa.Column("moderation_note", sa.String(length=200), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_uploaded_images_owner_id", "uploaded_images", ["owner_id"])
    op.create_index("ix_uploaded_images_url", "uploaded_images", ["url"], unique=True)
    op.create_index("ix_uploaded_images_status", "uploaded_images", ["status"])
    op.create_index("ix_uploaded_images_created_at", "uploaded_images", ["created_at"])


def downgrade() -> None:
    op.drop_index("ix_uploaded_images_created_at", table_name="uploaded_images")
    op.drop_index("ix_uploaded_images_status", table_name="uploaded_images")
    op.drop_index("ix_uploaded_images_url", table_name="uploaded_images")
    op.drop_index("ix_uploaded_images_owner_id", table_name="uploaded_images")
    op.drop_table("uploaded_images")
