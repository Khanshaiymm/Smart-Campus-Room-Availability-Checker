"""Unit tests for can_book in booking.py.

Covers every acceptance criterion (AC1-AC5):
  AC1: bounds and ordering (start/end within [0, 1440], start < end, start > now)
  AC2: duration = end - start <= 120 minutes
  AC3: blocked room -> reject
  AC4: overlap rejected; touching endpoints allowed
  AC5: existing bookings not mutated; True only when valid

Standard library only (unittest).
"""

import copy
import json
import unittest
from pathlib import Path

from booking import can_book


class TestCanBookAC1BoundsAndOrdering(unittest.TestCase):
    """AC1: start/end within [0, 1440]; start < end; start > now."""

    def test_start_below_zero_rejected(self):
        self.assertFalse(can_book(-5, 60, -10, False, []))

    def test_end_above_1440_rejected(self):
        self.assertFalse(can_book(1430, 1441, 1400, False, []))

    def test_start_at_zero_allowed(self):
        # start == 0 is within bounds; start > now requires now < 0,
        # which is not a realistic "minutes after midnight" value, but
        # the function still evaluates the rule mechanically.
        self.assertTrue(can_book(0, 60, -1, False, []))

    def test_end_at_1440_allowed(self):
        self.assertTrue(can_book(1380, 1440, 1370, False, []))

    def test_start_equals_end_rejected(self):
        self.assertFalse(can_book(600, 600, 590, False, []))

    def test_start_greater_than_end_rejected(self):
        # reversed times
        self.assertFalse(can_book(700, 600, 590, False, []))

    def test_start_equals_now_rejected(self):
        self.assertFalse(can_book(600, 660, 600, False, []))

    def test_start_less_than_now_rejected(self):
        self.assertFalse(can_book(600, 660, 610, False, []))

    def test_start_strictly_after_now_allowed(self):
        self.assertTrue(can_book(600, 660, 599, False, []))


class TestCanBookAC2Duration(unittest.TestCase):
    """AC2: duration = end - start <= 120 minutes."""

    def test_duration_exactly_120_allowed(self):
        self.assertTrue(can_book(600, 720, 590, False, []))

    def test_duration_121_rejected(self):
        self.assertFalse(can_book(600, 721, 590, False, []))

    def test_short_duration_allowed(self):
        self.assertTrue(can_book(600, 630, 590, False, []))


class TestCanBookAC3Blocked(unittest.TestCase):
    """AC3: if blocked is True -> reject (return False)."""

    def test_blocked_room_rejected(self):
        self.assertFalse(can_book(600, 660, 590, True, []))

    def test_blocked_room_rejected_even_if_no_conflicts(self):
        self.assertFalse(can_book(600, 660, 590, True, [(700, 730)]))

    def test_unblocked_room_allowed(self):
        self.assertTrue(can_book(600, 660, 590, False, []))


class TestCanBookAC4OverlapAndTouching(unittest.TestCase):
    """AC4: reject overlap; touching endpoints do NOT overlap."""

    def test_touching_endpoints_allowed(self):
        # 600-660 touches 660-720 exactly at the boundary -> allowed.
        self.assertTrue(can_book(600, 660, 590, False, [(660, 720)]))

    def test_touching_when_new_ends_where_existing_starts_allowed(self):
        # New booking 720-780 ends-where-existing-starts in reverse:
        # existing 600-720, new 720-780 -> touching, allowed.
        self.assertTrue(can_book(720, 780, 700, False, [(600, 720)]))

    def test_overlap_rejected(self):
        # 600-660 overlaps 630-690.
        self.assertFalse(can_book(600, 660, 590, False, [(630, 690)]))

    def test_fully_inside_existing_rejected(self):
        self.assertFalse(can_book(610, 620, 600, False, [(600, 660)]))

    def test_fully_containing_existing_rejected(self):
        self.assertFalse(can_book(600, 700, 590, False, [(630, 650)]))

    def test_no_overlap_with_distant_booking_allowed(self):
        self.assertTrue(can_book(600, 660, 590, False, [(700, 730)]))

    def test_overlap_with_second_existing_rejected(self):
        # First existing is fine, second overlaps.
        self.assertFalse(
            can_book(600, 660, 590, False, [(700, 730), (650, 700)])
        )


class TestCanBookAC5NoMutation(unittest.TestCase):
    """AC5: existing bookings must not be mutated; True only when valid."""

    def test_existing_list_not_mutated_on_success(self):
        existing = [(700, 730), (800, 850)]
        snapshot = copy.deepcopy(existing)
        can_book(600, 660, 590, False, existing)
        self.assertEqual(existing, snapshot)

    def test_existing_list_not_mutated_on_rejection(self):
        existing = [(630, 690)]
        snapshot = copy.deepcopy(existing)
        can_book(600, 660, 590, False, existing)
        self.assertEqual(existing, snapshot)

    def test_existing_tuples_not_mutated(self):
        existing = [(700, 730)]
        snapshot = copy.deepcopy(existing)
        can_book(600, 660, 590, False, existing)
        self.assertEqual(existing[0], snapshot[0])

    def test_returns_true_only_when_valid(self):
        # Everything valid -> True.
        self.assertTrue(can_book(600, 660, 590, False, [(700, 730)]))

    def test_returns_false_when_any_criterion_fails(self):
        # Blocked fails AC3.
        self.assertFalse(can_book(600, 660, 590, True, []))
        # Overlap fails AC4.
        self.assertFalse(can_book(600, 660, 590, False, [(630, 690)]))
        # Duration fails AC2.
        self.assertFalse(can_book(600, 721, 590, False, []))
        # Ordering fails AC1.
        self.assertFalse(can_book(600, 660, 610, False, []))


class TestCanBookEmptyExisting(unittest.TestCase):
    """Edge case: no existing bookings should behave like a free calendar."""

    def test_empty_existing_allowed(self):
        self.assertTrue(can_book(600, 660, 590, False, []))

    def test_empty_existing_but_blocked_rejected(self):
        self.assertFalse(can_book(600, 660, 590, True, []))


class TestCanBookBoundaryLimits(unittest.TestCase):
    """Boundary limits at 0 and 1440."""

    def test_full_day_window_rejected_by_duration(self):
        # 0-1440 is within bounds but duration 1440 > 120 -> rejected by AC2.
        self.assertFalse(can_book(0, 1440, -1, False, []))

    def test_window_ending_at_1440_within_duration_allowed(self):
        self.assertTrue(can_book(1320, 1440, 1300, False, []))

    def test_window_starting_at_0_within_duration_allowed(self):
        # start == 0 needs now < 0 to satisfy start > now.
        self.assertTrue(can_book(0, 120, -1, False, []))

    def test_window_starting_at_0_duration_121_rejected(self):
        self.assertFalse(can_book(0, 121, -1, False, []))


class TestAcceptanceCriteriaRegression(unittest.TestCase):
    """Explicit AC1-AC6 regression checks; AC6 is verified statically against the UI source."""

    def test_ac1_rejects_start_not_before_end_and_past_requests(self):
        self.assertFalse(can_book(600, 600, 500, False, []))
        self.assertFalse(can_book(660, 600, 500, False, []))
        self.assertFalse(can_book(600, 660, 600, False, []))
        self.assertTrue(can_book(600, 660, 599, False, []))

    def test_ac2_caps_duration_at_120_minutes(self):
        self.assertTrue(can_book(600, 720, 500, False, []))
        self.assertFalse(can_book(600, 721, 500, False, []))

    def test_ac3_rejects_blocked_room_regardless_of_existing(self):
        self.assertFalse(can_book(600, 660, 500, True, []))
        self.assertFalse(can_book(600, 660, 500, True, [(900, 960)]))

    def test_ac4_rejects_overlaps_but_allows_endpoint_touching(self):
        self.assertTrue(can_book(600, 660, 500, False, [(660, 720)]))
        self.assertTrue(can_book(660, 720, 500, False, [(600, 660)]))
        self.assertFalse(can_book(600, 660, 500, False, [(659, 720)]))
        self.assertFalse(can_book(600, 660, 500, False, [(540, 601)]))

    def test_ac5_does_not_mutate_existing_fixture(self):
        fixture = [(600, 660), (720, 780)]
        snapshot = copy.deepcopy(fixture)
        can_book(600, 660, 500, False, fixture)
        can_book(900, 960, 500, False, fixture)
        self.assertEqual(fixture, snapshot)

    def test_ac6_ui_feedback_is_responsive_and_announced(self):
        src = Path(__file__).resolve().parent / "src"
        css = (src / "styles.css").read_text(encoding="utf-8")
        app = (src / "App.tsx").read_text(encoding="utf-8")
        self.assertIn("@media (max-width:", css)
        self.assertIn('aria-live="polite"', app)
        # Fix F3: App.tsx renders the contract result (checkAvailability -> result.available);
        # the old string "result.canBook" no longer exists, so this source check was stale.
        self.assertIn("result.available", app)


class TestCanBookParityFixture(unittest.TestCase):
    """Same fixture as tests/rulesParity.test.ts — keeps TS and Python rules in sync."""

    def test_parity_fixture(self):
        fixture_path = Path(__file__).resolve().parent / "tests" / "fixtures" / "canBookCases.json"
        with open(fixture_path, "r", encoding="utf-8") as f:
            cases = json.load(f)
        for case in cases:
            with self.subTest(case=case["name"]):
                result = can_book(
                    case["start"],
                    case["end"],
                    case["now"],
                    case["blocked"],
                    [tuple(b) for b in case["existing"]],
                )
                self.assertEqual(result, case["expect"])


if __name__ == "__main__":
    unittest.main()
