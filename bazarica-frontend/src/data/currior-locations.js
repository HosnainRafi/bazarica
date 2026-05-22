const courierData = {
  "Rangpur Division": {
    available: true,
    districts: {
      Dinajpur: { available: true, thanas: ["Dinajpur Sadar", "Birampur", "Nawabganj"] },
      Lalmonirhat: { available: true, thanas: ["Lalmonirhat Sadar", "Aditmari"] },
      Rangpur: { available: true, thanas: ["Rangpur Sadar", "Badarganj", "Mithapukur"] },
      Thakurgaon: { available: true, thanas: ["Thakurgaon Sadar", "Pirganj"] },
    },
  },

  "Rajshahi Division": {
    available: true,
    districts: {
      Bogura: { available: true, thanas: ["Bogura Sadar", "Kahaloo", "Sariakandi"] },
      "Chapai Nawabganj": { available: true, thanas: ["Chapai Nawabganj Sadar", "Shibganj"] },
      Rajshahi: { available: true, thanas: ["Rajshahi Sadar", "Puthia"] },
      Sirajganj: { available: true, thanas: ["Sirajganj Sadar", "Tarash", "Kazipur"] },
    },
  },

  "Sylhet Division": {
    available: true,
    districts: {
      Sylhet: { available: true, thanas: ["Sylhet Sadar", "Beanibazar", "Balaganj", "Zakiganj"] },
    },
  },

  "Mymensingh Division": {
    available: true,
    districts: {
      Mymensingh: { available: true, thanas: ["Mymensingh Sadar", "Muktagachha", "Phulpur"] },
      Netrokona: { available: true, thanas: ["Netrokona Sadar", "Madan"] },
      Sherpur: { available: true, thanas: ["Sherpur Sadar", "Nalitabari"] },
    },
  },

  "Khulna Division": {
    available: true,
    districts: {
      Jashore: { available: true, thanas: ["Jashore Sadar", "Sharsha", "Jhikargachha"] },
      Khulna: {
        available: true,
        thanas: [
          "Aliapur",
          "Batiaghat",
          "Chalna Bazar",
          "Digalia",
          "Dumuria",
          "Khulna Sadar",
        ],
      },
      Kushtia: { available: true, thanas: ["Kushtia Sadar", "Kumarkhali"] },
      Satkhira: { available: true, thanas: ["Satkhira Sadar", "Debhata", "Kalaroa"] },
    },
  },

  "Chattogram Division": {
    available: true,
    districts: {
      Brahmanbaria: { available: true, thanas: ["Sarail"] },
      Chandpur: { available: true, thanas: ["Faridganj", "Matlab", "Chandpur Sadar"] },
      "Chattogram": { available: true, thanas: ["Fatikchhari", "Mirsharai", "Sitakunda"] },
      Cumilla: {
        available: true,
        thanas: [
          "Barura",
          "Brahmanpara",
          "Burichang",
          "Chandina",
          "Davidhar",
          "Lalmai",
          "Muradnagar",
          "Cumilla Sadar",
        ],
      },
      Feni: {
        available: true,
        thanas: ["Chhagalnaia", "Daganbhuiyan", "Pashurampur", "Feni Sadar", "Sonagazi"],
      },
      Noakhali: {
        available: true,
        thanas: ["Noakhali Sadar", "Basurhat", "Begumganj", "Senbag"],
      },
    },
  },

  "Dhaka Division": {
    available: true,
    districts: {
      Dhaka: {
        available: true,
        thanas: ["Dhaka North", "Dhaka South", "Keraniganj"],
      },
      Faridpur: { available: true, thanas: ["Faridpur Sadar", "Alfadanga", "Bhanga", "Boalmari", "Nagarkanda", "Saltha"] },
      Gazipur: { available: true, thanas: ["Gazipur Sadar", "Tongi", "Kaliakair", "Sreepur"] },
      Gopalganj: { available: true, thanas: ["Gopalganj Sadar", "Kotalipara", "Muksudpur"] },
      Kishoreganj: { available: true, thanas: ["Kishoreganj Sadar", "Katiadi", "Nikli", "Bhairab"] },
      Madaripur: { available: true, thanas: ["Madaripur Sadar", "Kalkini", "Rajoir"] },
      Manikganj: {
        available: true,
        thanas: ["Shibloya", "Singair", "Manikganj Sadar"],
      },
      Munshiganj: {
        available: true,
        thanas: ["Gajaria", "Lohajong", "Munshiganj Sadar"],
      },
      Narayanganj: { available: true, thanas: ["Narayanganj Sadar", "Rupganj", "Araihazar", "Sonargaon"] },
      Narsingdi: { available: true, thanas: ["Narsingdi Sadar", "Raipura", "Shibpur", "Palash"] },
      Nawabganj: { available: true, thanas: ["Nawabganj"] },
      Savar: { available: true, thanas: ["Savar"] },
      Shariatpur: { available: true, thanas: ["Naria", "Shariatpur Sadar"] },
      Tangail: { available: true, thanas: ["Tangail Sadar", "Madhupur", "Bhuapur", "Gopalpur", "Mirzapur", "Sakhipur"] },
    },
  },
};

export default courierData;
