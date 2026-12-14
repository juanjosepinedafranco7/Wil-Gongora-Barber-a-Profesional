document.addEventListener('DOMContentLoaded', () => {

  document.getElementById('heroVideo').src = VIDEOS.hero;
  document.getElementById('bandVideo').src = VIDEOS.process;

  const waBase = `https://wa.me/${BUSINESS.whatsapp}`;
  const setWa = (id, text) => {
    document.getElementById(id).href = `${waBase}?text=${encodeURIComponent(text)}`;
  };
  setWa('heroWhatsapp', `Hola, quiero información sobre el servicio de barbería a domicilio de ${BUSINESS.name}.`);
  setWa('contactWhatsapp', `Hola, quiero información sobre el servicio de barbería a domicilio de ${BUSINESS.name}.`);
  setWa('quickWhatsapp', `Hola, quiero solicitar una cita de barbería a domicilio.`);
  setWa('waFloat', `Hola, quiero información sobre el servicio de barbería a domicilio de ${BUSINESS.name}.`);
  document.getElementById('contactEmail').href = `mailto:${BUSINESS.email}?subject=${encodeURIComponent('Solicitud de cita - ' + BUSINESS.name)}`;

  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  navToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));

  const servicesGrid = document.getElementById('servicesGrid');
  SERVICES.forEach((s, i) => {
    servicesGrid.insertAdjacentHTML('beforeend', `
      <div class="service-card">
        <span class="num">${String(i + 1).padStart(2, '0')}</span>
        <h3>${s.name}</h3>
        <p>${s.desc}</p>
        <span class="dur">${s.duration} min aprox.</span>
      </div>`);
  });

  const coverageMap = document.getElementById('coverageMap');
  MUNICIPIOS.forEach(m => {
    coverageMap.insertAdjacentHTML('beforeend', `<div class="zone-pin">${m}</div>`);
  });

  const municipioSelect = document.getElementById('municipio');
  MUNICIPIOS.forEach(m => {
    municipioSelect.insertAdjacentHTML('beforeend', `<option value="${m}">${m}</option>`);
  });

  const hoursRows = ['hoursRow1', 'hoursRow2', 'hoursRow3'];
  BUSINESS.hours.forEach((h, i) => {
    if (hoursRows[i]) {
      document.getElementById(hoursRows[i]).innerHTML = `<span>${h.day}</span><span>${h.time}</span>`;
    }
  });

  const galleryGrid = document.getElementById('galleryGrid');
  GALLERY.forEach(g => {
    galleryGrid.insertAdjacentHTML('beforeend', `
      <div class="gallery-item" data-cat="${g.category}">
        <img src="${g.src}" alt="${g.alt}" loading="lazy">
        <span>${g.alt}</span>
      </div>`);
  });

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;
      document.querySelectorAll('.gallery-item').forEach(item => {
        item.classList.toggle('hidden', f !== 'all' && item.dataset.cat !== f);
      });
    });
  });

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  galleryGrid.addEventListener('click', e => {
    const item = e.target.closest('.gallery-item');
    if (!item) return;
    lightboxImg.src = item.querySelector('img').src;
    lightboxImg.alt = item.querySelector('img').alt;
    lightbox.classList.add('open');
  });
  document.getElementById('lightboxClose').addEventListener('click', () => lightbox.classList.remove('open'));
  lightbox.addEventListener('click', e => { if (e.target === lightbox) lightbox.classList.remove('open'); });

  const serviceSelect = document.getElementById('serviceSelect');
  let selectedService = null;
  SERVICES.forEach(s => {
    serviceSelect.insertAdjacentHTML('beforeend', `
      <label class="service-opt" data-id="${s.id}">
        <input type="radio" name="service" value="${s.id}">
        <strong>${s.name}</strong>
        <span>${s.duration} min</span>
      </label>`);
  });
  serviceSelect.querySelectorAll('.service-opt').forEach(opt => {
    opt.addEventListener('click', () => {
      serviceSelect.querySelectorAll('.service-opt').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      opt.querySelector('input').checked = true;
      selectedService = SERVICES.find(s => s.id === opt.dataset.id);
    });
  });

  let locationType = 'domicilio';
  const locationSelect = document.getElementById('locationSelect');
  const homeAddressFields = document.getElementById('homeAddressFields');
  const shopLocation = document.getElementById('shopLocation');
  const addressInputs = ['address', 'neighborhood', 'municipio'].map(id => document.getElementById(id));
  locationSelect.addEventListener('click', e => {
    const button = e.target.closest('[data-location]');
    if (!button) return;
    locationType = button.dataset.location;
    locationSelect.querySelectorAll('.location-opt').forEach(option => {
      const selected = option === button;
      option.classList.toggle('selected', selected);
      option.setAttribute('aria-pressed', String(selected));
    });
    const isHome = locationType === 'domicilio';
    homeAddressFields.hidden = !isHome;
    shopLocation.hidden = isHome;
    addressInputs.forEach(input => { input.required = isHome; });
  });

  const dateField = document.getElementById('dateField');
  const today = new Date();
  const localDateKey = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  dateField.min = localDateKey(today);
  const maxDate = new Date(today);
  maxDate.setDate(maxDate.getDate() + 30);
  dateField.max = localDateKey(maxDate);

  const slotsGrid = document.getElementById('slotsGrid');
  const slotsNote = document.getElementById('slotsNote');
  let availabilityRequest = 0;
  let selectedSlot = null;

  async function renderSlots() {
    const requestId = ++availabilityRequest;
    const selectedDate = dateField.value;
    slotsGrid.innerHTML = '';
    slotsNote.textContent = 'Consultando horarios disponibles…';
    selectedSlot = null;
    if (!selectedDate) {
      slotsNote.textContent = 'Selecciona una fecha para ver horarios disponibles.';
      return;
    }
    const day = new Date(selectedDate + 'T12:00:00').getDay();
    const isSunday = day === 0;
    const isSaturday = day === 6;
    const endHour = isSunday ? 15 : (isSaturday ? 18 : BUSINESS.slotEnd);
    const startHour = isSunday ? 10 : BUSINESS.slotStart;

    let taken = [];
    try {
      const response = await fetch(`/api/availability?date=${encodeURIComponent(selectedDate)}`);
      if (!response.ok) throw new Error('Sin API');
      const availability = await response.json();
      if (requestId !== availabilityRequest) return;
      taken = availability.busyHours || [];
    } catch {
      if (requestId !== availabilityRequest) return;
      const localBookings = JSON.parse(localStorage.getItem('wg_bookings') || '[]');
      taken = localBookings.filter(b => b.date === selectedDate).map(b => b.hour);
    }

    const now = new Date();
    const isToday = selectedDate === localDateKey(today);

    for (let h = startHour; h < endHour; h++) {
      const label = `${h % 12 === 0 ? 12 : h % 12}:00 ${h < 12 ? 'a.m.' : 'p.m.'}`;
      const isPast = isToday && h <= now.getHours();
      const isTaken = taken.includes(h);
      const disabled = isPast || isTaken;
      slotsGrid.insertAdjacentHTML('beforeend', `
        <button type="button" class="slot-btn ${disabled ? 'disabled' : ''}" data-hour="${h}" ${disabled ? 'disabled' : ''}>${label}</button>`);
    }
    slotsNote.textContent = 'Horarios sujetos a disponibilidad y tiempo de desplazamiento.';
  }
  dateField.addEventListener('change', renderSlots);

  slotsGrid.addEventListener('click', e => {
    const btn = e.target.closest('.slot-btn');
    if (!btn || btn.disabled) return;
    slotsGrid.querySelectorAll('.slot-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    selectedSlot = { hour: parseInt(btn.dataset.hour), label: btn.textContent };
  });

  const form = document.getElementById('bookingForm');
  const formFields = document.getElementById('formFields');
  const formSuccess = document.getElementById('formSuccess');

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!selectedService) { alert('Por favor selecciona un servicio.'); return; }
    if (!selectedSlot) { alert('Por favor selecciona un horario disponible.'); return; }
    if (!form.reportValidity()) return;
    const whatsappWindow = window.open('about:blank', '_blank');

    const data = {
      name: document.getElementById('fullName').value,
      phone: document.getElementById('phone').value,
      email: document.getElementById('emailField').value,
      locationType,
      address: locationType === 'domicilio' ? document.getElementById('address').value : BUSINESS.shopAddress,
      neighborhood: locationType === 'domicilio' ? document.getElementById('neighborhood').value : 'Dubai Style',
      municipio: locationType === 'domicilio' ? municipioSelect.value : 'Armenia',
      reference: document.getElementById('reference').value,
      date: dateField.value
    };

    const dateObj = new Date(data.date + 'T00:00:00');
    const dateFormatted = dateObj.toLocaleDateString('es-CO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    const message = `Hola, quiero *confirmar una cita* de barbería:

*Servicio:* ${selectedService.name}
*Modalidad:* ${locationType === 'domicilio' ? 'A domicilio' : 'En barbería Dubai Style'}
*Fecha:* ${dateFormatted}
*Hora:* ${selectedSlot.label}

*Cliente:* ${data.name}
*Teléfono:* ${data.phone}
*Correo:* ${data.email}

*Dirección:* ${data.address}
*Barrio/Sector:* ${data.neighborhood}
*Municipio:* ${data.municipio}
*Referencia:* ${data.reference || 'N/A'}`;

    const submitButton = form.querySelector('button[type=submit]');
    submitButton.disabled = true;
    submitButton.textContent = 'Guardando cita…';

    let saved;
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, serviceId: selectedService.id, hour: selectedSlot.hour })
      });
      if (!response.ok) {
        if (response.status === 409) {
          const result = await response.json();
          throw new Error(result.error || 'Ese horario acaba de ser ocupado.');
        }
        throw new Error('FALLBACK_LOCAL');
      }
      saved = await response.json();
    } catch (error) {
      if (error.message !== 'FALLBACK_LOCAL' && error.message !== 'Failed to fetch') {
        if (whatsappWindow) whatsappWindow.close();
        alert(error.message);
        submitButton.disabled = false;
        submitButton.textContent = 'Confirmar reserva por WhatsApp';
        await renderSlots();
        return;
      }
      const localBookings = JSON.parse(localStorage.getItem('wg_bookings') || '[]');
      saved = { id: Date.now(), date: data.date, hour: selectedSlot.hour };
      localBookings.push(saved);
      localStorage.setItem('wg_bookings', JSON.stringify(localBookings));
    }

    submitButton.disabled = false;
    submitButton.textContent = 'Confirmar reserva por WhatsApp';
    if (whatsappWindow) whatsappWindow.location.href = `${waBase}?text=${encodeURIComponent(message)}`;

    const startTimeISO = `${data.date}T${String(selectedSlot.hour).padStart(2, '0')}:00:00-05:00`;
    const endDateObj = new Date(new Date(startTimeISO).getTime() + selectedService.duration * 60000);
    const endHour = String(endDateObj.getHours()).padStart(2, '0');
    const endMin = String(endDateObj.getMinutes()).padStart(2, '0');
    const endTimeISO = `${data.date}T${endHour}:${endMin}:00-05:00`;

    const bookingData = {
      id: saved?.id || Date.now(),
      service: selectedService.name,
      clientName: data.name,
      phone: data.phone,
      locationType: data.locationType,
      address: data.address,
      neighborhood: data.neighborhood,
      municipio: data.municipio,
      reference: data.reference,
      startTime: startTimeISO,
      endTime: endTimeISO
    };

    if (window.CalendarHelper) {
      CalendarHelper.bindCalendarButtons(bookingData);
    }

    formFields.style.display = 'none';
    formSuccess.classList.add('show');
    renderSlots();
  });

  document.getElementById('newBookingBtn').addEventListener('click', () => {
    form.reset();
    locationType = 'domicilio';
    locationSelect.querySelectorAll('.location-opt').forEach((option, index) => { const selected = index === 0; option.classList.toggle('selected', selected); option.setAttribute('aria-pressed', String(selected)); });
    homeAddressFields.hidden = false; shopLocation.hidden = true; addressInputs.forEach(input => { input.required = true; });
    selectedService = null;
    selectedSlot = null;
    serviceSelect.querySelectorAll('.service-opt').forEach(o => o.classList.remove('selected'));
    slotsGrid.innerHTML = '';
    slotsNote.textContent = 'Selecciona una fecha para ver horarios disponibles.';
    formSuccess.classList.remove('show');
    formFields.style.display = 'block';
  });

  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    nav.style.background = window.scrollY > 40 ? 'rgba(11,11,12,0.92)' : 'rgba(11,11,12,0.75)';
  });

  const revealEls = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => io.observe(el));

});