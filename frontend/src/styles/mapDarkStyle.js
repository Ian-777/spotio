const mapDarkStyle = [
  // =========================
  // FONDO GENERAL
  // =========================
  {
    elementType: "geometry",
    stylers: [
      {
        color: "#111116",
      },
    ],
  },

  // =========================
  // TEXTOS
  // =========================
  {
    elementType: "labels.text.fill",
    stylers: [
      {
        color: "#A7A7B3",
      },
    ],
  },

  {
    elementType: "labels.text.stroke",
    stylers: [
      {
        color: "#111116",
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
        color: "#292932",
      },
    ],
  },

  {
    featureType: "road",
    elementType: "geometry.stroke",
    stylers: [
      {
        color: "#18181F",
      },
    ],
  },

  {
    featureType: "road",
    elementType: "labels.text.fill",
    stylers: [
      {
        color: "#777783",
      },
    ],
  },

  // =========================
  // AUTOPISTAS / AVENIDAS
  // =========================
  {
    featureType: "road.highway",
    elementType: "geometry",
    stylers: [
      {
        color: "#34343F",
      },
    ],
  },

  {
    featureType: "road.highway",
    elementType: "geometry.stroke",
    stylers: [
      {
        color: "#202028",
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
        color: "#087F9F",
      },
    ],
  },

  {
    featureType: "water",
    elementType: "labels.text.fill",
    stylers: [
      {
        color: "#72E8FF",
      },
    ],
  },

// =========================
// ZONAS VERDES / PARQUES
// =========================
{
  featureType: "poi.park",
  elementType: "geometry",
  stylers: [
    {
      color: "#174D38",
    },
  ],
},

{
  featureType: "poi.park",
  elementType: "labels.text.fill",
  stylers: [
    {
      color: "#B7F7D2",
    },
  ],
},

{
  featureType: "poi.park",
  elementType: "labels.text.stroke",
  stylers: [
    {
      color: "#10261F",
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
        color: "#17171D",
      },
    ],
  },

  {
    featureType: "poi",
    elementType: "labels.text.fill",
    stylers: [
      {
        color: "#858591",
      },
    ],
  },

  // =========================
  // TRANSIT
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
  // PAISAJE
  // =========================
  {
    featureType: "landscape",
    elementType: "geometry",
    stylers: [
      {
        color: "#111116",
      },
    ],
  },
];

export default mapDarkStyle;