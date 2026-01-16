import { APIError } from '../utils/errors.js';
import { getCandidateById } from '../models/gymModel.js';
import { calculateScore } from '../utils/kdsCalculator.js';

export const checkPopulationRequirement = async (req, res, next) => {
    try {
        let nufus = null;

        if (req.body && req.body.nufus !== undefined) {
            nufus = req.body.nufus;
        }
        else if (req.params && req.params.id) {
            const candidate = await getCandidateById(parseInt(req.params.id));
            if (candidate) {
                nufus = candidate.nufus;
            }
        }

        if (nufus !== null && nufus !== undefined) {
            if (nufus < 10000) {
                return next(new APIError(
                    'Şube açılış analizi engellendi: Nüfus yetersiz',
                    400,
                    {
                        business_rule: 'Population Requirement (Scenario A)',
                        reason: 'Bölge nüfusu minimum gereksinimi karşılamıyor',
                        nufus: nufus,
                        minimum_gereksinim: 10000,
                        durum: 'Yetersiz Nüfus',
                        message: 'Nüfus değeri 10.000\'den az olamaz'
                    }
                ));
            }
        }

        return next();
    } catch (err) {
        return next(err);
    }
};

export const checkCompetitorRisk = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!id || isNaN(parseInt(id))) {
            return next(new APIError('Geçerli bir ID gerekli', 400));
        }

        const candidate = await getCandidateById(parseInt(id));

        if (!candidate) {
            return next(new APIError('Aday şube bulunamadı', 404));
        }

        const nufus = candidate.nufus || 0;
        const gencNufusYuzde = candidate.genc_nufus_yuzde || 0;
        const rakipSayisi = candidate.rakip_sayisi_1km || 0;

        const calculatedScore = calculateScore(
            nufus,
            gencNufusYuzde,
            rakipSayisi
        );

        if (rakipSayisi > 5 && calculatedScore < 50) {
            return next(new APIError(
                'Yatırım reddedildi: Çok Riskli (Competitor Risk Rule)',
                400,
                {
                    business_rule: 'Competitor Risk Assessment (Scenario B)',
                    reason: 'Rakip sayısı yüksek ve KDS puanı düşük - Yatırım çok riskli',
                    rakip_sayisi_1km: rakipSayisi,
                    kds_score: calculatedScore,
                    risk_seviyesi: 'Çok Riskli',
                    rule_threshold: {
                        max_competitors: 5,
                        min_score: 50
                    },
                    message: 'Bu bölgede rakip sayısı fazla ve potansiyel düşük. Yatırım önerilmez.'
                }
            ));
        }

        req.calculatedScore = calculatedScore;
        req.candidateData = {
            nufus,
            gencNufusYuzde,
            rakipSayisi
        };

        return next();
    } catch (err) {
        return next(err);
    }
};
