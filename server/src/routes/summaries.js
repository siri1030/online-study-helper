import express from 'express';
import Summary from '../models/Summary.js';
import { protect } from '../middleware/auth.js';
import { generateSummaryWithOpenAI } from '../services/openai.js';

const router = express.Router();

router.use(protect);

// POST /api/summaries/generate – generate summary via AI (no save)
router.post('/generate', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ message: 'Study notes text is required.' });
    }
    const result = await generateSummaryWithOpenAI(text.trim());
    res.json(result);
  } catch (error) {
    console.error('Generate summary error:', error);
    const status = error.message?.includes('API') ? 502 : 500;
    res.status(status).json({
      message: error.message || 'Failed to generate summary.',
    });
  }
});

// POST /api/summaries – save a summary
router.post('/', async (req, res) => {
  try {
    const { title, originalText, summary, keyPoints } = req.body;
    if (!originalText || !summary) {
      return res.status(400).json({
        message: 'Original text and summary are required.',
      });
    }
    const doc = await Summary.create({
      userId: req.user._id,
      title: title || 'Untitled Summary',
      originalText,
      summary,
      keyPoints: Array.isArray(keyPoints) ? keyPoints : [],
    });
    res.status(201).json(doc);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to save summary.' });
  }
});

// GET /api/summaries – list user's summaries
router.get('/', async (req, res) => {
  try {
    const summaries = await Summary.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .lean();
    res.json(summaries);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch summaries.' });
  }
});

// GET /api/summaries/:id
router.get('/:id', async (req, res) => {
  try {
    const summary = await Summary.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).lean();
    if (!summary) {
      return res.status(404).json({ message: 'Summary not found.' });
    }
    res.json(summary);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch summary.' });
  }
});

// DELETE /api/summaries/:id
router.delete('/:id', async (req, res) => {
  try {
    const summary = await Summary.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!summary) {
      return res.status(404).json({ message: 'Summary not found.' });
    }
    res.json({ message: 'Summary deleted.' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to delete summary.' });
  }
});

export default router;
