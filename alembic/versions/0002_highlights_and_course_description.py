"""profile highlights and certification description

Revision ID: 0002
Revises: 0001
"""
from alembic import op
import sqlalchemy as sa

revision = '0002'
down_revision = '0001'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column('profile', sa.Column('highlights', sa.ARRAY(sa.Text()), server_default='{}', nullable=False))
    op.add_column('certifications', sa.Column('description', sa.Text(), server_default='', nullable=False))


def downgrade() -> None:
    op.drop_column('certifications', 'description')
    op.drop_column('profile', 'highlights')
