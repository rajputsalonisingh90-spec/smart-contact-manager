const express = require('express');
const Contact = require('../models/Contact');
const auth = require('../middleware/auth');
const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id || req.userId;
    const { search } = req.query;
    let query = { user: userId };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    const contacts = await Contact.find(query).sort({ isFavorite: -1, createdAt: -1 });
    res.json(contacts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id || req.userId;
    const newContact = new Contact({ ...req.body, user: userId });
    const saved = await newContact.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error('Save Contact Error:', err.message);
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id || req.userId;
    const updated = await Contact.findOneAndUpdate(
      { _id: req.params.id, user: userId },
      req.body,
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id || req.userId;
    await Contact.findOneAndDelete({ _id: req.params.id, user: userId });
    res.json({ message: 'Contact deleted' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
