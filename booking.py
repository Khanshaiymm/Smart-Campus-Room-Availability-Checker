"""Smart Campus Room Availability Checker.

Determines whether a room can be booked for the interval [start, end),
given the current time, a blocked flag, and the list of existing bookings.

All times are integer minutes after midnight (0 <= t <= 1440).

Acceptance criteria:
  AC1: start/end within [0, 1440]; start < end; start > now.
  AC2: duration = end - start <= 120 minutes.
  AC3: if blocked is True -> reject (return False).
  AC4: reject overlap with existing bookings. Touching endpoints
       (e.g. 600-660 and 660-720) do NOT overlap.
  AC5: do not mutate existing bookings; return True only when valid.

Standard library only.
"""

from typing import List, Tuple


def can_book(
    start: int,
    end: int,
    now: int,
    blocked: bool,
    existing: List[Tuple[int, int]],
) -> bool:
    """Return True only when the booking satisfies every acceptance criterion."""
    if not isinstance(start, int) or not isinstance(end, int) or not isinstance(now, int):
        return False
    if start < 0:
        return False
    if end > 1440:
        return False
    if start >= end:
        return False
    if start <= now:
        return False

    if end - start > 120:
        return False

    if blocked is True:
        return False

    for ex_start, ex_end in existing:
        if start < ex_end and ex_start < end:
            return False

    return True
