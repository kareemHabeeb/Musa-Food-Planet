const DAYS_ORDER = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export function getLagosNow() {
  const now = new Date();
  const lagosString = now.toLocaleString('en-US', { timeZone: 'Africa/Lagos' });
  return new Date(lagosString);
}

function parseTimeToMinutes(timeStr) {
  const [h, m] = (timeStr || '08:00').split(':').map(Number);
  return h * 60 + (m || 0);
}

export function getBusinessStatus(settings) {
  if (!settings) {
    return { isOpen: false, reason: 'Schedule not configured', nextOpen: null };
  }

  if (settings.isTemporarilyClosed) {
    return {
      isOpen: false,
      reason: settings.closureReason || 'Temporarily closed by management.',
      nextOpen: 'Check back soon',
    };
  }

  const now = getLagosNow();
  const currentDay = DAYS_ORDER[now.getDay()];
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const openMinutes = parseTimeToMinutes(settings.openingTime);
  const closeMinutes = parseTimeToMinutes(settings.closingTime);

  const operatingDays = settings.operatingDays || [];
  const isOperatingDay = operatingDays.includes(currentDay);

  if (isOperatingDay && currentMinutes >= openMinutes && currentMinutes < closeMinutes) {
    return {
      isOpen: true,
      reason: `Open until ${settings.closingTime}`,
      nextOpen: null,
    };
  }

  // Determine next opening
  let nextOpen = `${settings.openingTime} on next operating day`;
  if (isOperatingDay && currentMinutes < openMinutes) {
    nextOpen = `Today at ${settings.openingTime}`;
  } else {
    const todayIdx = now.getDay();
    for (let i = 1; i <= 7; i++) {
      const nextDayName = DAYS_ORDER[(todayIdx + i) % 7];
      if (operatingDays.includes(nextDayName)) {
        nextOpen = i === 1 ? `Tomorrow at ${settings.openingTime}` : `${nextDayName} at ${settings.openingTime}`;
        break;
      }
    }
  }

  return {
    isOpen: false,
    reason: isOperatingDay
      ? `Closed for today. Opens ${nextOpen}.`
      : `Closed on ${currentDay}s. Opens ${nextOpen}.`,
    nextOpen,
  };
}
