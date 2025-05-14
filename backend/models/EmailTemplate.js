const mongoose = require('mongoose');

const EmailTemplateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Veuillez fournir un nom pour ce modèle'],
    trim: true,
    maxlength: [100, 'Le nom ne peut pas dépasser 100 caractères']
  },
  subject: {
    type: String,
    required: [true, 'Veuillez fournir un sujet pour ce modèle'],
    trim: true,
    maxlength: [200, 'Le sujet ne peut pas dépasser 200 caractères']
  },
  content: {
    type: String,
    required: [true, 'Veuillez fournir le contenu du modèle'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Veuillez sélectionner une catégorie'],
    enum: ['Demande GID', 'Demande GIR', 'Renouvellement Certificat', 'Création Certificat', 'Autre']
  },
  variables: [{
    type: String,
    trim: true
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isDefault: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Set updatedAt on save
EmailTemplateSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Index for searching
EmailTemplateSchema.index({ name: 'text', subject: 'text', category: 'text' });

module.exports = mongoose.model('EmailTemplate', EmailTemplateSchema); 