"""Pure, compatibility-aware lifecycle for Nomadomics content.

The Strapi schemas deliberately keep their existing enums. This module is the
single canonical lifecycle and maps it to each legacy enum; it never imports
Strapi, config, or application code. Sits at engine/content_state.py (flat
module, repo convention) because engine/state/ is the gitignored runtime-log
directory.
"""
from __future__ import annotations

from dataclasses import dataclass

CONTENT_STATES = (
    "pending",
    "researching",
    "drafted",
    "needs_review",
    "approved",
    "published",
    "rejected",
    "failed",
)
TERMINAL_STATES = frozenset(("published", "rejected", "failed"))

# The canonical state graph. Rejection/failure are explicit terminal outcomes
# from every active phase; normal progress remains deliberately one edge at a time.
_NEXT = {
    "pending": frozenset(("researching", "rejected", "failed")),
    "researching": frozenset(("drafted", "rejected", "failed")),
    "drafted": frozenset(("needs_review", "rejected", "failed")),
    "needs_review": frozenset(("approved", "rejected", "failed")),
    "approved": frozenset(("published", "rejected", "failed")),
}

_ACTIONS = {
    "pending": ("start_research", "reject"),
    "researching": ("mark_drafted", "fail", "reject"),
    "drafted": ("request_review", "reject", "fail"),
    "needs_review": ("approve", "reject"),
    "approved": ("publish", "reject"),
    "published": (),
    "rejected": (),
    "failed": (),
}

# Compatibility design approved by Guy: canonical states are locally explicit,
# while writes remain legal for the existing article/topic enums (no migration).
ARTICLE_STATUS = {
    "pending": "draft",
    "researching": "draft",
    "drafted": "draft",
    "needs_review": "in_review",
    "approved": "in_review",
    "published": "published",
    "rejected": "rejected",
    "failed": "draft",
}
TOPIC_STATUS = {
    "pending": "pending",
    "researching": "researching",
    "drafted": "drafting",
    "needs_review": "in_review",
    "approved": "in_review",
    "published": "published",
    "rejected": "failed",
    "failed": "failed",
}

_ARTICLE_FROM_STORAGE = {
    "draft": "drafted",
    "in_review": "needs_review",
    "published": "published",
    "rejected": "rejected",
}
_TOPIC_FROM_STORAGE = {
    "pending": "pending",
    "researching": "researching",
    "drafting": "drafted",
    "in_review": "needs_review",
    "published": "published",
    "failed": "failed",
}


@dataclass(frozen=True)
class LifecycleResult:
    allowed: bool
    code: str
    message: str
    state: str | None = None


def _known(state: str) -> bool:
    return state in CONTENT_STATES


def transition(current: str, target: str) -> LifecycleResult:
    """Validate one lifecycle edge without mutating anything."""
    if not _known(current) or not _known(target):
        return LifecycleResult(False, "unknown_state", "Content lifecycle state is unknown.")
    if current == target:
        return LifecycleResult(True, "no_change", "Content lifecycle state is unchanged.", target)
    if current in TERMINAL_STATES:
        return LifecycleResult(
            False,
            "terminal_state",
            f"{current} is terminal and cannot transition to {target}.",
        )
    if target not in _NEXT[current]:
        return LifecycleResult(
            False,
            "invalid_transition",
            f"Content cannot transition from {current} to {target}.",
        )
    return LifecycleResult(True, "transition_allowed", f"Content may transition to {target}.", target)


def transition_path(states: tuple[str, ...] | list[str]) -> LifecycleResult:
    """Validate a complete local transition path, including intermediate gates."""
    if len(states) < 2:
        return LifecycleResult(False, "invalid_path", "A lifecycle path needs a current and target state.")
    for current, target in zip(states, states[1:]):
        result = transition(current, target)
        if not result.allowed:
            return result
    return LifecycleResult(
        True,
        "transition_allowed",
        f"Content may transition to {states[-1]}.",
        states[-1],
    )


def actions_for(state: str) -> tuple[str, ...]:
    """Actions the dashboard and CLI may offer for one canonical state."""
    return _ACTIONS.get(state, ())


def can_publish(state: str) -> LifecycleResult:
    """Return a machine-readable publish verdict and operator-facing sentence."""
    if not _known(state):
        return LifecycleResult(False, "unknown_state", "Content lifecycle state is unknown.")
    if state == "approved":
        return LifecycleResult(True, "publish_allowed", "Content is approved and may be published.", state)
    if state in TERMINAL_STATES:
        return LifecycleResult(False, "terminal_state", f"{state} content cannot be published.")
    return LifecycleResult(
        False,
        "publish_requires_approval",
        "Content must be approved before it may be published.",
    )


def article_status_for(state: str) -> str:
    """Map canonical state to the pre-existing article enum."""
    return ARTICLE_STATUS[state]


def topic_status_for(state: str) -> str:
    """Map canonical state to the pre-existing topic enum."""
    return TOPIC_STATUS[state]


def state_for_record(record: dict, *, view: str) -> str | None:
    """Decode a legacy Strapi record to the canonical state for dashboard counts."""
    status = str(record.get("status") or "")
    if view == "article":
        return _ARTICLE_FROM_STORAGE.get(status)
    if view == "topic":
        return _TOPIC_FROM_STORAGE.get(status)
    raise ValueError(f"Unknown content view: {view!r}")


def count_states(records: list[dict], *, view: str) -> dict[str, int]:
    """Complete canonical counters; adding a state here adds its dashboard key."""
    counts = {state: 0 for state in CONTENT_STATES}
    for record in records:
        state = state_for_record(record, view=view)
        if state is not None:
            counts[state] += 1
    return counts


def is_needs_review_confidence(confidence: int, *, minimum: int) -> bool:
    """Whether confidence belongs to the ``needs_review`` lifecycle state."""
    return confidence >= minimum
