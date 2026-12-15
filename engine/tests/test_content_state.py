"""Pure content-lifecycle contract and Strapi transition guard (t_37654836)."""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from config import Config
from content_state import (  # noqa: E402
    CONTENT_STATES,
    actions_for,
    article_status_for,
    can_publish,
    count_states,
    is_needs_review_confidence,
    topic_status_for,
    transition_path,
)
from strapi import StrapiClient  # noqa: E402
import dashboard_server  # noqa: E402
import lifecycle as LC  # noqa: E402


class _Response:
    status_code = 200
    text = "{}"

    def json(self):
        return {"data": {"documentId": "doc-1"}}


class _HTTP:
    def __init__(self):
        self.calls = []

    def request(self, method, url, json=None, params=None):
        self.calls.append({"method": method, "url": url, "json": json, "params": params})
        return _Response()


def _client():
    http = _HTTP()
    cfg = Config(
        strapi_url="http://example.test",
        strapi_engine_token="test-token",
        openrouter_api_key="test-key",
        first_n_human_review=3,
    )
    return StrapiClient(cfg, http_client=http), http


def test_happy_path_actions_and_publish_predicate_are_shared():
    path = ("pending", "researching", "drafted", "needs_review", "approved", "published")
    result = transition_path(path)
    assert result.allowed is True
    assert actions_for("needs_review") == ("approve", "reject")
    assert can_publish("needs_review").code == "publish_requires_approval"
    assert can_publish("approved").code == "publish_allowed"


def test_terminal_states_absorb_all_backward_transitions():
    for terminal in ("published", "rejected", "failed"):
        result = transition_path((terminal, "drafted"))
        assert result.allowed is False
        assert result.code == "terminal_state"


def test_compatibility_mapping_keeps_both_schema_enums_legal():
    assert article_status_for("drafted") == "draft"
    assert article_status_for("approved") == "in_review"
    assert topic_status_for("drafted") == "drafting"
    assert topic_status_for("needs_review") == "in_review"
    assert topic_status_for("rejected") == "failed"


def test_dashboard_counters_are_complete_from_the_machine_state_list():
    counts = count_states(
        [
            {"status": "pending"},
            {"status": "researching"},
            {"status": "drafting"},
            {"status": "in_review"},
            {"status": "published"},
            {"status": "failed"},
        ],
        view="topic",
    )
    assert tuple(counts) == CONTENT_STATES
    assert counts == {
        "pending": 1,
        "researching": 1,
        "drafted": 1,
        "needs_review": 1,
        "approved": 0,
        "published": 1,
        "rejected": 0,
        "failed": 1,
    }


def test_needs_review_threshold_is_a_state_property_not_a_magic_number():
    assert is_needs_review_confidence(60, minimum=60) is True
    assert is_needs_review_confidence(59, minimum=60) is False


def test_strapi_guard_refuses_published_to_draft_without_a_request():
    client, http = _client()
    result = client.update_article(
        "doc-1",
        {"status": "draft"},
        status="draft",
        lifecycle=("published", "drafted"),
    )
    assert result["refusal"]["code"] == "terminal_state"
    assert http.calls == []


def test_wiring_constants_come_from_the_machine_not_from_literals():
    assert LC.ARTICLE_DRAFTED == article_status_for("drafted")
    assert LC.ARTICLE_NEEDS_REVIEW == article_status_for("needs_review")
    assert LC.ARTICLE_PUBLISHED == article_status_for("published")
    assert LC.ARTICLE_REJECTED == article_status_for("rejected")
    assert LC.TOPIC_RESEARCHING == topic_status_for("researching")
    assert LC.TOPIC_DRAFTING == topic_status_for("drafted")
    assert LC.TOPIC_NEEDS_REVIEW == topic_status_for("needs_review")
    assert LC.TOPIC_PUBLISHED == topic_status_for("published")
    assert LC.TOPIC_FAILED == topic_status_for("failed")
    assert LC.TOPIC_PENDING == topic_status_for("pending")
    for path in (
        LC.AUTO_PUBLISH_PATH,
        LC.NEEDS_REVIEW_PATH,
        LC.REJECTED_PATH,
        LC.PUBLISH_LANE_PATH,
    ):
        assert transition_path(path).allowed is True


def test_needs_review_min_is_the_config_threshold_not_a_call_site_literal():
    assert LC.NEEDS_REVIEW_MIN == Config.needs_review_min
    assert is_needs_review_confidence(
        LC.NEEDS_REVIEW_MIN, minimum=LC.NEEDS_REVIEW_MIN
    ) is True


def test_dashboard_stats_are_derived_from_the_machine():
    articles = [
        {"status": "draft"},
        {"status": "in_review"},
        {"status": "in_review"},
        {"status": "published"},
        {"status": "published"},
        {"status": "rejected"},
    ]
    topics = [{"status": "pending"}, {"status": "pending"}, {"status": "failed"}]
    stats = dashboard_server.lifecycle_stats(articles, topics)
    assert stats["drafts_in_review"] == 3  # drafted + needs_review + approved
    assert stats["published"] == 2
    assert stats["pending_topics"] == 2
    assert stats["article_states"]["needs_review"] == 2
    assert stats["topic_states"]["failed"] == 1
    assert set(stats["article_states"]) == set(CONTENT_STATES)
    assert set(stats["topic_states"]) == set(CONTENT_STATES)
