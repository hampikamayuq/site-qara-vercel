export const clinicContact = Object.freeze({
  whatsappNumber: "5521992189718",
  whatsappUrl: "https://wa.me/5521992189718",
  whatsappFloatingUrl: "https://wa.me/5521992189718?text=Ol%C3%A1+conheci+o+trabalho+da+Clinica+pela+p%C3%A1gina+e+gostaria+de+agendar+uma+consulta.",
  telephone: "+55-21-99218-9718",
  telephoneHref: "tel:+5521992189718",
  email: "contato@clinicaqara.com.br",
  emailHref: "mailto:contato@clinicaqara.com.br",
  mapsUrl: "https://maps.app.goo.gl/uRAQvNVj4cGekVDB9",
  mapsEmbedUrl: "https://www.google.com/maps?q=Cl%C3%ADnica%20QARA%2C%20Rua%20Santa%20Clara%2050%2C%20Copacabana%2C%20Rio%20de%20Janeiro&z=17&output=embed",
  doctoraliaUrl: "https://www.doctoralia.com.br/clinicas/clinica-qara-2",
  instagramUrl: "https://instagram.com/qaraclinica",
});

export function whatsappHref(message: string): string {
  return `${clinicContact.whatsappUrl}?text=${encodeURIComponent(message)}`;
}

export function whatsappApiHref(message: string): string {
  return `https://api.whatsapp.com/send?phone=${clinicContact.whatsappNumber}&text=${encodeURIComponent(message)}`;
}

export const appointmentLinks = Object.freeze({
  home: clinicContact.whatsappFloatingUrl,
  english: whatsappHref("Hello! I would like to book an in-person appointment at Clínica QARA in Copacabana, in English."),
  diego: whatsappApiHref("Olá, tudo bem? Gostaria de agendar uma consulta com o Dr. Diego Galvez"),
  cabeloFabricio: whatsappApiHref("Olá, tudo bem? Gostaria de agendar uma consulta de cabelo com o Dr. Fabrício de Andrade"),
  miguel: whatsappApiHref("Olá, tudo bem? Gostaria de agendar uma consulta com o Dr. Miguel Ceccarelli"),
  manuelaDermatiteAtopica: whatsappApiHref("Olá, tudo bem? Gostaria de agendar uma consulta de dermatite atópica com a Dra. Manuela Pedretti Cabral"),
  manuelaPsoriase: whatsappApiHref("Olá, tudo bem? Gostaria de agendar uma consulta de psoríase com a Dra. Manuela Pedretti Cabral"),
  manuelaHidrosadenite: whatsappApiHref("Olá, tudo bem? Gostaria de agendar uma consulta de hidrosadenite com a Dra. Manuela Pedretti Cabral"),
  manuela: whatsappApiHref("Olá, tudo bem? Gostaria de agendar uma consulta com a Dra. Manuela Pedretti Cabral"),
  manuelaVitiligo: whatsappApiHref("Olá, tudo bem? Gostaria de agendar uma consulta de vitiligo com a Dra. Manuela Pedretti Cabral"),
  dermatopediatria: whatsappApiHref("Olá, tudo bem? Gostaria de agendar uma consulta de dermatopediatria"),
  diegoAcne: whatsappApiHref("Olá, tudo bem? Gostaria de agendar uma consulta de acne com o Dr. Diego Galvez"),
  diegoMelasma: whatsappApiHref("Olá, tudo bem? Gostaria de agendar uma consulta de melasma com o Dr. Diego Galvez"),
  diegoRosacea: whatsappApiHref("Olá, tudo bem? Gostaria de agendar uma consulta de rosácea com o Dr. Diego Galvez"),
  diegoTransplante: whatsappApiHref("Olá, tudo bem? Gostaria de agendar uma avaliação de transplante capilar com o Dr. Diego Galvez"),
  diegoToxina: whatsappApiHref("Olá, tudo bem? Gostaria de agendar uma avaliação de toxina botulínica com o Dr. Diego Galvez"),
  diegoPreenchimento: whatsappApiHref("Olá, tudo bem? Gostaria de agendar uma avaliação de preenchimento com o Dr. Diego Galvez"),
  diegoPintas: whatsappApiHref("Olá, tudo bem? Gostaria de agendar uma consulta de avaliação de pintas com o Dr. Diego Galvez"),
  diegoCicatrizes: whatsappApiHref("Olá, tudo bem? Gostaria de agendar uma consulta de cicatrizes de acne com o Dr. Diego Galvez"),
  diegoBlefaroplastia: whatsappApiHref("Olá, tudo bem? Gostaria de agendar uma avaliação de blefaroplastia com o Dr. Diego Galvez"),
  diegoGestante: whatsappApiHref("Olá, tudo bem? Gostaria de agendar uma consulta de dermatologia da gestante com o Dr. Diego Galvez"),
  diegoGeriatrica: whatsappApiHref("Olá, tudo bem? Gostaria de agendar uma consulta de dermatologia geriátrica com o Dr. Diego Galvez"),
  miguelMicoseUnha: whatsappApiHref("Olá, tudo bem? Gostaria de agendar uma consulta de micose de unha com o Dr. Miguel Ceccarelli"),
  miguelUnhaEncravada: whatsappApiHref("Olá, tudo bem? Gostaria de agendar uma consulta de unha encravada com o Dr. Miguel Ceccarelli"),
});

// Fonte única do link de agendamento por página. Toda página de especialidade
// nomeia o profissional (e a condição, quando faz sentido); qualquer outra
// página cai na mensagem acolhedora do botão flutuante (appointmentLinks.home).
// Usada pelo botão flutuante, pelo "Agendar" do header e pelos CTAs das páginas,
// para que todos os botões de agendar de uma página levem a mesma mensagem.
const appointmentByPath: Record<string, string> = {
  "/en": appointmentLinks.english,
  "/dermatologia-clinica": appointmentLinks.diego,
  "/cirurgia-dermatologica": appointmentLinks.diego,
  "/cancer-de-pele": appointmentLinks.diego,
  "/cirurgia-controle-de-margens": appointmentLinks.diego,
  "/biopsia": appointmentLinks.diego,
  "/cabelo": appointmentLinks.cabeloFabricio,
  "/unhas": appointmentLinks.miguel,
  "/dermatologia-estetica": appointmentLinks.diego,
  "/doencas-inflamatorias": appointmentLinks.manuela,
  "/psoriase": appointmentLinks.manuelaPsoriase,
  "/hidradenite": appointmentLinks.manuelaHidrosadenite,
  "/vitiligo": appointmentLinks.manuelaVitiligo,
  "/dermatite-atopica": appointmentLinks.manuelaDermatiteAtopica,
  "/dermatopediatria": appointmentLinks.dermatopediatria,
  "/acne": appointmentLinks.diegoAcne,
  "/melasma": appointmentLinks.diegoMelasma,
  "/rosacea": appointmentLinks.diegoRosacea,
  "/transplante-capilar": appointmentLinks.diegoTransplante,
  "/toxina-botulinica": appointmentLinks.diegoToxina,
  "/preenchimento": appointmentLinks.diegoPreenchimento,
  "/avaliacao-de-pintas": appointmentLinks.diegoPintas,
  "/micose-de-unha": appointmentLinks.miguelMicoseUnha,
  "/unha-encravada": appointmentLinks.miguelUnhaEncravada,
  "/queda-de-cabelo": appointmentLinks.cabeloFabricio,
  "/cicatrizes-de-acne": appointmentLinks.diegoCicatrizes,
  "/blefaroplastia": appointmentLinks.diegoBlefaroplastia,
  "/dermatologia-da-gestante": appointmentLinks.diegoGestante,
  "/dermatologia-geriatrica": appointmentLinks.diegoGeriatrica,
};

export function appointmentHrefForPath(path?: string): string {
  return (path && appointmentByPath[path]) ?? appointmentLinks.home;
}
