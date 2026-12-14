function formatCalendarUTC(isoString) {
  return new Date(isoString)
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');
}

function buildBookingLocation(booking) {
  const parts = [booking.address, booking.neighborhood, booking.municipio].filter(Boolean);
  return parts.length > 0
    ? `${parts.join(', ')}, Quindío (Servicio a domicilio)`
    : 'Servicio a domicilio - Quindío';
}

function buildBookingDetails(booking) {
  const lines = [
    `Cliente: ${booking.clientName || 'Cliente'}`,
    `Servicio: ${booking.service || 'Barbería a domicilio'}`,
    booking.phone ? `Teléfono: ${booking.phone}` : '',
    booking.reference ? `Referencia: ${booking.reference}` : '',
    'Atendido por: Will Góngora Barbería Profesional'
  ].filter(Boolean);

  return lines.join('\n');
}

function buildGoogleCalendarUrl(booking) {
  const start = formatCalendarUTC(booking.startTime);
  const end = formatCalendarUTC(booking.endTime);

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `Cita Will Góngora Barbería - ${booking.service}`,
    dates: `${start}/${end}`,
    details: buildBookingDetails(booking),
    location: buildBookingLocation(booking)
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function generateICSContent(booking) {
  const now = formatCalendarUTC(new Date().toISOString());
  const start = formatCalendarUTC(booking.startTime);
  const end = formatCalendarUTC(booking.endTime);
  const description = buildBookingDetails(booking).replace(/\n/g, '\\n');
  const location = buildBookingLocation(booking);
  const uid = `cita-${booking.id || Date.now()}@willgongorabarberia.com`;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Will Gongora Barberia Profesional//Reservas//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${now}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:Cita Will Góngora Barbería - ${booking.service}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${location}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT30M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Recordatorio: tu cita de barbería a domicilio es en 30 minutos',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
}

function downloadICSFile(booking) {
  const icsContent = generateICSContent(booking);
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `cita-will-gongora-${booking.id || 'reserva'}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function bindCalendarButtons(booking) {
  const googleBtn = document.getElementById('googleCalendar');
  const appleBtn = document.getElementById('appleCalendar');

  if (googleBtn) {
    googleBtn.href = buildGoogleCalendarUrl(booking);
  }

  if (appleBtn) {
    const icsContent = generateICSContent(booking);
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);

    appleBtn.href = blobUrl;
    appleBtn.download = `cita-will-gongora-${booking.id || 'reserva'}.ics`;
  }
}

window.CalendarHelper = {
  buildGoogleCalendarUrl,
  downloadICSFile,
  bindCalendarButtons
};