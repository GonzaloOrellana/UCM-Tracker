export interface PrepMilestone {
  id: string;
  productionId: string;
  additionalProductionId?: string;
  title: string;
  year: string;
  whyItMatters: string;
  posterUrl?: string;
  isUpcoming?: boolean;
}

export interface QuickRecapItem {
  id: string;
  productionId: string;
  title: string;
  year: string;
  keyTakeaway: string;
  /** Versión corta del rediseño (Figma · "No hace falta volver a verlas") */
  shortTitle?: string;
  shortTakeaway?: string;
  posterUrl?: string;
}

// Curation: Imprescindibles ordenadas para estar preparado para Avengers: Doomsday
export const PREP_MILESTONES: PrepMilestone[] = [
  {
    id: 'prep-x-men-1-2',
    productionId: 'x-men-2000',
    additionalProductionId: 'x-men-2-2003',
    title: 'X-Men 1 y 2',
    year: '2000 — 2003',
    whyItMatters:
      'Recomendadas por la importancia de la pérdida de personajes y la dinámica entre el Profesor X y Magneto.',
    posterUrl:
      'https://m.media-amazon.com/images/M/MV5BNzNjZjQwOTAtNWQ3NC00MmJlLThlZDEtZmUyMWQ3NmE4Y2Y5XkEyXkFqcGc@._V1_.jpg',
  },
  {
    id: 'prep-avengers-endgame',
    productionId: 'avengers-endgame-23',
    title: 'Vengadores: Endgame',
    year: '2019',
    whyItMatters:
      'Fundamental para entender las consecuencias narrativas tras la partida de Tony Stark y Steve Rogers.',
  },
  {
    id: 'prep-spider-man-no-way-home',
    productionId: 'spider-man-no-way-home-33',
    title: 'Spider-Man: Sin camino a casa',
    year: '2021',
    whyItMatters:
      'Se produce la primera gran colisión de universos dentro del UCM, dejando posibles consecuencias para Doomsday.',
  },
  {
    id: 'prep-wakanda-forever',
    productionId: 'black-panther-wakanda-forever-38',
    title: 'Black Panther: Wakanda Forever',
    year: '2022',
    whyItMatters:
      'Establece el estado actual de Wakanda y su tensa relación con Namor.',
  },
  {
    id: 'prep-doctor-strange-mom',
    productionId: 'doctor-strange-2-34',
    title: 'Doctor Strange en el multiverso de la locura',
    year: '2022',
    whyItMatters:
      'Vital para comprender cómo funcionan las incursiones en el multiverso y el destino de Clea.',
  },
  {
    id: 'prep-fantastic-four',
    productionId: 'fantastic-four-first-steps-2025',
    title: 'Los 4 Fantásticos: Primeros Pasos',
    year: '2025',
    whyItMatters:
      'Útil para refrescar la historia, los poderes y la dinámica de los personajes, además de la aparición de Doctor Doom. Además la escena post-créditos conecta directamente con la película.',
  },
  {
    id: 'prep-loki-s2',
    productionId: 'loki-s2',
    title: 'Loki (Temporada 2)',
    year: '2023',
    whyItMatters:
      'Muy recomendable ver especialmente el final, dado que tendrá una conexión directa con los eventos de Doomsday.',
  },
  {
    id: 'prep-deadpool-wolverine',
    productionId: 'deadpool-wolverine-42',
    title: 'Deadpool & Wolverine',
    year: '2024',
    whyItMatters:
      'Se rumorea que la película iniciaría con estos personajes luchando contra el Spider-Man de Tobey Maguire en el mundo de este Spider-Man.',
  },
  {
    id: 'prep-thunderbolts',
    productionId: 'thunderbolts-44',
    title: 'Thunderbolts*',
    year: '2025',
    whyItMatters:
      'Esencial para conocer a este grupo, que se perfila como los nuevos Vengadores, y entender el rol relevante de Yelena. Ademas la escena post-creditos conecta directamente con la pelicula. Aclaracion importante: esta pelicula se recomienda ver despues haber visto Black Widow, Ant-man 2, Falcon y el soldado del invierno y Hawkeye.',
  },
];

// Curation: Resumen de lo que no necesitas volver a ver (Recap Clave)
export const QUICK_RECAP_ITEMS: QuickRecapItem[] = [
  {
    id: 'recap-shang-chi',
    shortTitle: 'Shang-Chi',
    shortTakeaway: 'Basta con conocer al personaje y el poder de los Diez Anillos, que aparecen en el tráiler.',
    productionId: 'shang-chi-and-the-legend-of-the-ten-rings-30',
    title: 'Shang-Chi y la leyenda de los Diez Anillos',
    year: '2021',
    keyTakeaway:
      'Basta con conocer quién es el personaje y el poder de los Diez Anillos, ya que aparece en el tráiler de Avengers: Doomsday.',
  },
  {
    id: 'recap-thor-love-thunder',
    shortTakeaway: 'Thor adoptó a Love, una niña con poderes vinculados a la Eternidad.',
    productionId: 'thor-love-and-thunder-35',
    title: 'Thor: Love and Thunder',
    year: '2022',
    keyTakeaway:
      'Solo necesitas saber que Thor adoptó a Love, una niña con poderes vinculados a la Eternidad.',
  },
  {
    id: 'recap-the-marvels',
    shortTakeaway: 'Monica Rambeau despierta en otro universo junto a Binary y Bestia.',
    productionId: 'the-marvels-41',
    title: 'The Marvels',
    year: '2023',
    keyTakeaway:
      'Su final y escena post-créditos conectan con el multiverso y los X-Men: Monica Rambeau despierta en un universo paralelo tras cerrar la brecha espacial, encontrándose con Binary (variante de su madre, Maria Rambeau) y el mutante Bestia.',
  },
  {
    id: 'recap-agatha-all-along',
    shortTakeaway: 'Billy es la reencarnación del hijo de Wanda Maximoff.',
    productionId: 'agatha-all-along-2024',
    title: 'Agatha All Along',
    year: '2024',
    keyTakeaway:
      'Solo es relevante saber que Billy es la reencarnación del hijo de Wanda Maximoff.',
  },
  {
    id: 'recap-captain-america-4',
    shortTakeaway: 'Sam Wilson es el nuevo Capitán América.',
    productionId: 'captain-america-brave-new-world-43',
    title: 'Capitán América: Brave New World',
    year: '2025',
    keyTakeaway:
      'Basta saber que Sam Wilson es el nuevo Capitán América.',
  },
  {
    id: 'recap-vision-quest',
    shortTakeaway: 'Doom desentierra a Wanda en la escena post-créditos.',
    productionId: 'up-vision-quest',
    title: 'Vision Quest',
    year: '2026',
    keyTakeaway:
      'En la escena post creditos vemos como Dr Doom desentierra a Wanda y dice: "Despierta bruja escarlata, tus poderes van a ser mios"',
  },
];

/** Reparto de Avengers: Doomsday. Fotos en /public/elenco/<id>.webp (Wikimedia Commons). */
export interface CastMember {
  id: string;
  actor: string;
  character: string;
}

export const DOOMSDAY_CAST: CastMember[] = [
  { id: "robert-downey-jr", actor: "Robert Downey Jr.", character: "Doctor Doom" },
  { id: "chris-hemsworth", actor: "Chris Hemsworth", character: "Thor" },
  { id: "chris-evans", actor: "Chris Evans", character: "Steve Rogers" },
  { id: "anthony-mackie", actor: "Anthony Mackie", character: "Capitán América" },
  { id: "pedro-pascal", actor: "Pedro Pascal", character: "Reed Richards" },
  { id: "vanessa-kirby", actor: "Vanessa Kirby", character: "Sue Storm" },
  { id: "joseph-quinn", actor: "Joseph Quinn", character: "Johnny Storm" },
  { id: "ebon-moss-bachrach", actor: "Ebon Moss-Bachrach", character: "Ben Grimm" },
  { id: "tom-hiddleston", actor: "Tom Hiddleston", character: "Loki" },
  { id: "paul-rudd", actor: "Paul Rudd", character: "Ant-Man" },
  { id: "letitia-wright", actor: "Letitia Wright", character: "Black Panther" },
  { id: "winston-duke", actor: "Winston Duke", character: "M'Baku" },
  { id: "tenoch-huerta", actor: "Tenoch Huerta Mejía", character: "Namor" },
  { id: "simu-liu", actor: "Simu Liu", character: "Shang-Chi" },
  { id: "florence-pugh", actor: "Florence Pugh", character: "Yelena Belova" },
  { id: "sebastian-stan", actor: "Sebastian Stan", character: "Bucky Barnes" },
  { id: "david-harbour", actor: "David Harbour", character: "Red Guardian" },
  { id: "wyatt-russell", actor: "Wyatt Russell", character: "U.S. Agent" },
  { id: "hannah-john-kamen", actor: "Hannah John-Kamen", character: "Ghost" },
  { id: "lewis-pullman", actor: "Lewis Pullman", character: "Sentry" },
  { id: "danny-ramirez", actor: "Danny Ramirez", character: "Falcon" },
  { id: "kelsey-grammer", actor: "Kelsey Grammer", character: "Beast" },
  { id: "patrick-stewart", actor: "Patrick Stewart", character: "Profesor X" },
  { id: "ian-mckellen", actor: "Ian McKellen", character: "Magneto" },
  { id: "james-marsden", actor: "James Marsden", character: "Cíclope" },
  { id: "rebecca-romijn", actor: "Rebecca Romijn", character: "Mística" },
  { id: "alan-cumming", actor: "Alan Cumming", character: "Rondador Nocturno" },
  { id: "channing-tatum", actor: "Channing Tatum", character: "Gambito" },
];
