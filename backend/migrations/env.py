from logging.config import fileConfig

from alembic import context
from sqlalchemy import engine_from_config, pool

import app.models.profile  # noqa: F401
import app.models.user  # noqa: F401
from app.core.config import settings
from app.core.db import Base
import app.models.project
import app.models.safety  # noqa: F401

# noqa: F401import app.models.safety  # noqa: F401
import app.models.idea  # noqa: F401
import app.models.club  # noqa: F401
import app.models.blog  # noqa: F401
import app.models.tracker  # noqa: F401

config = context.config
config.set_main_option("sqlalchemy.url", settings.database_url.replace("%", "%%"))
if config.config_file_name is not None:
    fileConfig(config.config_file_name)
target_metadata = Base.metadata


def run_migrations_offline() -> None:
    context.configure(
        url=config.get_main_option("sqlalchemy.url"),
        target_metadata=target_metadata,
        literal_binds=True,
    )
    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )
    with connectable.connect() as connection:
        context.configure(connection=connection, target_metadata=target_metadata)
        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
