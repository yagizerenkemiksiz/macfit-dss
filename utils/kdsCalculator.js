export const calculateScore = (nufus, genc_nufus_yuzde, rakip_sayisi_1km) => {
    if (!nufus || !genc_nufus_yuzde || rakip_sayisi_1km === undefined || rakip_sayisi_1km === null) {
        return 0;
    }

    if (nufus < 0 || genc_nufus_yuzde < 0 || rakip_sayisi_1km < 0) {
        return 0;
    }

    const rawScore = (nufus * genc_nufus_yuzde) / (rakip_sayisi_1km + 1);

    let normalizedScore = rawScore;

    if (normalizedScore > 100) {
        normalizedScore = 100 - (100 / (1 + normalizedScore / 100));
    }

    normalizedScore = Math.max(0, Math.min(100, normalizedScore));

    return Math.round(normalizedScore * 100) / 100;
};

export const calculateROI = (yatirimMaliyeti, ortalamaAylikCiro, amortismanSuresi = 36) => {
    if (!yatirimMaliyeti || !ortalamaAylikCiro || yatirimMaliyeti <= 0 || ortalamaAylikCiro <= 0) {
        return {
            roi: 0,
            geriDonusSuresi: null,
            toplamGelir: 0,
            netKar: 0,
            netKarYuzdesi: 0
        };
    }

    const toplamGelir = ortalamaAylikCiro * amortismanSuresi;

    const netKar = toplamGelir - yatirimMaliyeti;

    const roi = ((netKar / yatirimMaliyeti) * 100);

    const geriDonusSuresi = yatirimMaliyeti / ortalamaAylikCiro;

    const netKarYuzdesi = (netKar / toplamGelir) * 100;

    return {
        roi: Math.round(roi * 100) / 100,
        geriDonusSuresi: Math.round(geriDonusSuresi * 100) / 100,
        toplamGelir: Math.round(toplamGelir * 100) / 100,
        netKar: Math.round(netKar * 100) / 100,
        netKarYuzdesi: Math.round(netKarYuzdesi * 100) / 100
    };
};

