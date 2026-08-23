const mapDarkStyle = [

  // =========================
  // FONDO GENERAL
  // =========================

  {
    elementType: "geometry",
    stylers: [
      {
        color: "#071016",
      },
    ],
  },

  {
    elementType: "labels.text.fill",
    stylers: [
      {
        color: "#A7B1B8",
      },
    ],
  },

  {
    elementType: "labels.text.stroke",
    stylers: [
      {
        color: "#071016",
      },
      {
        weight: 3,
      },
    ],
  },


  // =========================
  // ADMINISTRATIVO
  // =========================

  {
    featureType: "administrative",
    elementType: "geometry",
    stylers: [
      {
        color: "#18252D",
      },
    ],
  },

  {
    featureType: "administrative",
    elementType: "labels.text.fill",
    stylers: [
      {
        color: "#B7C1C8",
      },
    ],
  },


  // =========================
  // EDIFICIOS / NEGOCIOS
  // =========================

  {
    featureType: "poi.business",
    elementType: "geometry",
    stylers: [
      {
        color: "#101B22",
      },
    ],
  },

  {
    featureType: "poi.business",
    elementType: "labels.icon",
    stylers: [
      {
        visibility: "off",
      },
    ],
  },


  // =========================
  // POI GENERALES
  // =========================

  {
    featureType: "poi",
    elementType: "geometry",
    stylers: [
      {
        color: "#102027",
      },
    ],
  },

  {
    featureType: "poi",
    elementType: "labels.text.fill",
    stylers: [
      {
        color: "#8FA3AD",
      },
    ],
  },

  {
    featureType: "poi",
    elementType: "labels.icon",
    stylers: [
      {
        visibility: "off",
      },
    ],
  },


  // =========================
  // PARQUES / ZONAS VERDES
  // =========================

  {
    featureType: "poi.park",
    elementType: "geometry",
    stylers: [
      {
        color: "#103B36",
      },
    ],
  },

  {
    featureType: "poi.park",
    elementType: "labels.text.fill",
    stylers: [
      {
        color: "#51D6B5",
      },
    ],
  },


  // =========================
  // AGUA
  // =========================

  {
    featureType: "water",
    elementType: "geometry",
    stylers: [
      {
        color: "#063E52",
      },
    ],
  },

  {
    featureType: "water",
    elementType: "labels.text.fill",
    stylers: [
      {
        color: "#63E6F2",
      },
    ],
  },


  // =========================
  // CALLES
  // =========================

  {
    featureType: "road",
    elementType: "geometry",
    stylers: [
      {
        color: "#26343D",
      },
    ],
  },

  {
    featureType: "road",
    elementType: "geometry.stroke",
    stylers: [
      {
        color: "#17232A",
      },
    ],
  },

  {
    featureType: "road",
    elementType: "labels.text.fill",
    stylers: [
      {
        color: "#AAB5BC",
      },
    ],
  },


  // =========================
  // AUTOPISTAS / VÍAS PRINCIPALES
  // =========================

  {
    featureType: "road.highway",
    elementType: "geometry",
    stylers: [
      {
        color: "#344752",
      },
    ],
  },

  {
    featureType: "road.highway",
    elementType: "geometry.stroke",
    stylers: [
      {
        color: "#1D2C35",
      },
    ],
  },

  {
    featureType: "road.highway",
    elementType: "labels.text.fill",
    stylers: [
      {
        color: "#D1D9DE",
      },
    ],
  },


  // =========================
  // CALLES LOCALES
  // =========================

  {
    featureType: "road.local",
    elementType: "geometry",
    stylers: [
      {
        color: "#202E36",
      },
    ],
  },


  // =========================
  // TRANSPORTE
  // =========================

  {
    featureType: "transit",
    stylers: [
      {
        visibility: "off",
      },
    ],
  },


  // =========================
  // FRONTERAS
  // =========================

  {
    featureType: "administrative.country",
    elementType: "geometry.stroke",
    stylers: [
      {
        color: "#344752",
      },
    ],
  },

  {
    featureType: "administrative.province",
    elementType: "geometry.stroke",
    stylers: [
      {
        color: "#263740",
      },
    ],
  },

];

export default mapDarkStyle;