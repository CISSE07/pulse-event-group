export const FORM = {
  reach: ['Email', 'Téléphone', 'WhatsApp'],
  types: ['Mariage', 'Anniversaire', 'Événement d’entreprise', 'Soirée privée', 'Autre'],
  guests: ['Moins de 50', '50 à 150', '150 à 300', 'Plus de 300'],
  durations: ['2 heures', '3 heures', '4 heures', '5 heures ou plus', 'À définir ensemble'],
};

export const LIMITS = {
  type: 64, guests: 64, duration: 64, reach: 20,
  date: 10, date_flexible: 3, place: 200, message: 3000,
  name: 100, email: 254, phone: 32,
};
