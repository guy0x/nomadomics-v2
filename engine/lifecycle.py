"""Call-site routing for the content lifecycle (kanban t_37654836).

Every article/topic status write the pipeline makes is expressed as a
CANONICAL lifecycle path (see content_state) and resolved to the legacy
Strapi enums through the compatibility mapping Guy approved on t_110595bd.
No string literal status is typed in this module.

Note on AUTO_PUBLISH: the mandated graph is
pending -> researching -> drafted -> needs_review -> approved -> published.
The AUTO_PUBLISH policy decision is a single human-equivalent approval gate,
so the draft lane records the whole machine path in one call — the
intermediate canonical states are authorization history, not separate
Strapi writes (the compatibility mapping keeps only the two legacy enum
values on disk). ``release`` (a field flip with no status key) is not a
lifecycle transition and is untouched.
"""
from __future__ import annotations

from config import Config

from content_state import article_status_for, topic_status_for

# The review floor as a property of the lifecycle (t_37654836): the machine,
# not a magic number at each call site, owns the needs_review threshold. The
# value stays the Config default/env so operators keep their existing knob.
NEEDS_REVIEW_MIN = Config.needs_review_min

# Draft-lane paths (an article is created in canonical `drafted`).
AUTO_PUBLISH_PATH = ("drafted", "needs_review", "approved", "published")
NEEDS_REVIEW_PATH = ("drafted", "needs_review")
REJECTED_PATH = ("drafted", "rejected")
# Publish-lane path: the lane itself is the approval gate for an in_review
# candidate, then the explicit publish step fires.
PUBLISH_LANE_PATH = ("needs_review", "approved", "published")

ARTICLE_DRAFTED = article_status_for("drafted")
ARTICLE_NEEDS_REVIEW = article_status_for("needs_review")
ARTICLE_PUBLISHED = article_status_for("published")
ARTICLE_REJECTED = article_status_for("rejected")
TOPIC_RESEARCHING = topic_status_for("researching")
TOPIC_DRAFTING = topic_status_for("drafted")
TOPIC_NEEDS_REVIEW = topic_status_for("needs_review")
TOPIC_PUBLISHED = topic_status_for("published")
TOPIC_FAILED = topic_status_for("failed")
TOPIC_PENDING = topic_status_for("pending")
