document.getElementById("year").textContent = new Date().getFullYear();

const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.getElementById("site-nav");

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  siteNav.classList.toggle("is-open", !isOpen);
});

siteNav.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    siteNav.classList.remove("is-open");
  });
});

const bookingForm = document.getElementById("booking-form");
const bookingDate = document.getElementById("booking-date");
const bookingTime = document.getElementById("booking-time");
const bookingStatus = document.getElementById("booking-status");
const bookingList = document.getElementById("booking-list");
const appointmentsKey = "dondeo_appointments";
const localToday = new Date();
const todayValue = new Date(localToday.getTime() - localToday.getTimezoneOffset() * 60000)
  .toISOString()
  .slice(0, 10);

function readAppointments() {
  const saved = localStorage.getItem(appointmentsKey);
  if (!saved) return [];

  const appointments = JSON.parse(saved);
  if (!Array.isArray(appointments)) {
    throw new Error("Os agendamentos salvos têm um formato inválido.");
  }
  return appointments;
}

function renderAppointments() {
  const appointments = readAppointments();
  bookingList.replaceChildren();

  if (appointments.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "Nenhum agendamento salvo neste navegador.";
    bookingList.append(empty);
    return;
  }

  appointments.slice().reverse().forEach((appointment) => {
    const item = document.createElement("li");
    item.className = "booking-entry";
    const heading = document.createElement("strong");
    const date = new Date(`${appointment.date}T12:00:00`);
    heading.textContent = `Atendimento para: ${appointment.name}`;
    const details = document.createElement("p");
    details.textContent = [
      `Serviço: ${appointment.service}`,
      `Data: ${date.toLocaleDateString("pt-BR")}`,
      `Horário: ${appointment.time}`,
    ].join(" · ");
    const contact = document.createElement("p");
    const phone = String(appointment.phone).replace(/\D/g, "");
    contact.append(`WhatsApp: ${appointment.phone}`);

    if (phone.length >= 8 && phone.length <= 15) {
      const internationalPhone = phone.startsWith("55") ? phone : `55${phone}`;
      const whatsappLink = document.createElement("a");
      whatsappLink.className = "booking-whatsapp-link";
      whatsappLink.href = `https://wa.me/${internationalPhone}`;
      whatsappLink.target = "_blank";
      whatsappLink.rel = "noopener noreferrer";
      whatsappLink.textContent = " · Chamar no WhatsApp";
      contact.append(whatsappLink);
    }

    item.append(heading, details, contact);
    bookingList.append(item);
  });
}

try {
  renderAppointments();
} catch (error) {
  console.error("Não foi possível carregar os agendamentos salvos.", error);
  bookingStatus.textContent = "Não foi possível carregar os agendamentos salvos neste navegador.";
}

bookingDate.min = todayValue;

bookingDate.addEventListener("change", () => {
  const selectedDate = new Date(`${bookingDate.value}T12:00:00`);
  const day = selectedDate.getDay();
  bookingTime.replaceChildren();

  if (!bookingDate.value || day === 0 || day === 1) {
    bookingTime.add(new Option("Barbearia fechada nesta data", ""));
    bookingTime.disabled = true;
    bookingStatus.textContent = bookingDate.value ? "Atendemos de terça a sábado." : "";
    return;
  }

  bookingTime.add(new Option("Selecione um horário", ""));
  const closingHour = day === 6 ? 17 : 20;
  for (let hour = 9; hour < closingHour; hour += 1) {
    const time = `${String(hour).padStart(2, "0")}:00`;
    bookingTime.add(new Option(time, time));
  }
  bookingTime.disabled = false;
  bookingStatus.textContent = "";
});

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(bookingForm);
  const appointment = {
    name: String(formData.get("name")).trim(),
    phone: String(formData.get("phone")).trim(),
    service: String(formData.get("service")),
    date: String(formData.get("date")),
    time: String(formData.get("time")),
  };
  let appointments;

  try {
    appointments = readAppointments();
    appointments.push(appointment);
    localStorage.setItem(appointmentsKey, JSON.stringify(appointments));
    renderAppointments();
  } catch (error) {
    console.error("Não foi possível salvar o agendamento.", error);
    bookingStatus.textContent = "Não foi possível salvar. Verifique se o armazenamento do navegador está habilitado.";
    return;
  }

  bookingStatus.textContent = "Agendamento salvo neste navegador.";
});
