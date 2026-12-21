// =============================================================================
// JARINGAN KERETA (LRT Jabodebek, LRT Jakarta, MRT, KRL)
// Sumber: data v2.2 milik proyek (js/router_engine.js). Koordinat stasiun bersifat PERKIRAAN
// (coordsVerified:false) - sebaiknya diverifikasi/diganti dari data resmi atau OpenStreetMap.
// Gaya badge (spesifikasi): outline tebal 3px sesuai warna lintas, isi putih, TEKS HITAM.
// 'ticker' = kode resmi singkat yang dipakai di running text PIDS (mis. B, M, CB, BK).
// Lintas KRL: urutan stasiun & koordinat dari Open-KRL (CC-BY 4.0) + OpenStreetMap (ODbL), lihat v2/build_krl_openkrl.py.
// Tarif = estimasi (fareBase + farePerKm * km), BUKAN tarif resmi.
// =============================================================================
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(); else root.TJ_RAIL = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  const LINES = [
 {
  "id": "LRT_S",
  "agency": "LRTJ",
  "code": "S",
  "ticker": "S",
  "name": "LRT Jakarta",
  "mode": "lrtj",
  "icon": "LRT_Jakarta",
  "color": "#F37021",
  "textColor": "#000000",
  "outlinePx": 3,
  "speedKmh": 35,
  "headwayMin": 12,
  "fareBase": 5000,
  "farePerKm": 0,
  "stations": [
   {
    "id": "LRTJ_MGI",
    "name": "Stasiun LRT Manggarai",
    "lat": -6.20863,
    "lng": 106.84562,
    "transferLinks": [
     {
      "id": "KRL_MGR",
      "walkM": 480,
      "min": 6.0,
      "integrated": true,
      "note": "Integrasi Stasiun KRL Manggarai"
     },
     {
      "id": "B08301P",
      "walkM": 180,
      "min": 3.0,
      "integrated": true,
      "note": "Halte Manggarai Temporer 1"
     },
     {
      "id": "B08302P",
      "walkM": 235,
      "min": 3.5,
      "integrated": true,
      "note": "Halte Manggarai Temporer 2"
     }
    ]
   },
   {
    "id": "LRTJ_PKA",
    "name": "Stasiun LRT Pramuka",
    "lat": -6.19201,
    "lng": 106.87073,
    "transferLinks": [
     {
      "id": "H00182P",
      "walkM": 239,
      "min": 3.5,
      "integrated": true,
      "note": "Halte Pramuka Sari terdekat"
     }
    ]
   },
   {
    "id": "LRTJ_RWM",
    "name": "Stasiun LRT Rawamangun",
    "lat": -6.19315,
    "lng": 106.88257,
    "transferLinks": [
     {
      "id": "H00230P",
      "walkM": 120,
      "min": 2.0,
      "integrated": true,
      "note": "Terintegrasi langsung Halte Kayu Jati"
     },
     {
      "id": "H00254P",
      "walkM": 249,
      "min": 4.0,
      "integrated": false,
      "note": "Halte Rawamangun terdekat"
     }
    ]
   },
   {
    "id": "LRTJ_VLD",
    "name": "Stasiun LRT Velodrome (Rawamangun)",
    "lat": -6.19307,
    "lng": 106.89117
   },
   {
    "id": "LRTJ_EQS",
    "name": "Stasiun LRT Equestrian (Pacuan Kuda)",
    "lat": -6.18221,
    "lng": 106.89150
   },
   {
    "id": "LRTJ_PLM",
    "name": "Stasiun LRT Pulomas",
    "lat": -6.17656,
    "lng": 106.89394
   },
   {
    "id": "LRTJ_BVS",
    "name": "Stasiun LRT Boulevard Selatan",
    "lat": -6.16874,
    "lng": 106.90018
   },
   {
    "id": "LRTJ_BVU",
    "name": "Stasiun LRT Boulevard Utara (Summarecon Mall)",
    "lat": -6.15999,
    "lng": 106.90563
   },
   {
    "id": "LRTJ_PGD",
    "name": "Stasiun LRT Pegangsaan Dua (Kelapa Gading)",
    "lat": -6.15533,
    "lng": 106.91450
   }
  ],
  "plannedStations": [
   {
    "id": "LRTJ_PKM",
    "name": "Stasiun LRT Proklamasi",
    "lat": -6.20208,
    "lng": 106.85024,
    "status": "planned",
    "note": "Belum dibuka (Ls. di jadwal 20 Nov 2026); dekat Masjid Jami Matraman, Simpang Matraman 2, Tugu Proklamasi"
   },
   {
    "id": "LRTJ_MAT",
    "name": "Stasiun LRT Matraman",
    "lat": -6.19506,
    "lng": 106.86002,
    "status": "planned",
    "note": "Belum dibuka (Ls. di jadwal 20 Nov 2026); dekat Halte Pasar Genjing, Jln. Pramuka 1 & 3, Ps. Pramuka"
   }
  ]
 },
 {
  "id": "LRT_CB",
  "agency": "LRTJBDK",
  "code": "CB",
  "ticker": "CB",
  "name": "LRT Jabodebek Lin Cibubur",
  "mode": "lrt",
  "icon": "LRT_Jabodebek",
  "color": "#00A3E0",
  "textColor": "#000000",
  "outlinePx": 3,
  "speedKmh": 32,
  "headwayMin": 10,
  "fareBase": 5000,
  "farePerKm": 700,
  "stations": [
   {
    "id": "LRT_DUK",
    "name": "Stasiun LRT Dukuh Atas",
    "lat": -6.2057,
    "lng": 106.8222
   },
   {
    "id": "LRT_STB",
    "name": "Stasiun LRT Setiabudi",
    "lat": -6.2114,
    "lng": 106.8285
   },
   {
    "id": "LRT_RSN",
    "name": "Stasiun LRT Rasuna Said",
    "lat": -6.2216,
    "lng": 106.8322
   },
   {
    "id": "LRT_KNG",
    "name": "Stasiun LRT Kuningan",
    "lat": -6.2345,
    "lng": 106.8341
   },
   {
    "id": "LRT_PCR",
    "name": "Stasiun LRT Pancoran",
    "lat": -6.2425,
    "lng": 106.841
   },
   {
    "id": "LRT_CKK",
    "name": "Stasiun LRT Cikoko",
    "lat": -6.2432,
    "lng": 106.8581
   },
   {
    "id": "LRT_CLW",
    "name": "Stasiun LRT Ciliwung",
    "lat": -6.2449,
    "lng": 106.8645
   },
   {
    "id": "LRT_CWG",
    "name": "Stasiun LRT Cawang",
    "lat": -6.2483,
    "lng": 106.872
   },
   {
    "id": "LRT_TMI",
    "name": "Stasiun LRT TMII",
    "lat": -6.2891,
    "lng": 106.8778
   },
   {
    "id": "LRT_KPR",
    "name": "Stasiun LRT Kampung Rambutan",
    "lat": -6.309,
    "lng": 106.8815
   },
   {
    "id": "LRT_CRC",
    "name": "Stasiun LRT Ciracas",
    "lat": -6.335,
    "lng": 106.8795
   },
   {
    "id": "LRT_HJM",
    "name": "Stasiun LRT Harjamukti",
    "lat": -6.3712,
    "lng": 106.892
   }
  ]
 },
 {
  "id": "LRT_BK",
  "agency": "LRTJBDK",
  "code": "BK",
  "ticker": "BK",
  "name": "LRT Jabodebek Lin Bekasi",
  "mode": "lrt",
  "icon": "LRT_Jabodebek",
  "color": "#00A99D",
  "textColor": "#000000",
  "outlinePx": 3,
  "speedKmh": 32,
  "headwayMin": 10,
  "fareBase": 5000,
  "farePerKm": 700,
  "stations": [
   {
    "id": "LRT_DUK",
    "name": "Stasiun LRT Dukuh Atas",
    "lat": -6.2057,
    "lng": 106.8222
   },
   {
    "id": "LRT_STB",
    "name": "Stasiun LRT Setiabudi",
    "lat": -6.2114,
    "lng": 106.8285
   },
   {
    "id": "LRT_RSN",
    "name": "Stasiun LRT Rasuna Said",
    "lat": -6.2216,
    "lng": 106.8322
   },
   {
    "id": "LRT_KNG",
    "name": "Stasiun LRT Kuningan",
    "lat": -6.2345,
    "lng": 106.8341
   },
   {
    "id": "LRT_PCR",
    "name": "Stasiun LRT Pancoran",
    "lat": -6.2425,
    "lng": 106.841
   },
   {
    "id": "LRT_CKK",
    "name": "Stasiun LRT Cikoko",
    "lat": -6.2432,
    "lng": 106.8581
   },
   {
    "id": "LRT_CLW",
    "name": "Stasiun LRT Ciliwung",
    "lat": -6.2449,
    "lng": 106.8645
   },
   {
    "id": "LRT_CWG",
    "name": "Stasiun LRT Cawang",
    "lat": -6.2483,
    "lng": 106.872
   },
   {
    "id": "LRT_HLM",
    "name": "Stasiun LRT Halim",
    "lat": -6.2458,
    "lng": 106.8895
   },
   {
    "id": "LRT_JTB",
    "name": "Stasiun LRT Jatibening Baru",
    "lat": -6.257,
    "lng": 106.936
   },
   {
    "id": "LRT_CK1",
    "name": "Stasiun LRT Cikunir 1",
    "lat": -6.2555,
    "lng": 106.958
   },
   {
    "id": "LRT_CK2",
    "name": "Stasiun LRT Cikunir 2",
    "lat": -6.2499,
    "lng": 106.97188
   },
   {
    "id": "LRT_BKB",
    "name": "Stasiun LRT Bekasi Barat",
    "lat": -6.25308,
    "lng": 106.9908
   },
   {
    "id": "LRT_JTM",
    "name": "Stasiun LRT Jati Mulya",
    "lat": -6.26409,
    "lng": 107.02167
   }
  ]
 },
 {
  "id": "MRT_NS",
  "agency": "MRTJ",
  "code": "NS",
  "ticker": "M",
  "name": "MRT Jakarta Lin Bundaran HI - Lebak Bulus",
  "mode": "mrt",
  "icon": "MRT",
  "color": "#BA0C2F",
  "textColor": "#000000",
  "outlinePx": 3,
  "speedKmh": 33,
  "headwayMin": 7,
  "fareBase": 4000,
  "farePerKm": 1000,
  "stations": [
   {
    "id": "MRT_BHI",
    "name": "Stasiun MRT Bundaran HI Bank DKI",
    "lat": -6.193,
    "lng": 106.823
   },
   {
    "id": "MRT_DUK",
    "name": "Stasiun MRT Dukuh Atas BNI",
    "lat": -6.2025,
    "lng": 106.8228
   },
   {
    "id": "MRT_STB",
    "name": "Stasiun MRT Setiabudi Astra",
    "lat": -6.2085,
    "lng": 106.8217
   },
   {
    "id": "MRT_BNH",
    "name": "Stasiun MRT Bendungan Hilir",
    "lat": -6.2163,
    "lng": 106.8175
   },
   {
    "id": "MRT_IST",
    "name": "Stasiun MRT Istora Mandiri",
    "lat": -6.2235,
    "lng": 106.808
   },
   {
    "id": "MRT_SNY",
    "name": "Stasiun MRT Senayan Mastercard",
    "lat": -6.2272,
    "lng": 106.8032
   },
   {
    "id": "MRT_CSW",
    "name": "Stasiun MRT ASEAN",
    "lat": -6.2392,
    "lng": 106.7989
   },
   {
    "id": "MRT_BLM",
    "name": "Stasiun MRT Blok M BCA",
    "lat": -6.244,
    "lng": 106.798
   },
   {
    "id": "MRT_BLA",
    "name": "Stasiun MRT Blok A",
    "lat": -6.2545,
    "lng": 106.7972
   },
   {
    "id": "MRT_HJW",
    "name": "Stasiun MRT Haji Nawi",
    "lat": -6.2662,
    "lng": 106.7968
   },
   {
    "id": "MRT_CPR",
    "name": "Stasiun MRT Cipete Raya",
    "lat": -6.2778,
    "lng": 106.7965
   },
   {
    "id": "MRT_FTM",
    "name": "Stasiun MRT Fatmawati Indomaret",
    "lat": -6.2925,
    "lng": 106.7935
   },
   {
    "id": "MRT_LBB",
    "name": "Stasiun MRT Lebak Bulus Grab",
    "lat": -6.2895,
    "lng": 106.7745
   }
  ]
 },
 {
  "id": "KRL_B",
  "agency": "KAI",
  "code": "B",
  "ticker": "B",
  "name": "KRL Commuter Line Bogor",
  "mode": "krl",
  "icon": "KRL",
  "color": "#E30A16",
  "textColor": "#000000",
  "outlinePx": 3,
  "speedKmh": 38,
  "headwayMin": 10,
  "fareBase": 3000,
  "farePerKm": 100,
  "coordsVerified": true,
  "stations": [
   {
    "id": "KRL_KOT",
    "name": "Stasiun Jakarta Kota",
    "lat": -6.137583,
    "lng": 106.81462
   },
   {
    "id": "KRL_JAY",
    "name": "Stasiun Jayakarta",
    "lat": -6.1413,
    "lng": 106.823132
   },
   {
    "id": "KRL_MGB",
    "name": "Stasiun Mangga Besar",
    "lat": -6.149804,
    "lng": 106.826983
   },
   {
    "id": "KRL_SW",
    "name": "Stasiun Sawah Besar",
    "lat": -6.160667,
    "lng": 106.827655
   },
   {
    "id": "KRL_JUA",
    "name": "Stasiun Juanda",
    "lat": -6.166675,
    "lng": 106.830461
   },
   {
    "id": "KRL_GON",
    "name": "Stasiun Gondangdia",
    "lat": -6.185911,
    "lng": 106.832566
   },
   {
    "id": "KRL_CKI",
    "name": "Stasiun Cikini",
    "lat": -6.198505,
    "lng": 106.84128
   },
   {
    "id": "KRL_MGR",
    "name": "Stasiun Manggarai",
    "lat": -6.21017,
    "lng": 106.849935
   },
   {
    "id": "KRL_TBT",
    "name": "Stasiun Tebet",
    "lat": -6.226398,
    "lng": 106.858439
   },
   {
    "id": "KRL_CWG",
    "name": "Stasiun Cawang",
    "lat": -6.242552,
    "lng": 106.85869
   },
   {
    "id": "KRL_DKB",
    "name": "Stasiun Duren Kalibata",
    "lat": -6.255201,
    "lng": 106.855167
   },
   {
    "id": "KRL_PSMB",
    "name": "Stasiun Pasar Minggu Baru",
    "lat": -6.262798,
    "lng": 106.851796
   },
   {
    "id": "KRL_PSM",
    "name": "Stasiun Pasar Minggu",
    "lat": -6.283332,
    "lng": 106.844856
   },
   {
    "id": "KRL_TJB",
    "name": "Stasiun Tanjung Barat",
    "lat": -6.308041,
    "lng": 106.838949
   },
   {
    "id": "KRL_LNA",
    "name": "Stasiun Lenteng Agung",
    "lat": -6.330308,
    "lng": 106.834679
   },
   {
    "id": "KRL_UP",
    "name": "Stasiun Universitas Pancasila",
    "lat": -6.339345,
    "lng": 106.834263
   },
   {
    "id": "KRL_UI",
    "name": "Stasiun Universitas Indonesia",
    "lat": -6.360431,
    "lng": 106.831782
   },
   {
    "id": "KRL_POC",
    "name": "Stasiun Pondok Cina",
    "lat": -6.369059,
    "lng": 106.832084
   },
   {
    "id": "KRL_DPB",
    "name": "Stasiun Depok Baru",
    "lat": -6.391129,
    "lng": 106.821641
   },
   {
    "id": "KRL_DPK",
    "name": "Stasiun Depok",
    "lat": -6.404826,
    "lng": 106.817084
   },
   {
    "id": "KRL_CTA",
    "name": "Stasiun Citayam",
    "lat": -6.448824,
    "lng": 106.802362
   },
   {
    "id": "KRL_BJD",
    "name": "Stasiun Bojonggede",
    "lat": -6.493234,
    "lng": 106.795025
   },
   {
    "id": "KRL_CLT",
    "name": "Stasiun Cilebut",
    "lat": -6.530724,
    "lng": 106.800688
   },
   {
    "id": "KRL_BGR",
    "name": "Stasiun Bogor",
    "lat": -6.594289,
    "lng": 106.790769
   }
  ]
 },
 {
  "id": "KRL_BN",
  "agency": "KAI",
  "code": "B",
  "ticker": "B",
  "name": "KRL Commuter Line Bogor (Nambo)",
  "mode": "krl",
  "icon": "KRL",
  "color": "#F76114",
  "textColor": "#000000",
  "outlinePx": 3,
  "speedKmh": 38,
  "headwayMin": 10,
  "fareBase": 3000,
  "farePerKm": 100,
  "coordsVerified": true,
  "stations": [
   {
    "id": "KRL_KOT",
    "name": "Stasiun Jakarta Kota",
    "lat": -6.137583,
    "lng": 106.81462
   },
   {
    "id": "KRL_JAY",
    "name": "Stasiun Jayakarta",
    "lat": -6.1413,
    "lng": 106.823132
   },
   {
    "id": "KRL_MGB",
    "name": "Stasiun Mangga Besar",
    "lat": -6.149804,
    "lng": 106.826983
   },
   {
    "id": "KRL_SW",
    "name": "Stasiun Sawah Besar",
    "lat": -6.160667,
    "lng": 106.827655
   },
   {
    "id": "KRL_JUA",
    "name": "Stasiun Juanda",
    "lat": -6.166675,
    "lng": 106.830461
   },
   {
    "id": "KRL_GON",
    "name": "Stasiun Gondangdia",
    "lat": -6.185911,
    "lng": 106.832566
   },
   {
    "id": "KRL_CKI",
    "name": "Stasiun Cikini",
    "lat": -6.198505,
    "lng": 106.84128
   },
   {
    "id": "KRL_MGR",
    "name": "Stasiun Manggarai",
    "lat": -6.21017,
    "lng": 106.849935
   },
   {
    "id": "KRL_TBT",
    "name": "Stasiun Tebet",
    "lat": -6.226398,
    "lng": 106.858439
   },
   {
    "id": "KRL_CWG",
    "name": "Stasiun Cawang",
    "lat": -6.242552,
    "lng": 106.85869
   },
   {
    "id": "KRL_DKB",
    "name": "Stasiun Duren Kalibata",
    "lat": -6.255201,
    "lng": 106.855167
   },
   {
    "id": "KRL_PSMB",
    "name": "Stasiun Pasar Minggu Baru",
    "lat": -6.262798,
    "lng": 106.851796
   },
   {
    "id": "KRL_PSM",
    "name": "Stasiun Pasar Minggu",
    "lat": -6.283332,
    "lng": 106.844856
   },
   {
    "id": "KRL_TJB",
    "name": "Stasiun Tanjung Barat",
    "lat": -6.308041,
    "lng": 106.838949
   },
   {
    "id": "KRL_LNA",
    "name": "Stasiun Lenteng Agung",
    "lat": -6.330308,
    "lng": 106.834679
   },
   {
    "id": "KRL_UP",
    "name": "Stasiun Universitas Pancasila",
    "lat": -6.339345,
    "lng": 106.834263
   },
   {
    "id": "KRL_UI",
    "name": "Stasiun Universitas Indonesia",
    "lat": -6.360431,
    "lng": 106.831782
   },
   {
    "id": "KRL_POC",
    "name": "Stasiun Pondok Cina",
    "lat": -6.369059,
    "lng": 106.832084
   },
   {
    "id": "KRL_DPB",
    "name": "Stasiun Depok Baru",
    "lat": -6.391129,
    "lng": 106.821641
   },
   {
    "id": "KRL_DPK",
    "name": "Stasiun Depok",
    "lat": -6.404826,
    "lng": 106.817084
   },
   {
    "id": "KRL_CTA",
    "name": "Stasiun Citayam",
    "lat": -6.448824,
    "lng": 106.802362
   },
   {
    "id": "KRL_PDRG",
    "name": "Stasiun Pondok Rajeg",
    "lat": -6.460783,
    "lng": 106.824296
   },
   {
    "id": "KRL_CBN",
    "name": "Stasiun Cibinong",
    "lat": -6.464248,
    "lng": 106.85252
   },
   {
    "id": "KRL_NMO",
    "name": "Stasiun Nambo",
    "lat": -6.466282,
    "lng": 106.906269
   }
  ]
 },
 {
  "id": "KRL_C",
  "agency": "KAI",
  "code": "C",
  "ticker": "C",
  "name": "KRL Commuter Line Cikarang",
  "mode": "krl",
  "icon": "KRL",
  "color": "#0084D8",
  "textColor": "#000000",
  "outlinePx": 3,
  "speedKmh": 38,
  "headwayMin": 12,
  "fareBase": 3000,
  "farePerKm": 100,
  "coordsVerified": true,
  "stations": [
   {
    "id": "KRL_KPB",
    "name": "Stasiun Kampung Bandan",
    "lat": -6.132702,
    "lng": 106.828487
   },
   {
    "id": "KRL_AK",
    "name": "Stasiun Angke",
    "lat": -6.144737,
    "lng": 106.800779
   },
   {
    "id": "KRL_DU",
    "name": "Stasiun Duri",
    "lat": -6.155276,
    "lng": 106.801297
   },
   {
    "id": "KRL_THB",
    "name": "Stasiun Tanah Abang",
    "lat": -6.185713,
    "lng": 106.810894
   },
   {
    "id": "KRL_SUDB",
    "name": "Stasiun Sudirman Baru",
    "lat": -6.201594,
    "lng": 106.819717
   },
   {
    "id": "KRL_DUK",
    "name": "Stasiun Sudirman",
    "lat": -6.202408,
    "lng": 106.823449
   },
   {
    "id": "KRL_MGR",
    "name": "Stasiun Manggarai",
    "lat": -6.21017,
    "lng": 106.849935
   },
   {
    "id": "KRL_MRI",
    "name": "Stasiun Matraman",
    "lat": -6.212567,
    "lng": 106.859753
   },
   {
    "id": "KRL_JTN",
    "name": "Stasiun Jatinegara",
    "lat": -6.214925,
    "lng": 106.870339
   },
   {
    "id": "KRL_KLB",
    "name": "Stasiun Klender",
    "lat": -6.213319,
    "lng": 106.899413
   },
   {
    "id": "KRL_BUA",
    "name": "Stasiun Buaran",
    "lat": -6.215606,
    "lng": 106.92316
   },
   {
    "id": "KRL_KLDB",
    "name": "Stasiun Klender Baru",
    "lat": -6.217659,
    "lng": 106.940183
   },
   {
    "id": "KRL_CBI",
    "name": "Stasiun Cakung",
    "lat": -6.219081,
    "lng": 106.952479
   },
   {
    "id": "KRL_KRI",
    "name": "Stasiun Kranji",
    "lat": -6.224513,
    "lng": 106.979827
   },
   {
    "id": "KRL_BKS",
    "name": "Stasiun Bekasi",
    "lat": -6.236214,
    "lng": 106.998744
   },
   {
    "id": "KRL_BKST",
    "name": "Stasiun Bekasi Timur",
    "lat": -6.246795,
    "lng": 107.018105
   },
   {
    "id": "KRL_TB",
    "name": "Stasiun Tambun",
    "lat": -6.25855,
    "lng": 107.055804
   },
   {
    "id": "KRL_CIT",
    "name": "Stasiun Cibitung",
    "lat": -6.261825,
    "lng": 107.083798
   },
   {
    "id": "KRL_TLM",
    "name": "Stasiun Metland Telagamurni",
    "lat": -6.257474,
    "lng": 107.111227
   },
   {
    "id": "KRL_CKR",
    "name": "Stasiun Cikarang",
    "lat": -6.255314,
    "lng": 107.145073
   }
  ]
 },
 {
  "id": "KRL_CP",
  "agency": "KAI",
  "code": "C",
  "ticker": "C",
  "name": "KRL Commuter Line Cikarang (via Pasar Senen)",
  "mode": "krl",
  "icon": "KRL",
  "color": "#0084D8",
  "textColor": "#000000",
  "outlinePx": 3,
  "speedKmh": 38,
  "headwayMin": 10,
  "fareBase": 3000,
  "farePerKm": 100,
  "coordsVerified": true,
  "stations": [
   {
    "id": "KRL_KPB",
    "name": "Stasiun Kampung Bandan",
    "lat": -6.132702,
    "lng": 106.828487
   },
   {
    "id": "KRL_RJW",
    "name": "Stasiun Rajawali",
    "lat": -6.1451,
    "lng": 106.836832
   },
   {
    "id": "KRL_KMO",
    "name": "Stasiun Kemayoran",
    "lat": -6.161703,
    "lng": 106.841401
   },
   {
    "id": "KRL_PSE",
    "name": "Stasiun Pasar Senen",
    "lat": -6.174423,
    "lng": 106.844574
   },
   {
    "id": "KRL_GST",
    "name": "Stasiun Gang Sentiong",
    "lat": -6.186153,
    "lng": 106.850871
   },
   {
    "id": "KRL_KMT",
    "name": "Stasiun Kramat",
    "lat": -6.19362,
    "lng": 106.856512
   },
   {
    "id": "KRL_POK",
    "name": "Stasiun Pondok Jati",
    "lat": -6.209124,
    "lng": 106.862342
   },
   {
    "id": "KRL_JTN",
    "name": "Stasiun Jatinegara",
    "lat": -6.214925,
    "lng": 106.870339
   },
   {
    "id": "KRL_KLB",
    "name": "Stasiun Klender",
    "lat": -6.213319,
    "lng": 106.899413
   },
   {
    "id": "KRL_BUA",
    "name": "Stasiun Buaran",
    "lat": -6.215606,
    "lng": 106.92316
   },
   {
    "id": "KRL_KLDB",
    "name": "Stasiun Klender Baru",
    "lat": -6.217659,
    "lng": 106.940183
   },
   {
    "id": "KRL_CBI",
    "name": "Stasiun Cakung",
    "lat": -6.219081,
    "lng": 106.952479
   },
   {
    "id": "KRL_KRI",
    "name": "Stasiun Kranji",
    "lat": -6.224513,
    "lng": 106.979827
   },
   {
    "id": "KRL_BKS",
    "name": "Stasiun Bekasi",
    "lat": -6.236214,
    "lng": 106.998744
   },
   {
    "id": "KRL_BKST",
    "name": "Stasiun Bekasi Timur",
    "lat": -6.246795,
    "lng": 107.018105
   },
   {
    "id": "KRL_TB",
    "name": "Stasiun Tambun",
    "lat": -6.25855,
    "lng": 107.055804
   },
   {
    "id": "KRL_CIT",
    "name": "Stasiun Cibitung",
    "lat": -6.261825,
    "lng": 107.083798
   },
   {
    "id": "KRL_TLM",
    "name": "Stasiun Metland Telagamurni",
    "lat": -6.257474,
    "lng": 107.111227
   },
   {
    "id": "KRL_CKR",
    "name": "Stasiun Cikarang",
    "lat": -6.255314,
    "lng": 107.145073
   }
  ]
 },
 {
  "id": "KRL_CA",
  "agency": "KAI",
  "code": "C",
  "ticker": "C",
  "name": "KRL Commuter Line Cikarang (Angke)",
  "mode": "krl",
  "icon": "KRL",
  "color": "#0084D8",
  "textColor": "#000000",
  "outlinePx": 3,
  "speedKmh": 38,
  "headwayMin": 10,
  "fareBase": 3000,
  "farePerKm": 100,
  "coordsVerified": true,
  "stations": [
   {
    "id": "KRL_AK",
    "name": "Stasiun Angke",
    "lat": -6.144737,
    "lng": 106.800779
   },
   {
    "id": "KRL_DU",
    "name": "Stasiun Duri",
    "lat": -6.155276,
    "lng": 106.801297
   },
   {
    "id": "KRL_THB",
    "name": "Stasiun Tanah Abang",
    "lat": -6.185713,
    "lng": 106.810894
   },
   {
    "id": "KRL_SUDB",
    "name": "Stasiun Sudirman Baru",
    "lat": -6.201594,
    "lng": 106.819717
   },
   {
    "id": "KRL_DUK",
    "name": "Stasiun Sudirman",
    "lat": -6.202408,
    "lng": 106.823449
   },
   {
    "id": "KRL_MGR",
    "name": "Stasiun Manggarai",
    "lat": -6.21017,
    "lng": 106.849935
   },
   {
    "id": "KRL_MRI",
    "name": "Stasiun Matraman",
    "lat": -6.212567,
    "lng": 106.859753
   },
   {
    "id": "KRL_JTN",
    "name": "Stasiun Jatinegara",
    "lat": -6.214925,
    "lng": 106.870339
   },
   {
    "id": "KRL_KLB",
    "name": "Stasiun Klender",
    "lat": -6.213319,
    "lng": 106.899413
   },
   {
    "id": "KRL_BUA",
    "name": "Stasiun Buaran",
    "lat": -6.215606,
    "lng": 106.92316
   },
   {
    "id": "KRL_KLDB",
    "name": "Stasiun Klender Baru",
    "lat": -6.217659,
    "lng": 106.940183
   },
   {
    "id": "KRL_CBI",
    "name": "Stasiun Cakung",
    "lat": -6.219081,
    "lng": 106.952479
   },
   {
    "id": "KRL_KRI",
    "name": "Stasiun Kranji",
    "lat": -6.224513,
    "lng": 106.979827
   },
   {
    "id": "KRL_BKS",
    "name": "Stasiun Bekasi",
    "lat": -6.236214,
    "lng": 106.998744
   },
   {
    "id": "KRL_BKST",
    "name": "Stasiun Bekasi Timur",
    "lat": -6.246795,
    "lng": 107.018105
   },
   {
    "id": "KRL_TB",
    "name": "Stasiun Tambun",
    "lat": -6.25855,
    "lng": 107.055804
   },
   {
    "id": "KRL_CIT",
    "name": "Stasiun Cibitung",
    "lat": -6.261825,
    "lng": 107.083798
   },
   {
    "id": "KRL_TLM",
    "name": "Stasiun Metland Telagamurni",
    "lat": -6.257474,
    "lng": 107.111227
   },
   {
    "id": "KRL_CKR",
    "name": "Stasiun Cikarang",
    "lat": -6.255314,
    "lng": 107.145073
   }
  ]
 },
 {
  "id": "KRL_R",
  "agency": "KAI",
  "code": "R",
  "ticker": "R",
  "name": "KRL Commuter Line Rangkasbitung",
  "mode": "krl",
  "icon": "KRL",
  "color": "#16812B",
  "textColor": "#000000",
  "outlinePx": 3,
  "speedKmh": 38,
  "headwayMin": 10,
  "fareBase": 3000,
  "farePerKm": 100,
  "coordsVerified": true,
  "stations": [
   {
    "id": "KRL_THB",
    "name": "Stasiun Tanah Abang",
    "lat": -6.185713,
    "lng": 106.810894
   },
   {
    "id": "KRL_PLM",
    "name": "Stasiun Palmerah",
    "lat": -6.20792,
    "lng": 106.797232
   },
   {
    "id": "KRL_KBY",
    "name": "Stasiun Kebayoran",
    "lat": -6.23723,
    "lng": 106.782534
   },
   {
    "id": "KRL_PDJ",
    "name": "Stasiun Pondok Ranji",
    "lat": -6.276683,
    "lng": 106.744693
   },
   {
    "id": "KRL_JMU",
    "name": "Stasiun Jurang Mangu",
    "lat": -6.288582,
    "lng": 106.729146
   },
   {
    "id": "KRL_SDM",
    "name": "Stasiun Sudimara",
    "lat": -6.296844,
    "lng": 106.712647
   },
   {
    "id": "KRL_RU",
    "name": "Stasiun Rawa Buntu",
    "lat": -6.314884,
    "lng": 106.676152
   },
   {
    "id": "KRL_SRP",
    "name": "Stasiun Serpong",
    "lat": -6.320153,
    "lng": 106.665584
   },
   {
    "id": "KRL_CSK",
    "name": "Stasiun Cisauk",
    "lat": -6.324445,
    "lng": 106.641626
   },
   {
    "id": "KRL_CC",
    "name": "Stasiun Cicayur",
    "lat": -6.329683,
    "lng": 106.618971
   },
   {
    "id": "KRL_JTK",
    "name": "Stasiun Jatake",
    "lat": -6.334994,
    "lng": 106.606613
   },
   {
    "id": "KRL_PRP",
    "name": "Stasiun Parung Panjang",
    "lat": -6.344344,
    "lng": 106.569846
   },
   {
    "id": "KRL_CJT",
    "name": "Stasiun Cilejit",
    "lat": -6.354265,
    "lng": 106.509643
   },
   {
    "id": "KRL_DAR",
    "name": "Stasiun Daru",
    "lat": -6.33797,
    "lng": 106.492563
   },
   {
    "id": "KRL_TEJ",
    "name": "Stasiun Tenjo",
    "lat": -6.327318,
    "lng": 106.461659
   },
   {
    "id": "KRL_TGS",
    "name": "Stasiun Tigaraksa",
    "lat": -6.328836,
    "lng": 106.43406
   },
   {
    "id": "KRL_CKY",
    "name": "Stasiun Cikoya",
    "lat": -6.335738,
    "lng": 106.411655
   },
   {
    "id": "KRL_MJ",
    "name": "Stasiun Maja",
    "lat": -6.332503,
    "lng": 106.396479
   },
   {
    "id": "KRL_CTR",
    "name": "Stasiun Citeras",
    "lat": -6.335058,
    "lng": 106.332669
   },
   {
    "id": "KRL_RK",
    "name": "Stasiun Rangkasbitung",
    "lat": -6.352779,
    "lng": 106.251525
   }
  ]
 },
 {
  "id": "KRL_T",
  "agency": "KAI",
  "code": "T",
  "ticker": "T",
  "name": "KRL Commuter Line Tangerang",
  "mode": "krl",
  "icon": "KRL",
  "color": "#623814",
  "textColor": "#000000",
  "outlinePx": 3,
  "speedKmh": 38,
  "headwayMin": 10,
  "fareBase": 3000,
  "farePerKm": 100,
  "coordsVerified": true,
  "stations": [
   {
    "id": "KRL_DU",
    "name": "Stasiun Duri",
    "lat": -6.155276,
    "lng": 106.801297
   },
   {
    "id": "KRL_GRG",
    "name": "Stasiun Grogol",
    "lat": -6.162035,
    "lng": 106.78961
   },
   {
    "id": "KRL_PSG",
    "name": "Stasiun Pesing",
    "lat": -6.161252,
    "lng": 106.771908
   },
   {
    "id": "KRL_TKO",
    "name": "Stasiun Taman Kota",
    "lat": -6.158627,
    "lng": 106.756573
   },
   {
    "id": "KRL_BOI",
    "name": "Stasiun Bojong Indah",
    "lat": -6.160214,
    "lng": 106.736134
   },
   {
    "id": "KRL_RW",
    "name": "Stasiun Rawa Buaya",
    "lat": -6.162744,
    "lng": 106.722754
   },
   {
    "id": "KRL_KDS",
    "name": "Stasiun Kalideres",
    "lat": -6.165966,
    "lng": 106.703728
   },
   {
    "id": "KRL_PI",
    "name": "Stasiun Poris",
    "lat": -6.169735,
    "lng": 106.680752
   },
   {
    "id": "KRL_BPR",
    "name": "Stasiun Batu Ceper",
    "lat": -6.172027,
    "lng": 106.665287
   },
   {
    "id": "KRL_THI",
    "name": "Stasiun Tanah Tinggi",
    "lat": -6.17517,
    "lng": 106.64671
   },
   {
    "id": "KRL_TNG",
    "name": "Stasiun Tangerang",
    "lat": -6.176975,
    "lng": 106.632011
   }
  ]
 },
 {
  "id": "KRL_TP",
  "agency": "KAI",
  "code": "TP",
  "ticker": "TP",
  "name": "KRL Commuter Line Tanjung Priok",
  "mode": "krl",
  "icon": "KRL",
  "color": "#DD0067",
  "textColor": "#000000",
  "outlinePx": 3,
  "speedKmh": 38,
  "headwayMin": 10,
  "fareBase": 3000,
  "farePerKm": 100,
  "coordsVerified": true,
  "stations": [
   {
    "id": "KRL_KOT",
    "name": "Stasiun Jakarta Kota",
    "lat": -6.137583,
    "lng": 106.81462
   },
   {
    "id": "KRL_KPB",
    "name": "Stasiun Kampung Bandan",
    "lat": -6.132702,
    "lng": 106.828487
   },
   {
    "id": "KRL_AC",
    "name": "Stasiun Ancol",
    "lat": -6.128115,
    "lng": 106.845137
   },
   {
    "id": "KRL_TPK",
    "name": "Stasiun Tanjung Priok",
    "lat": -6.110691,
    "lng": 106.881498
   }
  ]
 }
];
  LINES.forEach(l => { if (l.coordsVerified !== true) l.coordsVerified = false; });
  function badgeStyle(line) {
    return `background:#fff;color:#000;border:${line.outlinePx}px solid ${line.color}`;
  }
  const byId = {}; LINES.forEach(l => { byId[l.id] = l; });
  return { LINES, byId, badgeStyle };
}));
