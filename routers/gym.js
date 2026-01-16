import express from 'express';
import {
    getAllCandidates,
    getCandidate,
    createGym,
    updateGym,
    deleteGym,
    analyzeCandidate
} from '../controllers/gymController.js';
import { checkPopulationRequirement, checkCompetitorRisk } from '../middlewares/businessRules.js';

const router = express.Router();

router.get('/', getAllCandidates);

router.get('/:id', getCandidate);

router.post('/', checkPopulationRequirement, createGym);

router.put('/:id', checkPopulationRequirement, updateGym);

router.delete('/:id', deleteGym);

router.get('/:id/analyze', checkPopulationRequirement, checkCompetitorRisk, analyzeCandidate);

export default router;
