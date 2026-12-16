(() => {
  const sources = {
    saule: ['NC State Extension', 'https://plants.ces.ncsu.edu/plants/salix-babylonica/'],
    lotus: ['NC State Extension', 'https://plants.ces.ncsu.edu/plants/nelumbo-nucifera/'],
    attrape: ['NC State Extension', 'https://plants.ces.ncsu.edu/plants/dionaea-muscipula/'],
    foret: ['National Park Service', 'https://www.nps.gov/seki/learn/nature/sherman.htm'],
    pieuvre: ['Natural History Museum, Londres', 'https://www.nhm.ac.uk/discover/octopuses-keep-surprising-us-here-are-eight-examples-how.html'],
    musique: ['Smithsonian Institution', 'https://humanorigins.si.edu/evidence/behavior/art-music/musical-instruments'],
    orbite: ['NASA', 'https://www.nasa.gov/exploration-research-and-technology/growing-plants-in-space/'],
    vol: ['NASA', 'https://www.nasa.gov/humans-in-space/the-human-body-in-space/'],
    terre: ['NASA', 'https://science.nasa.gov/earth/facts/']
  };
  const notes = [
    ['Botanique', 'Le saule et Babylone', 'Carl von Linné a baptisé le saule pleureur Salix babylonica. Il le croyait originaire de l’ancienne Babylone. L’arbre venait en fait d’Asie de l’Est.', 'saule'],
    ['Au bord de l’eau', 'Trois matins de lotus', 'Une fleur de lotus sacré s’ouvre le matin et se referme à la tombée du jour. Elle répète ce geste pendant environ trois jours.', 'lotus'],
    ['Histoire humaine', 'Les premières mélodies', 'On ignore quand les humains ont commencé à chanter. Les instruments retrouvés par les archéologues nous disent déjà qu’on jouait de la musique il y a au moins 35 000 ans.', 'musique'],
    ['Vie marine', 'Un abri en deux morceaux', 'En Indonésie, des chercheurs ont vu des poulpes veinés ramasser des demi-coques de noix de coco. Ils les ont transportées sur le fond marin, puis assemblées pour s’abriter.', 'pieuvre'],
    ['Botanique', 'La feuille qui mord', 'Le piège de la dionée attrape-mouche est une feuille repliée. Sur sa face intérieure, six petits poils sensibles détectent le passage d’une proie.', 'attrape'],
    ['Jardin en orbite', 'Un bouquet en apesanteur', 'Des zinnias ont fleuri à bord de la Station spatiale internationale. L’astronaute Scott Kelly en a cueilli un bouquet et l’a photographié flottant devant la Terre.', 'orbite'],
    ['Forêt', 'Le volume d’un géant', 'En Californie, le tronc du séquoia géant General Sherman occupe à lui seul près de 1 487 mètres cubes. C’est le plus gros arbre du monde si l’on compare le volume des troncs.', 'foret'],
    ['Vie marine', 'Du cuivre dans le sang', 'Le poulpe a trois cœurs. Son sang prend une couleur bleue quand il se charge en oxygène, grâce au cuivre contenu dans une protéine appelée hémocyanine.', 'pieuvre'],
    ['Saisons', 'Le printemps du saule', 'Parmi les arbres qui perdent leurs feuilles, le saule pleureur est l’un des premiers à verdir au printemps et l’un des derniers à se dégarnir en automne.', 'saule'],
    ['Géographie', 'La montagne sous la mer', 'À Hawaï, le Mauna Kea dépasse l’Everest si on mesure chaque montagne depuis sa base. Une grande partie du volcan se cache sous le Pacifique.', 'terre'],
    ['Corps humain', 'La vue en orbite', 'En microgravité, les liquides du corps se déplacent vers la tête. Ce changement peut exercer une pression sur les yeux et troubler la vue des astronautes.', 'vol'],
    ['Botanique', 'Une plante des Carolines', 'La dionée attrape-mouche est cultivée dans le monde entier. Son aire d’origine tient sur une petite portion de la côte est des États-Unis, à cheval sur les deux Carolines.', 'attrape'],
    ['Jardin en orbite', 'Un potager de cabine', 'Dans la Station spatiale internationale, le potager Veggie a la taille d’un bagage cabine. Il accueille généralement six plantes, chacune dans son propre coussin de culture.', 'orbite'],
    ['Au bord de l’eau', 'Le saule et le vice-roi', 'Le vice-roi est un papillon d’Amérique du Nord. Au stade de chenille, il peut se nourrir des feuilles du saule pleureur.', 'saule'],
    ['Planète', 'Une planète d’eau', 'Les océans couvrent environ 71 % de la surface de la Terre. Leur profondeur moyenne est proche de 3,6 kilomètres.', 'terre']
  ];

  const journal = document.querySelector('#journal');
  const previous = document.querySelector('#previous');
  const history = [0];
  let cursor = 0;
  let remaining = notes.map((_, i) => i).slice(1);

  function showNote() {
    const [theme, title, story, ref] = notes[history[cursor]];
    const [name, url] = sources[ref];
    journal.querySelector('#category').textContent = theme;
    journal.querySelector('h2').textContent = title;
    journal.querySelector('#story').textContent = story;
    const link = journal.querySelector('a');
    link.href = url;
    link.textContent = 'Source · ' + name;
    previous.disabled = cursor === 0;
  }

  previous.onclick = () => {
    cursor--;
    showNote();
  };
  document.querySelector('#another').onclick = () => {
    if (cursor === history.length - 1) {
      if (!remaining.length) remaining = notes.map((_, i) => i);
      let pick;
      do {
        pick = Math.floor(Math.random() * remaining.length);
      } while (remaining[pick] === history[cursor]);
      history.push(remaining.splice(pick, 1)[0]);
    }
    cursor++;
    showNote();
  };
  document.querySelector('[data-go="read"]').onclick = () => {
    showNote();
    journal.showModal();
  };
})();
