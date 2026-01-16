import { getCandidateById, getCandidateLocations, createCandidate, updateCandidate, deleteCandidate, getAverageMonthlyRevenue } from '../models/gymModel.js';
import { calculateScore, calculateROI } from '../utils/kdsCalculator.js';
import { success, created } from '../utils/response.js';
import { APIError } from '../utils/errors.js';

export const getAllCandidates = async (req, res, next) => {
    try {
        const candidates = await getCandidateLocations();
        return success(res, candidates, 'Aday şubeler başarıyla getirildi');
    } catch (err) {
        return next(err);
    }
};

export const getCandidate = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!id || isNaN(parseInt(id))) {
            return next(new APIError('Geçerli bir ID gerekli', 400));
        }

        const candidate = await getCandidateById(parseInt(id));

        if (!candidate) {
            return next(new APIError('Aday şube bulunamadı', 404));
        }

        return success(res, candidate, 'Aday şube başarıyla getirildi');
    } catch (err) {
        return next(err);
    }
};

export const createGym = async (req, res, next) => {
    try {
        const candidateData = req.body;

        if (candidateData.nufus !== undefined && candidateData.nufus < 0) {
            return next(new APIError('Geçerli bir nüfus değeri gerekli (nüfus negatif olamaz)', 400));
        }

        const newCandidate = await createCandidate(candidateData);
        return created(res, newCandidate, 'Aday şube başarıyla oluşturuldu');
    } catch (err) {
        return next(err);
    }
};

export const updateGym = async (req, res, next) => {
    try {
        const { id } = req.params;
        const candidateData = req.body;

        if (!id || isNaN(parseInt(id))) {
            return next(new APIError('Geçerli bir ID gerekli', 400));
        }

        if (candidateData.nufus !== undefined && candidateData.nufus < 0) {
            return next(new APIError('Geçerli bir nüfus değeri gerekli (nüfus negatif olamaz)', 400));
        }

        const updatedCandidate = await updateCandidate(parseInt(id), candidateData);

        if (!updatedCandidate) {
            return next(new APIError('Aday şube bulunamadı', 404));
        }

        return success(res, updatedCandidate, 'Aday şube başarıyla güncellendi');
    } catch (err) {
        return next(err);
    }
};

export const deleteGym = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!id || isNaN(parseInt(id))) {
            return next(new APIError('Geçerli bir ID gerekli', 400));
        }

        const deleted = await deleteCandidate(parseInt(id));

        if (!deleted) {
            return next(new APIError('Aday şube bulunamadı', 404));
        }

        return success(res, { id: parseInt(id) }, 'Aday şube başarıyla silindi');
    } catch (err) {
        return next(err);
    }
};

export const analyzeCandidate = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!id || isNaN(parseInt(id))) {
            return next(new APIError('Geçerli bir ID gerekli', 400));
        }

        const candidate = await getCandidateById(parseInt(id));

        if (!candidate) {
            return next(new APIError('Aday şube bulunamadı', 404));
        }

        const calculatedScore = req.calculatedScore !== undefined 
            ? req.calculatedScore 
            : calculateScore(
                candidate.nufus || 0,
                candidate.genc_nufus_yuzde || 0,
                candidate.rakip_sayisi_1km || 0
            );

        const nufus = candidate.nufus || 0;
        const gencNufusYuzde = candidate.genc_nufus_yuzde || 0;
        const rakipSayisi = candidate.rakip_sayisi_1km || 0;

        const ortalamaAylikCiro = await getAverageMonthlyRevenue();
        const yatirimMaliyeti = candidate.yatirim_maliyeti || 500000;

        const roiData = calculateROI(yatirimMaliyeti, ortalamaAylikCiro);

        let riskSeviyesi = 'Düşük Risk';
        if (calculatedScore < 30 || rakipSayisi > 10) {
            riskSeviyesi = 'Yüksek Risk';
        } else if (calculatedScore < 50 || rakipSayisi > 5) {
            riskSeviyesi = 'Orta Risk';
        }

        const analysisResult = {
            candidate: {
                id: candidate.id,
                nufus: nufus,
                genc_nufus_yuzde: gencNufusYuzde,
                rakip_sayisi_1km: rakipSayisi
            },
            score: {
                kds_score: calculatedScore,
                risk_seviyesi: riskSeviyesi,
                hesaplama_formulu: '(nufus * genc_nufus_yuzde) / (rakip_sayisi_1km + 1)'
            },
            roi: {
                yatirim_maliyeti: yatirimMaliyeti,
                ortalama_aylik_ciro: ortalamaAylikCiro,
                ...roiData
            },
            karar: {
                onay_durumu: calculatedScore >= 50 && rakipSayisi <= 5 ? 'ÖNERİLİR' : 'ŞARTLI ÖNERİLİR',
                aciklama: calculatedScore >= 50 && rakipSayisi <= 5 
                    ? 'Yatırım önerilir' 
                    : 'Dikkatli değerlendirme gerekli'
            }
        };

        return success(res, analysisResult, 'Aday şube analizi başarıyla tamamlandı');
    } catch (err) {
        return next(err);
    }
};
